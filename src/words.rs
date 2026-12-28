//! Cari Kata: kata bertema disembunyikan di antara huruf acak.

use crate::{json_numbers, rng::Rng};

const THEMES: &[(&str, &[&str])] = &[
    (
        "Hewan",
        &[
            "KUCING", "GAJAH", "HARIMAU", "KELINCI", "BURUNG", "JERAPAH", "KUDA", "SAPI",
            "KAMBING", "BEBEK", "MONYET", "ULAR", "RUSA", "ZEBRA", "SEMUT", "KOMODO",
        ],
    ),
    (
        "Buah",
        &[
            "MANGGA", "PISANG", "JERUK", "DURIAN", "RAMBUTAN", "SEMANGKA", "PEPAYA", "NANAS",
            "ANGGUR", "SALAK", "MANGGIS", "MELON", "APEL", "JAMBU", "SIRSAK", "ALPUKAT",
        ],
    ),
    (
        "Dapur",
        &[
            "WAJAN", "PANCI", "PIRING", "SENDOK", "GARPU", "GELAS", "PISAU", "KOMPOR", "GARAM",
            "GULA", "MERICA", "KUNYIT", "JAHE", "BAWANG", "MANGKUK", "TALENAN",
        ],
    ),
    (
        "Alam",
        &[
            "GUNUNG", "SUNGAI", "PANTAI", "HUTAN", "PELANGI", "HUJAN", "BINTANG", "BULAN",
            "MATAHARI", "DANAU", "POHON", "BUNGA", "AWAN", "OMBAK", "PASIR", "LEMBAH",
        ],
    ),
    (
        "Sekolah",
        &[
            "BUKU",
            "PENSIL",
            "GURU",
            "MURID",
            "KELAS",
            "PAPAN",
            "TULIS",
            "MEJA",
            "KURSI",
            "TAS",
            "RAPOR",
            "UJIAN",
            "BELAJAR",
            "MEMBACA",
            "SERAGAM",
            "PENGGARIS",
        ],
    ),
    (
        "Makanan",
        &[
            "RENDANG", "SATE", "BAKSO", "SOTO", "GUDEG", "TEMPE", "TAHU", "KETUPAT", "LONTONG",
            "PEMPEK", "RAWON", "RUJAK", "KERUPUK", "SAMBAL", "OPOR", "MARTABAK",
        ],
    ),
    (
        "Tubuh",
        &[
            "KEPALA", "RAMBUT", "MATA", "HIDUNG", "TELINGA", "MULUT", "GIGI", "LIDAH", "LEHER",
            "BAHU", "TANGAN", "JARI", "KAKI", "LUTUT", "PERUT", "PUNGGUNG",
        ],
    ),
    (
        "Rumah",
        &[
            "PINTU", "JENDELA", "ATAP", "LANTAI", "DINDING", "TANGGA", "KAMAR", "DAPUR", "SOFA",
            "LEMARI", "KASUR", "BANTAL", "CERMIN", "LAMPU", "KARPET", "HALAMAN",
        ],
    ),
    (
        "Kendaraan",
        &[
            "MOBIL",
            "MOTOR",
            "SEPEDA",
            "KERETA",
            "PESAWAT",
            "KAPAL",
            "PERAHU",
            "BECAK",
            "DELMAN",
            "TRUK",
            "BUS",
            "HELIKOPTER",
            "RAKIT",
            "TAKSI",
            "ANGKOT",
            "TRAKTOR",
        ],
    ),
    (
        "Pekerjaan",
        &[
            "DOKTER", "PETANI", "NELAYAN", "POLISI", "PILOT", "KOKI", "PENJAHIT", "PERAWAT",
            "TENTARA", "HAKIM", "PELUKIS", "PENARI", "MASINIS", "PENULIS", "AKTOR", "SOPIR",
        ],
    ),
    (
        "Warna",
        &[
            "MERAH", "KUNING", "HIJAU", "BIRU", "PUTIH", "HITAM", "COKELAT", "JINGGA", "UNGU",
            "KELABU", "EMAS", "PERAK", "NILA", "TOSKA", "KREM", "MAROON",
        ],
    ),
    (
        "Olahraga",
        &[
            "RENANG", "LARI", "VOLI", "BASKET", "TENIS", "SENAM", "SILAT", "TINJU", "PANAHAN",
            "GOLF", "CATUR", "KARATE", "DAYUNG", "LOMPAT", "BALAP", "SELANCAR",
        ],
    ),
    (
        "Musik",
        &[
            "GITAR", "PIANO", "BIOLA", "SULING", "GENDANG", "ANGKLUNG", "GAMELAN", "HARPA",
            "TEROMPET", "REBANA", "SASANDO", "NADA", "IRAMA", "LAGU", "KONSER", "GONG",
        ],
    ),
    (
        "Sayuran",
        &[
            "WORTEL", "BAYAM", "KANGKUNG", "TOMAT", "TERONG", "BROKOLI", "KENTANG", "KUBIS",
            "BUNCIS", "SELADA", "LABU", "JAGUNG", "SAWI", "PARE", "REBUNG", "LOBAK",
        ],
    ),
    (
        "Laut",
        &[
            "IKAN", "HIU", "PAUS", "PENYU", "GURITA", "CUMI", "UDANG", "KEPITING", "KARANG",
            "KERANG", "RUMPUT", "PERAHU", "PULAU", "LAYAR", "TELUK", "PELAUT",
        ],
    ),
    (
        "Angkasa",
        &[
            "BUMI", "BULAN", "MARS", "VENUS", "SATURNUS", "JUPITER", "KOMET", "ROKET", "SATELIT",
            "ASTRONOT", "PLANET", "ORBIT", "METEOR", "GALAKSI", "GERHANA", "NEPTUNUS",
        ],
    ),
];

