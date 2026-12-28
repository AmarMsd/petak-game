//! Sudoku 4x4, 6x6, dan 9x9. Setiap soal dijamin punya tepat satu jawaban.

use crate::{json_numbers, rng::Rng};

/// Bentuk soal yang diminta.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Spec {
    pub n: usize,
    pub box_h: usize,
    pub box_w: usize,
    /// Jumlah petunjuk yang dituju; hasilnya bisa sedikit lebih banyak.
    pub clues: usize,
    /// Harus bisa selesai dengan logika dasar, tanpa menebak.
    pub gentle: bool,
}

impl Spec {
    /// `n` harus 4, 6, atau 9.
    pub fn new(n: usize, clues: usize, gentle: bool) -> Self {
        let (box_h, box_w) = match n {
            4 => (2, 2),
            6 => (2, 3),
            _ => (3, 3),
        };
        Spec {
            n,
            box_h,
            box_w,
            clues,
            gentle,
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Level {
    Small,
    Medium,
    Large,
    Expert,
}

impl Level {
    pub fn parse(s: &str) -> Option<Self> {
        Some(match s {
            "0" => Level::Small,
            "1" => Level::Medium,
            "2" => Level::Large,
            "3" => Level::Expert,
            _ => return None,
        })
    }

    pub fn spec(self) -> Spec {
        match self {
            Level::Small => Spec::new(4, 7, true),
            Level::Medium => Spec::new(6, 16, true),
            Level::Large => Spec::new(9, 38, true),
            Level::Expert => Spec::new(9, 27, false),
        }
    }
}

#[derive(Clone)]
struct Board {
    n: usize,
    box_h: usize,
    box_w: usize,
    cells: Vec<u8>,
    rows: Vec<u16>,
    cols: Vec<u16>,
    boxes: Vec<u16>,
}

impl Board {
    fn new(n: usize, box_h: usize, box_w: usize) -> Self {
        Board {
            n,
            box_h,
            box_w,
            cells: vec![0; n * n],
            rows: vec![0; n],
            cols: vec![0; n],
            boxes: vec![0; n],
        }
    }

    fn from_cells(n: usize, box_h: usize, box_w: usize, cells: &[u8]) -> Self {
        let mut board = Board::new(n, box_h, box_w);
        for (i, &v) in cells.iter().enumerate() {
            if v != 0 {
                board.set(i, v);
            }
        }
        board
    }

    fn box_of(&self, i: usize) -> usize {
        let (r, c) = (i / self.n, i % self.n);
        (r / self.box_h) * self.box_h + c / self.box_w
    }

    fn set(&mut self, i: usize, v: u8) {
        let (bit, b) = (1 << v, self.box_of(i));
        self.cells[i] = v;
        self.rows[i / self.n] |= bit;
        self.cols[i % self.n] |= bit;
        self.boxes[b] |= bit;
    }

    fn clear(&mut self, i: usize) {
        let (bit, b) = (1u16 << self.cells[i], self.box_of(i));
        self.cells[i] = 0;
        self.rows[i / self.n] &= !bit;
        self.cols[i % self.n] &= !bit;
        self.boxes[b] &= !bit;
    }

    /// Bit ke-v menyala bila angka v masih boleh dipakai di kotak ini.
    fn candidates(&self, i: usize) -> u16 {
        let all = ((1u16 << self.n) - 1) << 1;
        all & !(self.rows[i / self.n] | self.cols[i % self.n] | self.boxes[self.box_of(i)])
    }

    /// Kotak kosong dengan pilihan paling sedikit.
    fn tightest(&self) -> Option<(usize, u16)> {
        (0..self.cells.len())
            .filter(|&i| self.cells[i] == 0)
            .map(|i| (i, self.candidates(i)))
            .min_by_key(|(_, mask)| mask.count_ones())
    }

    fn fill(&mut self, rng: &mut Rng) -> bool {
        let Some((i, mask)) = self.tightest() else {
            return true;
        };
        let mut options: Vec<u8> = (1..=self.n as u8)
            .filter(|v| mask & (1 << v) != 0)
            .collect();
        rng.shuffle(&mut options);
        for v in options {
            self.set(i, v);
            if self.fill(rng) {
                return true;
            }
            self.clear(i);
        }
        false
    }

    fn count_solutions(&mut self, limit: usize) -> usize {
        let Some((i, mask)) = self.tightest() else {
            return 1;
        };
        let mut found = 0;
        for v in 1..=self.n as u8 {
            if mask & (1 << v) != 0 {
                self.set(i, v);
                found += self.count_solutions(limit - found);
                self.clear(i);
                if found >= limit {
                    break;
                }
            }
        }
        found
    }

    /// Benar bila soal selesai dengan logika dasar saja, tanpa menebak.
    fn solvable_with_singles(mut self) -> bool {
        loop {
            let empty: Vec<usize> = (0..self.cells.len())
                .filter(|&i| self.cells[i] == 0)
                .collect();
            if empty.is_empty() {
                return true;
            }
            let next = empty.iter().find_map(|&i| {
                let mask = self.candidates(i);
                if mask.count_ones() == 1 {
                    return Some((i, mask.trailing_zeros() as u8));
                }
                let (r, c, b) = (i / self.n, i % self.n, self.box_of(i));
                let (mut in_row, mut in_col, mut in_box) = (0, 0, 0);
                for &j in empty.iter().filter(|&&j| j != i) {
                    let other = self.candidates(j);
                    if j / self.n == r {
                        in_row |= other;
                    }
                    if j % self.n == c {
                        in_col |= other;
                    }
                    if self.box_of(j) == b {
                        in_box |= other;
                    }
                }
                [in_row, in_col, in_box]
                    .iter()
                    .map(|others| mask & !others)
                    .find(|only| only.count_ones() == 1)
                    .map(|only| (i, only.trailing_zeros() as u8))
            });
            match next {
                Some((i, v)) => self.set(i, v),
                None => return false,
            }
        }
    }
}

pub struct Puzzle {
    pub n: usize,
    pub box_h: usize,
    pub box_w: usize,
    pub clues: Vec<u8>,
    pub solution: Vec<u8>,
}

impl Puzzle {
    pub fn to_json(&self) -> String {
        format!(
            r#"{{"n":{},"boxH":{},"boxW":{},"clues":{},"solution":{}}}"#,
            self.n,
            self.box_h,
            self.box_w,
            json_numbers(&self.clues),
            json_numbers(&self.solution)
        )
    }
}

pub fn generate(spec: Spec, rng: &mut Rng) -> Puzzle {
    let Spec {
        n,
        box_h,
        box_w,
        clues: target,
        gentle,
    } = spec;
    let mut full = Board::new(n, box_h, box_w);
    full.fill(rng);

    let mut clues = full.cells.clone();
    let mut order: Vec<usize> = (0..n * n).collect();
    rng.shuffle(&mut order);
    let mut left = n * n;
    for i in order {
        if left <= target {
            break;
        }
        let kept = std::mem::take(&mut clues[i]);
        let mut board = Board::from_cells(n, box_h, box_w, &clues);
        // Soal yang bisa diselesaikan dengan logika dasar pasti berjawaban tunggal.
        let ok = if gentle {
            board.solvable_with_singles()
        } else {
            board.count_solutions(2) == 1
        };
        if ok {
            left -= 1;
        } else {
            clues[i] = kept;
        }
    }
    Puzzle {
        n,
        box_h,
        box_w,
        clues,
        solution: full.cells,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_puzzle_is_valid_and_unique() {
        for level in [Level::Small, Level::Medium, Level::Large, Level::Expert] {
            for seed in 0..60 {
                let p = generate(level.spec(), &mut Rng::new(seed));
                let full = ((1u16 << p.n) - 1) << 1;
                let solved = Board::from_cells(p.n, p.box_h, p.box_w, &p.solution);
                for unit in [&solved.rows, &solved.cols, &solved.boxes] {
                    assert!(unit.iter().all(|&m| m == full), "{level:?} benih {seed}");
                }
                assert!(p
                    .clues
                    .iter()
                    .zip(&p.solution)
                    .all(|(c, s)| *c == 0 || c == s));
                let mut board = Board::from_cells(p.n, p.box_h, p.box_w, &p.clues);
                assert_eq!(board.count_solutions(2), 1, "{level:?} benih {seed}");
                assert!(p.clues.contains(&0));
            }
        }
    }

    #[test]
    fn non_expert_levels_never_need_guessing() {
        for level in [Level::Small, Level::Medium, Level::Large] {
            for seed in 100..140 {
                let p = generate(level.spec(), &mut Rng::new(seed));
                assert!(Board::from_cells(p.n, p.box_h, p.box_w, &p.clues).solvable_with_singles());
            }
        }
    }
}
