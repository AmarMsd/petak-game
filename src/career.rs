//! Petualangan: 500 level tetap. Nomor level yang sama selalu memberi soal yang sama.

use crate::{
    maze,
    puzzle::{Game, Puzzle},
    rng::Rng,
    sudoku, words,
};

pub const LEVELS: usize = 500;
/// Banyak level per dunia; level terakhir tiap dunia adalah puncaknya.
pub const WORLD: usize = 25;

/// Permainan bergiliran supaya tidak membosankan. Urutan ini juga dipakai peta di `web/app.js`.
/// Jangan diubah: isi level yang sudah dimainkan orang akan ikut berubah.
const ORDER: [Game; 3] = [Game::Sudoku, Game::Kata, Game::Rute];

pub fn game(level: usize) -> Game {
    ORDER[(level - 1) % 3]
}

/// Kesulitan 0 sampai 1. Naik pelan dengan gelombang: tiap level kelima lebih ringan
/// sebagai waktu bernapas, dan puncak dunia sedikit lebih menantang.
pub fn difficulty(level: usize) -> f64 {
    let base = (level - 1) as f64 / (LEVELS - 1) as f64;
    let wave = if level % WORLD == 0 {
        0.05
    } else if level % 5 == 0 {
        -0.05
    } else {
        0.0
    };
    (base + wave).clamp(0.0, 1.0)
}

/// Nilai di antara `from` dan `to` sesuai posisi `d` pada rentang `lo..hi`.
fn scale(d: f64, (lo, hi): (f64, f64), from: f64, to: f64) -> usize {
    let t = ((d - lo) / (hi - lo)).clamp(0.0, 1.0);
    (from + (to - from) * t).round() as usize
}

fn sudoku_spec(d: f64) -> sudoku::Spec {
    if d < 0.08 {
        sudoku::Spec::new(4, scale(d, (0.0, 0.08), 10.0, 6.0), true)
    } else if d < 0.28 {
        sudoku::Spec::new(6, scale(d, (0.08, 0.28), 22.0, 13.0), true)
    } else if d < 0.8 {
        sudoku::Spec::new(9, scale(d, (0.28, 0.8), 48.0, 30.0), true)
    } else {
        sudoku::Spec::new(9, scale(d, (0.8, 1.0), 30.0, 25.0), false)
    }
}

fn words_spec(d: f64, theme: usize) -> words::Spec {
    let dirs = match d {
        d if d < 0.15 => 2,
        d if d < 0.45 => 4,
        _ => 8,
    };
    words::Spec {
        n: scale(d, (0.0, 1.0), 6.0, 13.0),
        count: scale(d, (0.0, 1.0), 4.0, 13.0),
        dirs,
        theme: Some(theme),
    }
}

/// `None` bila nomor level di luar 1 sampai 500.
pub fn generate(level: usize) -> Option<Puzzle> {
    if !(1..=LEVELS).contains(&level) {
        return None;
    }
    let d = difficulty(level);
    let mut rng = Rng::new(level as u64);
    Some(match game(level) {
        Game::Sudoku => Puzzle::Sudoku(sudoku::generate(sudoku_spec(d), &mut rng)),
        Game::Kata => Puzzle::Kata(words::generate(words_spec(d, level / 3), &mut rng)),
        Game::Rute => {
            let n = scale(d, (0.0, 1.0), 5.0, 18.0);
            Puzzle::Rute(maze::generate(maze::Spec { n }, &mut rng))
        }
        Game::Crossmath => return None, // Tidak ada di `ORDER`.
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_500_levels_exist_and_never_change() {
        for level in 1..=LEVELS {
            let puzzle = generate(level).expect("level ada");
            assert_eq!(
                puzzle.to_json(),
                generate(level).unwrap().to_json(),
                "level {level}"
            );
            if let Puzzle::Kata(p) = &puzzle {
                let spec = words_spec(difficulty(level), 0);
                assert_eq!(p.words.len(), spec.count, "level {level} kurang kata");
            }
        }
        assert!(generate(0).is_none() && generate(LEVELS + 1).is_none());
    }

    #[test]
    fn difficulty_rises_with_breathers() {
        assert!(difficulty(1) == 0.0 && difficulty(LEVELS) == 1.0);
        for world in 0..19 {
            let first = world * WORLD + 1;
            assert!(difficulty(first + WORLD) > difficulty(first));
            assert!(
                difficulty(first + 29) < difficulty(first + 28),
                "level kelima lebih ringan"
            );
        }
    }

    #[test]
    fn neighbouring_levels_use_different_games() {
        assert!((1..LEVELS).all(|l| game(l) != game(l + 1)));
    }
}
