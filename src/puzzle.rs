//! Satu wadah untuk ketiga permainan, dipakai oleh Petualangan dan Tanding.

use crate::{maze, rng::Rng, sudoku, words};

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Game {
    Sudoku,
    Kata,
    Rute,
}

impl Game {
    pub const ALL: [Game; 3] = [Game::Sudoku, Game::Kata, Game::Rute];

    pub fn name(self) -> &'static str {
        match self {
            Game::Sudoku => "sudoku",
            Game::Kata => "kata",
            Game::Rute => "rute",
        }
    }

    pub fn parse(s: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|g| g.name() == s)
    }
}

pub enum Puzzle {
    Sudoku(sudoku::Puzzle),
    Kata(words::Puzzle),
    Rute(maze::Maze),
}

impl Puzzle {
    /// Soal untuk main bebas; `None` bila tingkatnya tidak ada.
    pub fn free_play(game: Game, level: &str, rng: &mut Rng) -> Option<Self> {
        Some(match game {
            Game::Sudoku => {
                Puzzle::Sudoku(sudoku::generate(sudoku::Level::parse(level)?.spec(), rng))
            }
            Game::Kata => Puzzle::Kata(words::generate(words::Level::parse(level)?.spec(), rng)),
            Game::Rute => Puzzle::Rute(maze::generate(maze::Level::parse(level)?.spec(), rng)),
        })
    }

    pub fn to_json(&self) -> String {
        match self {
            Puzzle::Sudoku(p) => p.to_json(),
            Puzzle::Kata(p) => p.to_json(),
            Puzzle::Rute(p) => p.to_json(),
        }
    }

    /// Memeriksa jawaban akhir pemain.
    ///
    /// Sudoku: isi semua kotak. Kata: pasangan kotak awal dan akhir tiap kata.
    /// Rute: urutan kotak dari awal sampai tujuan.
    pub fn is_solved_by(&self, answer: &[usize]) -> bool {
        match self {
            Puzzle::Sudoku(p) => {
                answer.len() == p.solution.len()
                    && answer
                        .iter()
                        .zip(&p.solution)
                        .all(|(&a, &s)| a == s as usize)
            }
            Puzzle::Kata(p) => {
                answer.len() == p.words.len() * 2
                    && p.words.iter().all(|w| {
                        let ends = [w.cells[0], w.cells[w.cells.len() - 1]];
                        answer.chunks(2).any(|pair| pair == ends)
                    })
            }
            Puzzle::Rute(m) => {
                answer.first() == Some(&m.start)
                    && answer.last() == Some(&m.goal)
                    && answer.windows(2).all(|w| m.connects(w[0], w[1]))
            }
        }
    }
}
