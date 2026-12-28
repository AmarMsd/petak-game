//! Crossmath: hitungan mendatar dan menurun yang bersilang. Setiap soal punya tepat satu jawaban.

use crate::{json_numbers, rng::Rng};

pub struct Spec {
    /// Banyak angka di satu sisi; papan berukuran `2 * side - 1` kotak.
    side: usize,
    max: u32,
    ops: &'static [char],
    blanks: usize,
}

#[derive(Clone, Copy)]
pub enum Level {
    Mudah,
    Sedang,
    Sulit,
}

impl Level {
    pub fn parse(s: &str) -> Option<Self> {
        Some(match s {
            "0" => Level::Mudah,
            "1" => Level::Sedang,
            "2" => Level::Sulit,
            _ => return None,
        })
    }

    pub fn spec(self) -> Spec {
        let (side, max, ops, blanks): (_, _, &[char], _) = match self {
            Level::Mudah => (3, 20, &['+', '−'], 5),
            Level::Sedang => (4, 50, &['+', '−', '×'], 8),
            Level::Sulit => (5, 99, &['+', '−', '×', '÷'], 13),
        };
        Spec {
            side,
            max,
            ops,
            blanks,
        }
    }
}

/// Satu hitungan `a op b = c`; isinya nomor titik pada kisi angka.
struct Line {
    spots: [usize; 3],
    op: char,
}

fn holds([a, b, c]: [u32; 3], op: char) -> bool {
    match op {
        '+' => a + b == c,
        '−' => a == b + c,
        '×' => a * b == c,
        _ => a == b * c,
    }
}

pub struct Puzzle {
    side: usize,
    lines: Vec<Line>,
    /// Angka jawaban di tiap titik; nol berarti di luar papan.
    values: Vec<u32>,
    blank: Vec<bool>,
    /// Angka yang tersedia untuk pemain, sudah diacak.
    pool: Vec<u32>,
}

impl Puzzle {
    /// Jawaban kotak kosong, dari kiri ke kanan lalu ke bawah.
    pub fn solution(&self) -> Vec<u32> {
        (0..self.values.len())
            .filter(|&i| self.blank[i])
            .map(|i| self.values[i])
            .collect()
    }

    /// Isi `cells`: angka soal, tanda hitung, `?` untuk kotak kosong, atau teks kosong di luar papan.
    pub fn to_json(&self) -> String {
        let n = self.side * 2 - 1;
        let mut cells = vec![String::new(); n * n];
        let place = |spot: usize| spot / self.side * 2 * n + spot % self.side * 2;
        for (i, &v) in self.values.iter().enumerate().filter(|(_, &v)| v > 0) {
            cells[place(i)] = if self.blank[i] {
                "?".into()
            } else {
                v.to_string()
            };
        }
        for line in &self.lines {
            let [a, b, c] = line.spots.map(place);
            cells[(a + b) / 2] = line.op.into();
            cells[(b + c) / 2] = "=".into();
        }
        format!(
            r#"{{"n":{n},"cells":["{}"],"solution":{},"pool":{}}}"#,
            cells.join(r#"",""#),
            json_numbers(&self.solution()),
            json_numbers(&self.pool)
        )
    }
}

/// Satu hitungan di tiap baris dan kolom, semuanya saling tersambung.
fn layout(side: usize, rng: &mut Rng) -> Vec<[usize; 3]> {
    loop {
        let lines: Vec<[usize; 3]> = (0..side * 2)
            .map(|k| {
                let from = rng.below(side - 2);
                [0, 1, 2].map(|j| {
                    if k < side {
                        k * side + from + j
                    } else {
                        (from + j) * side + k - side
                    }
                })
            })
            .collect();
        let mut joined = vec![false; lines.len()];
        let mut queue = vec![0];
        joined[0] = true;
        while let Some(at) = queue.pop() {
            for (i, line) in lines.iter().enumerate() {
                if !joined[i] && line.iter().any(|s| lines[at].contains(s)) {
                    joined[i] = true;
                    queue.push(i);
                }
            }
        }
        if joined.iter().all(|&j| j) {
            return lines;
        }
    }
}

type Facts = Vec<(char, Vec<[u32; 3]>)>;

/// Semua hitungan yang mungkin per tanda. Kali dan bagi dengan satu dilewati karena membosankan.
fn facts(spec: &Spec) -> Facts {
    let fits = |op, max: u32| {
        let low = if matches!(op, '×' | '÷') { 2 } else { 1 };
        (low..=max)
            .flat_map(move |x| (low..=max).map(move |y| (x, y)))
            .filter_map(move |(x, y)| {
                let (big, sum) = (x * y, x + y);
                let fact = match op {
                    '+' => [x, y, sum],
                    '−' => [sum, x, y],
                    '×' => [x, y, big],
                    _ => [big, x, y],
                };
                fact.iter().all(|&v| v <= max).then_some(fact)
            })
            .collect()
    };
    spec.ops
        .iter()
        .map(|&op| (op, fits(op, spec.max)))
        .collect()
}

/// Isi papan mulai dari hitungan yang paling terikat; `None` bila buntu.
fn fill(shape: &[[usize; 3]], facts: &Facts, side: usize, rng: &mut Rng) -> Option<Puzzle> {
    let mut values = vec![0; side * side];
    let mut left: Vec<_> = shape.to_vec();
    let mut lines = vec![];
    rng.shuffle(&mut left);
    while !left.is_empty() {
        let next =
            (0..left.len()).max_by_key(|&i| left[i].iter().filter(|&&s| values[s] > 0).count())?;
        let spots = left.swap_remove(next);
        let known = spots.map(|s| values[s]);
        let mut order: Vec<usize> = (0..facts.len()).collect();
        rng.shuffle(&mut order);
        let (op, fact) = order.into_iter().find_map(|k| {
            let (op, all) = &facts[k];
            let fits: Vec<_> = all
                .iter()
                .filter(|f| f.iter().zip(&known).all(|(v, k)| *k == 0 || v == k))
                .collect();
            (!fits.is_empty()).then(|| (*op, *fits[rng.below(fits.len())]))
        })?;
        for (s, v) in spots.into_iter().zip(fact) {
            values[s] = v;
        }
        lines.push(Line { spots, op });
    }
    Some(Puzzle {
        side,
        lines,
        blank: vec![false; values.len()],
        values,
        pool: vec![],
    })
}

/// Pencari jawaban. Berhenti begitu ada dua jawaban atau `budget` habis.
struct Search<'a> {
    lines: &'a [Line],
    values: Vec<u32>,
    /// Angka tersedia beserta sisanya.
    pool: Vec<(u32, usize)>,
    found: usize,
    budget: usize,
}