/// Bentuk papan yang diminta.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Spec {
    pub n: usize,
    pub count: usize,
    /// Banyaknya arah yang dipakai dari `ALL_DIRS`.
    pub dirs: usize,
    /// Nomor tema; acak bila kosong.
    pub theme: Option<usize>,
}

/// Huruf pengisi, mengikuti kira-kira kekerapan huruf dalam bahasa Indonesia.
const FILLER: &[u8] = b"AAAAAAEEEIIIUUUOONNNRRSSTTKKLLMMGGPPBDDHJYWC";

const ALL_DIRS: [(i32, i32); 8] = [
    (0, 1),
    (1, 0),
    (1, 1),
    (-1, 1),
    (0, -1),
    (-1, 0),
    (-1, -1),
    (1, -1),
];

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Level {
    Easy,
    Medium,
    Hard,
}

impl Level {
    pub fn parse(s: &str) -> Option<Self> {
        Some(match s {
            "0" => Level::Easy,
            "1" => Level::Medium,
            "2" => Level::Hard,
            _ => return None,
        })
    }

    pub fn spec(self) -> Spec {
        let (n, count, dirs) = match self {
            Level::Easy => (8, 5, 2),
            Level::Medium => (10, 7, 4),
            Level::Hard => (12, 10, 8),
        };
        Spec {
            n,
            count,
            dirs,
            theme: None,
        }
    }
}

pub struct Placed {
    pub word: &'static str,
    /// Nomor kotak tiap huruf, berurutan dari huruf pertama.
    pub cells: Vec<usize>,
}

pub struct Puzzle {
    pub n: usize,
    pub theme: &'static str,
    pub letters: Vec<u8>,
    pub words: Vec<Placed>,
}

impl Puzzle {
    pub fn to_json(&self) -> String {
        let words: Vec<String> = self
            .words
            .iter()
            .map(|w| {
                format!(
                    r#"{{"word":"{}","cells":{}}}"#,
                    w.word,
                    json_numbers(&w.cells)
                )
            })
            .collect();
        format!(
            r#"{{"n":{},"theme":"{}","letters":"{}","words":[{}]}}"#,
            self.n,
            self.theme,
            String::from_utf8_lossy(&self.letters),
            words.join(",")
        )
    }
}

