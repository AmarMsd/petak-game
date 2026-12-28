//! Logika semua permainan. Tidak bergantung pada server atau tampilan.

pub mod career;
pub mod cross;
pub mod limit;
pub mod maze;
pub mod puzzle;
pub mod rng;
pub mod sudoku;
pub mod versus;
pub mod words;

/// Menulis deret angka sebagai array JSON.
pub(crate) fn json_numbers<T: std::fmt::Display>(items: &[T]) -> String {
    let parts: Vec<String> = items.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(","))
}