impl Search<'_> {
    fn run(&mut self) {
        if self.budget == 0 || self.found > 1 {
            return;
        }
        self.budget -= 1;
        let empty = |line: &Line| line.spots.iter().filter(|&&s| self.values[s] == 0).count();
        let Some(line) = self
            .lines
            .iter()
            .filter(|l| empty(l) > 0)
            .min_by_key(|l| empty(l))
        else {
            self.found += 1;
            return;
        };
        let spot = *line.spots.iter().find(|&&s| self.values[s] == 0).unwrap();
        for k in 0..self.pool.len() {
            if self.pool[k].1 == 0 {
                continue;
            }
            self.values[spot] = self.pool[k].0;
            let fine = self.lines.iter().all(|l| {
                let v = l.spots.map(|s| self.values[s]);
                !l.spots.contains(&spot) || v.contains(&0) || holds(v, l.op)
            });
            if fine {
                self.pool[k].1 -= 1;
                self.run();
                self.pool[k].1 += 1;
            }
            self.values[spot] = 0;
        }
    }
}

fn has_one_answer(p: &Puzzle) -> bool {
    let mut pool: Vec<(u32, usize)> = vec![];
    let mut values = p.values.clone();
    for i in (0..values.len()).filter(|&i| p.blank[i]) {
        match pool.iter_mut().find(|(v, _)| *v == values[i]) {
            Some((_, count)) => *count += 1,
            None => pool.push((values[i], 1)),
        }
        values[i] = 0;
    }
    let mut search = Search {
        lines: &p.lines,
        values,
        pool,
        found: 0,
        budget: 5000,
    };
    search.run();
    // Pencarian yang tidak tuntas dianggap gagal, supaya jaminannya tetap berlaku.
    search.budget > 0 && search.found == 1
}

pub fn generate(spec: Spec, rng: &mut Rng) -> Puzzle {
    let facts = facts(&spec);
    loop {
        let shape = layout(spec.side, rng);
        let Some(mut p) = (0..20).find_map(|_| fill(&shape, &facts, spec.side, rng)) else {
            continue;
        };
        let mut spots: Vec<usize> = (0..p.values.len()).filter(|&i| p.values[i] > 0).collect();
        rng.shuffle(&mut spots);
        let mut blanks = 0;
        for i in spots {
            if blanks == spec.blanks {
                break;
            }
            p.blank[i] = true;
            if has_one_answer(&p) {
                blanks += 1;
            } else {
                p.blank[i] = false;
            }
        }
        if blanks == spec.blanks {
            p.pool = p.solution();
            rng.shuffle(&mut p.pool);
            return p;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_puzzle_is_fair() {
        for level in [Level::Mudah, Level::Sedang, Level::Sulit] {
            for seed in 0..150 {
                let spec = level.spec();
                let (side, max, blanks) = (spec.side, spec.max, spec.blanks);
                let p = generate(spec, &mut Rng::new(seed));
                assert_eq!(p.lines.len(), side * 2);
                assert!(p
                    .lines
                    .iter()
                    .all(|l| holds(l.spots.map(|s| p.values[s]), l.op)));
                assert!(p.values.iter().all(|&v| v <= max));
                assert!(has_one_answer(&p));
                let (mut pool, mut answer) = (p.pool.clone(), p.solution());
                assert_eq!(answer.len(), blanks);
                pool.sort_unstable();
                answer.sort_unstable();
                assert_eq!(pool, answer);
            }
        }
    }

    #[test]
    fn two_answers_are_noticed() {
        // ? + ? = 5 dengan angka 2 dan 3 bisa diisi dua cara.
        let p = Puzzle {
            side: 3,
            lines: vec![Line {
                spots: [0, 1, 2],
                op: '+',
            }],
            values: vec![2, 3, 5, 0, 0, 0, 0, 0, 0],
            blank: vec![true, true, false, false, false, false, false, false, false],
            pool: vec![2, 3],
        };
        assert!(!has_one_answer(&p));
    }
}