fn line(n: usize, start: usize, dir: (i32, i32), len: usize) -> Option<Vec<usize>> {
    let (r, c) = ((start / n) as i32, (start % n) as i32);
    (0..len as i32)
        .map(|k| {
            let (y, x) = (r + dir.0 * k, c + dir.1 * k);
            let inside = (0..n as i32).contains(&y) && (0..n as i32).contains(&x);
            inside.then_some(y as usize * n + x as usize)
        })
        .collect()
}

fn occurrences(n: usize, letters: &[u8], word: &str) -> usize {
    (0..n * n)
        .flat_map(|start| ALL_DIRS.iter().map(move |&d| (start, d)))
        .filter_map(|(start, d)| line(n, start, d, word.len()))
        .filter(|cells| {
            cells
                .iter()
                .zip(word.bytes())
                .all(|(&i, b)| letters[i] == b)
        })
        .count()
}

fn attempt(spec: Spec, rng: &mut Rng) -> Option<Puzzle> {
    let Spec {
        n,
        count,
        dirs,
        theme,
    } = spec;
    let theme = theme.unwrap_or_else(|| rng.below(THEMES.len()));
    let (theme, list) = THEMES[theme % THEMES.len()];
    let mut pool: Vec<&'static str> = list.iter().copied().filter(|w| w.len() <= n).collect();
    rng.shuffle(&mut pool);
    pool.truncate(count);
    // Kata panjang ditempatkan lebih dulu karena paling sulit mendapat ruang.
    pool.sort_by_key(|w| std::cmp::Reverse(w.len()));

    let mut letters = vec![0u8; n * n];
    let mut words = Vec::new();
    for word in pool {
        let cells = (0..300).find_map(|_| {
            let cells = line(n, rng.below(n * n), ALL_DIRS[rng.below(dirs)], word.len())?;
            let fits = cells
                .iter()
                .zip(word.bytes())
                .all(|(&i, b)| letters[i] == 0 || letters[i] == b);
            fits.then_some(cells)
        })?;
        for (&i, b) in cells.iter().zip(word.bytes()) {
            letters[i] = b;
        }
        words.push(Placed { word, cells });
    }
    for slot in letters.iter_mut().filter(|b| **b == 0) {
        *slot = FILLER[rng.below(FILLER.len())];
    }
    // Huruf acak bisa tak sengaja membentuk kata yang sama; ulangi bila begitu.
    if words.iter().any(|w| occurrences(n, &letters, w.word) != 1) {
        return None;
    }
    words.sort_by_key(|w| w.word);
    Some(Puzzle {
        n,
        theme,
        letters,
        words,
    })
}

pub fn generate(spec: Spec, rng: &mut Rng) -> Puzzle {
    loop {
        if let Some(puzzle) = attempt(spec, rng) {
            return puzzle;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn word_lists_are_usable() {
        for (theme, list) in THEMES {
            for w in *list {
                assert!(w.bytes().all(|b| b.is_ascii_uppercase()), "{theme}: {w}");
                assert!(
                    !w.bytes().eq(w.bytes().rev()),
                    "{w} palindrom, terbaca dua arah"
                );
                assert!(
                    !list.iter().any(|o| o != w && o.contains(w)),
                    "{w} ada di dalam kata lain"
                );
            }
            assert!(
                list.iter().filter(|w| w.len() <= 8).count() >= 10,
                "{theme} kurang kata"
            );
        }
    }

    #[test]
    fn every_word_is_findable_exactly_once() {
        for level in [Level::Easy, Level::Medium, Level::Hard] {
            let Spec { n, count, dirs, .. } = level.spec();
            for seed in 0..200 {
                let p = generate(level.spec(), &mut Rng::new(seed));
                assert_eq!((p.words.len(), p.letters.len()), (count, n * n));
                for w in &p.words {
                    let spelled: Vec<u8> = w.cells.iter().map(|&i| p.letters[i]).collect();
                    assert_eq!(spelled, w.word.as_bytes());
                    assert_eq!(occurrences(n, &p.letters, w.word), 1);
                    assert!(ALL_DIRS[..dirs].iter().any(|&d| line(
                        n,
                        w.cells[0],
                        d,
                        w.cells.len()
                    )
                    .as_ref()
                        == Some(&w.cells)));
                }
            }
        }
    }
}
