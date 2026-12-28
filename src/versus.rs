//! Tanding: ruang berisi 2 sampai 4 pemain yang mengerjakan soal yang sama.
//!
//! Pemain hanya mengirim angka: nama dan sapaan dipilih dari daftar tetap di tampilan,
//! sehingga tidak ada teks bebas dari orang asing. Klien bertanya kabar tiap detik.

use crate::{
    puzzle::{Game, Puzzle},
    rng::Rng,
};
use std::{
    collections::HashMap,
    time::{Duration, Instant},
};

const MAX_PLAYERS: usize = 4;
const MAX_ROOMS: usize = 500;
const NAMES: u16 = 96;
const STICKERS: u8 = 4;
const COUNTDOWN: Duration = Duration::from_secs(4);
/// Setelah ada yang selesai, pemain lain masih punya waktu sebanyak ini.
const GRACE: Duration = Duration::from_secs(120);
const AWAY: Duration = Duration::from_secs(10);
const GONE: Duration = Duration::from_secs(30);
/// Longgar, karena HP menghentikan halaman saat pemain pindah aplikasi untuk mengirim kode.
const FORGET: Duration = Duration::from_secs(180);

/// Kode status HTTP dan pesan untuk pemain.
pub type Failure = (u16, &'static str);
pub type Params<'a> = HashMap<&'a str, &'a str>;

const NO_ROOM: Failure = (404, "Ruang tidak ada atau sudah ditutup");

struct Player {
    token: String,
    name: u16,
    progress: u8,
    finish: Option<Duration>,
    gave_up: bool,
    /// Ingin langsung bermain lagi setelah ronde selesai.
    ready: bool,
    seen: Instant,
    sticker: (u8, u32),
    sticker_at: Option<Instant>,
    /// Lama pengerjaan robot; kosong untuk manusia.
    bot: Option<Duration>,
}

impl Player {
    fn new(name: u16, bot: Option<Duration>, now: Instant) -> Self {
        let token = format!(
            "{:016x}{:016x}",
            Rng::from_entropy().next_u64(),
            Rng::from_entropy().next_u64()
        );
        Player {
            token,
            name,
            progress: 0,
            finish: None,
            gave_up: false,
            ready: false,
            seen: now,
            sticker: (0, 0),
            sticker_at: None,
            bot,
        }
    }

    fn absent(&self, limit: Duration, now: Instant) -> bool {
        self.bot.is_none() && now.saturating_duration_since(self.seen) > limit
    }
}

struct Room {
    game: Game,
    level: String,
    public: bool,
    round: u32,
    start: Option<Instant>,
    puzzle: Option<Puzzle>,
    players: Vec<Player>,
}

impl Room {
    fn humans(&self) -> impl Iterator<Item = &Player> {
        self.players.iter().filter(|p| p.bot.is_none())
    }

    fn is_host(&self, token: &str) -> bool {
        self.humans().next().is_some_and(|p| p.token == token)
    }

    fn begin(&mut self, now: Instant) {
        let mut rng = Rng::from_entropy();
        self.puzzle = Puzzle::free_play(self.game, &self.level, &mut rng);
        self.round += 1;
        self.start = Some(now + COUNTDOWN);
        for p in &mut self.players {
            (p.progress, p.finish, p.gave_up, p.ready) = (0, None, false, false);
            if p.bot.is_some() {
                p.bot = Some(bot_time(self.game, &self.level, &mut rng));
            }
        }
    }

    /// Kembali ke ruang tunggu, misalnya untuk mengganti permainan.
    fn reopen(&mut self, now: Instant) {
        self.start = None;
        self.puzzle = None;
        self.public = false;
        self.players.retain(|p| !p.absent(GONE, now));
        self.players.iter_mut().for_each(|p| p.ready = false);
    }

    /// Mulai ronde baru begitu semua yang masih ada setuju.
    fn rematch(&mut self, now: Instant) {
        let here: Vec<_> = self.humans().filter(|p| !p.absent(GONE, now)).collect();
        let agreed = !here.is_empty() && here.iter().all(|p| p.ready);
        if !agreed || !self.ended(now) {
            return;
        }
        self.reopen(now);
        if self.players.len() >= 2 {
            self.begin(now);
        }
    }

    fn elapsed(&self, now: Instant) -> Option<Duration> {
        now.checked_duration_since(self.start?)
    }

    fn ended(&self, now: Instant) -> bool {
        let Some(elapsed) = self.elapsed(now) else {
            return false;
        };
        let first = self.humans().filter_map(|p| p.finish).min();
        first.is_some_and(|t| elapsed > t + GRACE)
            || self
                .humans()
                .all(|p| p.finish.is_some() || p.gave_up || p.absent(GONE, now))
    }

    fn join(&mut self, name: u16, now: Instant) -> Result<String, Failure> {
        if self.start.is_some() {
            return Err((409, "Ronde sedang berjalan. Masuk setelah selesai"));
        }
        if self.players.len() >= MAX_PLAYERS {
            return Err((409, "Ruang penuh"));
        }
        let player = Player::new(name, None, now);
        let token = player.token.clone();
        self.players.push(player);
        Ok(token)
    }

    fn to_json(&self, code: u32, token: &str, have: u32, now: Instant) -> String {
        let elapsed = self.elapsed(now);
        let phase = match self.start {
            None => "tunggu",
            Some(_) if self.ended(now) => "selesai",
            Some(_) => "main",
        };
        let wait = self
            .start
            .map_or(0, |s| s.saturating_duration_since(now).as_millis());
        let host = self.humans().next().map(|p| p.token.as_str());
        let players: Vec<String> = self
            .players
            .iter()
            .map(|p| {
                let (progress, finish) = match (p.bot, elapsed) {
                    (Some(total), Some(e)) if e >= total => (100, Some(total)),
                    (Some(total), Some(e)) => {
                        ((e.as_secs_f64() / total.as_secs_f64() * 100.0) as u8, None)
                    }
                    _ => (p.progress, p.finish),
                };
                format!(
                    r#"{{"name":{},"me":{},"host":{},"bot":{},"progress":{},"time":{},"gaveUp":{},"ready":{},"away":{},"sticker":[{},{}]}}"#,
                    p.name,
                    p.token == token,
                    host == Some(p.token.as_str()),
                    p.bot.is_some(),
                    progress,
                    finish.map_or("null".into(), |t| t.as_millis().to_string()),
                    p.gave_up,
                    p.ready,
                    p.absent(AWAY, now),
                    p.sticker.0,
                    p.sticker.1
                )
            })
            .collect();
        let puzzle = match &self.puzzle {
            Some(p) if self.start.is_some() && have != self.round => p.to_json(),
            _ => "null".into(),
        };
        format!(
            r#"{{"code":"{code:06}","phase":"{phase}","waitMs":{wait},"round":{},"public":{},"game":"{}","level":{},"players":[{}],"puzzle":{puzzle}}}"#,
            self.round,
            self.public,
            self.game.name(),
            self.level,
            players.join(",")
        )
    }
}

/// Kira-kira tempo pemain santai, dengan variasi 20 persen ke dua arah.
fn bot_time(game: Game, level: &str, rng: &mut Rng) -> Duration {
    let level: usize = level.parse().unwrap_or(0);
    let seconds = match game {
        Game::Sudoku => [45, 150, 480, 1080][level.min(3)],
        Game::Kata => [60, 130, 270][level.min(2)],
        Game::Rute => [18, 45, 90][level.min(2)],
        Game::Crossmath => [50, 130, 300][level.min(2)],
    };
    Duration::from_millis(seconds * 10 * (80 + rng.below(41) as u64))
}

fn number<T: std::str::FromStr>(params: &Params, key: &str) -> Option<T> {
    params.get(key)?.parse().ok()
}

#[derive(Default)]
pub struct Lobby {
    rooms: HashMap<u32, Room>,
}

impl Lobby {
    /// Menjalankan satu permintaan dan mengembalikan JSON.
    pub fn handle(
        &mut self,
        action: &str,
        params: &Params,
        now: Instant,
    ) -> Result<String, Failure> {
        self.rooms.retain(|_, room| {
            if room.start.is_none() {
                room.players.retain(|p| !p.absent(FORGET, now));
            }
            room.humans().any(|p| !p.absent(FORGET, now))
        });

        if matches!(action, "buat" | "gabung" | "cepat") {
            let name = number::<u16>(params, "name").unwrap_or(0) % NAMES;
            let (code, token) = match action {
                "buat" => self.create(name, false, now)?,
                "cepat" => self.quick(name, now)?,
                _ => {
                    let code = number(params, "code").ok_or(NO_ROOM)?;
                    (
                        code,
                        self.rooms.get_mut(&code).ok_or(NO_ROOM)?.join(name, now)?,
                    )
                }
            };
            return Ok(format!(r#"{{"code":"{code:06}","token":"{token}"}}"#));
        }

        let code: u32 = number(params, "code").ok_or(NO_ROOM)?;
        let token = *params.get("token").ok_or(NO_ROOM)?;
        let room = self.rooms.get_mut(&code).ok_or(NO_ROOM)?;
        let me = room
            .players
            .iter()
            .position(|p| p.bot.is_none() && p.token == token)
            .ok_or(NO_ROOM)?;
        room.players[me].seen = now;

        match action {
            "kabar" => {
                let ended = room.ended(now);
                if let Some(elapsed) = room.elapsed(now).filter(|_| !ended) {
                    let solved = params.get("answer").is_some_and(|text| {
                        let answer: Option<Vec<usize>> =
                            text.split(',').map(|n| n.parse().ok()).collect();
                        // Jawaban ronde lama yang terlambat datang tidak boleh dihitung.
                        number(params, "have") == Some(room.round)
                            && answer.is_some_and(|a| {
                                room.puzzle.as_ref().is_some_and(|p| p.is_solved_by(&a))
                            })
                    });
                    let p = &mut room.players[me];
                    if solved && p.finish.is_none() && !p.gave_up {
                        p.finish = Some(elapsed);
                        p.progress = 100;
                    } else if p.finish.is_none() {
                        // 100 hanya diberikan setelah jawaban diperiksa.
                        p.progress = number::<u8>(params, "progress").unwrap_or(0).min(99);
                    }
                }
            }
            "atur" => {
                host_in_lobby(room, token)?;
                let game = params
                    .get("game")
                    .and_then(|g| Game::parse(g))
                    .unwrap_or(room.game);
                let level = params.get("level").copied().unwrap_or("0");
                let top = if game == Game::Sudoku { 3 } else { 2 };
                let level = level.parse::<usize>().unwrap_or(0).min(top);
                (room.game, room.level) = (game, level.to_string());
            }
            "robot" => {
                host_in_lobby(room, token)?;
                if room.players.iter().any(|p| p.bot.is_some()) {
                    room.players.retain(|p| p.bot.is_none());
                } else if room.players.len() < MAX_PLAYERS {
                    room.players.push(Player::new(0, Some(Duration::ZERO), now));
                }
            }
            "mulai" => {
                host_in_lobby(room, token)?;
                if room.players.len() < 2 {
                    return Err((409, "Butuh minimal 2 pemain"));
                }
                room.begin(now);
            }
            "cukup" => room.players[me].gave_up = room.players[me].finish.is_none(),
            "siap" => {
                let over = room.ended(now);
                room.players[me].ready = over;
            }
            "lagi" if room.ended(now) => room.reopen(now),
            "lagi" => {}
            "sapa" => {
                let p = &mut room.players[me];
                let calm = p
                    .sticker_at
                    .map_or(true, |t| now.duration_since(t) >= Duration::from_secs(1));
                if let Some(id) = number::<u8>(params, "id").filter(|&i| i < STICKERS && calm) {
                    p.sticker = (id, p.sticker.1 + 1);
                    p.sticker_at = Some(now);
                }
            }
            "keluar" => {
                room.players.remove(me);
                if room.humans().next().is_none() {
                    self.rooms.remove(&code);
                }
                return Ok("{}".into());
            }
            _ => return Err((404, "Permintaan tidak dikenal")),
        }
        room.rematch(now);
        let have = number(params, "have").unwrap_or(0);
        Ok(room.to_json(code, token, have, now))
    }

    fn create(&mut self, name: u16, public: bool, now: Instant) -> Result<(u32, String), Failure> {
        if self.rooms.len() >= MAX_ROOMS {
            return Err((503, "Semua ruang terpakai"));
        }
        let mut rng = Rng::from_entropy();
        let code = loop {
            let code = 100_000 + rng.below(900_000) as u32;
            if !self.rooms.contains_key(&code) {
                break code;
            }
        };
        let mut room = Room {
            game: Game::ALL[rng.below(Game::ALL.len())],
            level: "0".into(),
            public,
            round: 0,
            start: None,
            puzzle: None,
            players: vec![],
        };
        let token = room.join(name, now)?;
        self.rooms.insert(code, room);
        Ok((code, token))
    }

    /// Masuk ke ruang umum yang menunggu, atau membuat yang baru. Permainan langsung mulai.
    fn quick(&mut self, name: u16, now: Instant) -> Result<(u32, String), Failure> {
        let waiting = self.rooms.iter_mut().find(|(_, r)| {
            r.public
                && r.start.is_none()
                && r.players.len() == 1
                && r.humans().all(|p| !p.absent(AWAY, now))
        });
        match waiting {
            Some((&code, room)) => {
                let token = room.join(name, now)?;
                room.begin(now);
                Ok((code, token))
            }
            None => self.create(name, true, now),
        }
    }
}

fn host_in_lobby(room: &Room, token: &str) -> Result<(), Failure> {
    if room.start.is_some() {
        return Err((409, "Ronde sudah dimulai"));
    }
    if !room.is_host(token) {
        return Err((403, "Hanya tuan rumah yang bisa mengatur"));
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Seat {
        code: String,
        token: String,
    }

    fn field(json: &str, key: &str) -> String {
        let from = json.find(&format!("\"{key}\":\"")).unwrap() + key.len() + 4;
        json[from..].split('"').next().unwrap().into()
    }

    fn enter(lobby: &mut Lobby, action: &str, code: &str, now: Instant) -> Result<Seat, Failure> {
        let json = lobby.handle(action, &HashMap::from([("name", "5"), ("code", code)]), now)?;
        Ok(Seat {
            code: field(&json, "code"),
            token: field(&json, "token"),
        })
    }

    fn send(
        lobby: &mut Lobby,
        s: &Seat,
        action: &str,
        extra: &[(&str, &str)],
        now: Instant,
    ) -> Result<String, Failure> {
        let mut params = HashMap::from([("code", s.code.as_str()), ("token", s.token.as_str())]);
        params.extend(extra.iter().copied());
        lobby.handle(action, &params, now)
    }

    fn solution(lobby: &Lobby, s: &Seat) -> String {
        let room = &lobby.rooms[&s.code.parse().unwrap()];
        let Some(Puzzle::Sudoku(p)) = &room.puzzle else {
            panic!("bukan sudoku")
        };
        p.solution
            .iter()
            .map(|v| v.to_string())
            .collect::<Vec<_>>()
            .join(",")
    }

    #[test]
    fn full_match_between_two_players() {
        let (mut l, t) = (Lobby::default(), Instant::now());
        let a = enter(&mut l, "buat", "", t).unwrap();
        assert_eq!(
            send(&mut l, &a, "mulai", &[], t).unwrap_err().0,
            409,
            "sendirian"
        );
        let b = enter(&mut l, "gabung", &a.code, t).unwrap();
        assert_eq!(
            send(&mut l, &b, "mulai", &[], t).unwrap_err().0,
            403,
            "bukan tuan rumah"
        );
        send(&mut l, &a, "atur", &[("game", "sudoku"), ("level", "0")], t).unwrap();
        send(&mut l, &a, "mulai", &[], t).unwrap();
        assert_eq!(
            enter(&mut l, "gabung", &a.code, t).err().unwrap().0,
            409,
            "terlambat"
        );

        let answer = solution(&l, &a);
        let good = [("answer", answer.as_str()), ("have", "1")];
        let early = send(&mut l, &a, "kabar", &good, t).unwrap();
        assert!(
            early.contains(r#""time":null"#) && !early.contains(r#""progress":100"#),
            "hitung mundur"
        );

        let t = t + COUNTDOWN + Duration::from_secs(9);
        let bad = send(
            &mut l,
            &b,
            "kabar",
            &[("answer", "1,2"), ("have", "1"), ("progress", "100")],
            t,
        )
        .unwrap();
        assert!(
            bad.contains(r#""progress":99"#),
            "jawaban salah tidak menang"
        );
        let stale = send(
            &mut l,
            &a,
            "kabar",
            &[("answer", answer.as_str()), ("have", "0")],
            t,
        )
        .unwrap();
        assert!(!stale.contains(r#""time":9000"#), "jawaban ronde lama");
        let won = send(&mut l, &a, "kabar", &good, t).unwrap();
        assert!(won.contains(r#""time":9000"#) && won.contains(r#""phase":"main""#));
        assert!(send(&mut l, &b, "cukup", &[], t)
            .unwrap()
            .contains(r#""phase":"selesai""#));
        assert!(send(&mut l, &b, "lagi", &[], t)
            .unwrap()
            .contains(r#""phase":"tunggu""#));
    }

    #[test]
    fn rematch_starts_when_everyone_present_agrees() {
        for b_leaves in [false, true] {
            let (mut l, t) = (Lobby::default(), Instant::now());
            let a = enter(&mut l, "buat", "", t).unwrap();
            let b = enter(&mut l, "gabung", &a.code, t).unwrap();
            send(&mut l, &a, "mulai", &[], t).unwrap();
            let early = send(&mut l, &a, "siap", &[], t).unwrap();
            assert!(!early.contains(r#""ready":true"#), "ronde belum selesai");
            let t = t + COUNTDOWN;
            send(&mut l, &a, "cukup", &[], t).unwrap();
            send(&mut l, &b, "cukup", &[], t).unwrap();
            let one = send(&mut l, &a, "siap", &[], t).unwrap();
            assert!(one.contains(r#""phase":"selesai""#) && one.contains(r#""ready":true"#));
            if b_leaves {
                send(&mut l, &b, "keluar", &[], t).unwrap();
                let alone = send(&mut l, &a, "kabar", &[], t).unwrap();
                assert!(alone.contains(r#""phase":"tunggu""#), "tinggal sendirian");
            } else {
                let both = send(&mut l, &b, "siap", &[], t).unwrap();
                assert!(both.contains(r#""phase":"main""#) && both.contains(r#""round":2"#));
                assert!(!both.contains(r#""ready":true"#));
            }
        }
    }

    #[test]
    fn round_ends_after_grace_or_when_the_rest_are_gone() {
        for (wait, b_stays) in [
            (GRACE + Duration::from_secs(1), true),
            (GONE + Duration::from_secs(1), false),
        ] {
            let (mut l, t) = (Lobby::default(), Instant::now());
            let a = enter(&mut l, "buat", "", t).unwrap();
            let b = enter(&mut l, "gabung", &a.code, t).unwrap();
            send(&mut l, &a, "atur", &[("game", "sudoku")], t).unwrap();
            send(&mut l, &a, "mulai", &[], t).unwrap();
            let t = t + COUNTDOWN;
            let answer = solution(&l, &a);
            send(&mut l, &b, "kabar", &[], t).unwrap();
            send(
                &mut l,
                &a,
                "kabar",
                &[("answer", &answer), ("have", "1")],
                t,
            )
            .unwrap();
            let t = t + wait;
            if b_stays {
                send(&mut l, &b, "kabar", &[], t).unwrap();
            }
            assert!(send(&mut l, &a, "kabar", &[], t)
                .unwrap()
                .contains("selesai"));
        }
    }

    #[test]
    fn quick_match_pairs_strangers_but_not_private_rooms() {
        let (mut l, t) = (Lobby::default(), Instant::now());
        let private = enter(&mut l, "buat", "", t).unwrap();
        let a = enter(&mut l, "cepat", "", t).unwrap();
        assert_ne!(private.code, a.code);
        let b = enter(&mut l, "cepat", "", t).unwrap();
        assert_eq!(a.code, b.code);
        assert!(send(&mut l, &a, "kabar", &[], t)
            .unwrap()
            .contains(r#""phase":"main""#));
        assert_ne!(enter(&mut l, "cepat", "", t).unwrap().code, a.code);
    }

    #[test]
    fn robot_room_capacity_and_cleanup() {
        let (mut l, t) = (Lobby::default(), Instant::now());
        let a = enter(&mut l, "buat", "", t).unwrap();
        assert!(send(&mut l, &a, "robot", &[], t)
            .unwrap()
            .contains(r#""bot":true"#));
        send(&mut l, &a, "mulai", &[], t).unwrap();
        let late = t + Duration::from_secs(170);
        assert!(
            send(&mut l, &a, "kabar", &[], late)
                .unwrap()
                .contains(r#""progress":100,"time":"#),
            "robot selesai"
        );

        let c = enter(&mut l, "buat", "", late).unwrap();
        for _ in 0..3 {
            enter(&mut l, "gabung", &c.code, late).unwrap();
        }
        assert_eq!(
            enter(&mut l, "gabung", &c.code, late).err().unwrap().0,
            409,
            "penuh"
        );
        let stranger = Seat {
            code: c.code.clone(),
            token: "salah".into(),
        };
        assert_eq!(
            send(&mut l, &stranger, "kabar", &[], late).unwrap_err().0,
            404
        );

        let much_later = late + FORGET + Duration::from_secs(1);
        assert_eq!(
            send(&mut l, &c, "kabar", &[], much_later).unwrap_err().0,
            404,
            "ruang dibersihkan"
        );
        assert!(l.rooms.is_empty());
    }
}
