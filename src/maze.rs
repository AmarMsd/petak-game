//! Cari Rute: labirin dengan beberapa jalan, sehingga rute terpendek perlu dipikirkan.

use crate::{json_numbers, rng::Rng};
use std::collections::VecDeque;

/// (bit pintu, bit pintu dari sisi seberang, geser baris, geser kolom)
const SIDES: [(u8, u8, i32, i32); 4] = [(1, 4, -1, 0), (2, 8, 0, 1), (4, 1, 1, 0), (8, 2, 0, -1)];

/// Bentuk labirin yang diminta.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct Spec {
    pub n: usize,
}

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
        let n = match self {
            Level::Easy => 7,
            Level::Medium => 11,
            Level::Hard => 16,
        };
        Spec { n }
    }
}

pub struct Maze {
    pub n: usize,
    /// Pintu terbuka per kotak: 1 atas, 2 kanan, 4 bawah, 8 kiri.
    pub doors: Vec<u8>,
    pub start: usize,
    pub goal: usize,
    /// Jarak terpendek dari tiap kotak ke tujuan.
    pub distance: Vec<usize>,
}

impl Maze {
    /// Benar bila ada pintu langsung dari kotak `a` ke kotak `b`.
    pub fn connects(&self, a: usize, b: usize) -> bool {
        SIDES.iter().any(|&(bit, _, dr, dc)| {
            self.doors.get(a).is_some_and(|d| d & bit != 0)
                && neighbour(self.n, a, dr, dc) == Some(b)
        })
    }

    pub fn to_json(&self) -> String {
        format!(
            r#"{{"n":{},"start":{},"goal":{},"doors":{},"distance":{}}}"#,
            self.n,
            self.start,
            self.goal,
            json_numbers(&self.doors),
            json_numbers(&self.distance)
        )
    }
}

fn neighbour(n: usize, i: usize, dr: i32, dc: i32) -> Option<usize> {
    let (r, c) = ((i / n) as i32 + dr, (i % n) as i32 + dc);
    let inside = (0..n as i32).contains(&r) && (0..n as i32).contains(&c);
    inside.then_some(r as usize * n + c as usize)
}

fn distances(n: usize, doors: &[u8], from: usize) -> Vec<usize> {
    let mut dist = vec![usize::MAX; n * n];
    dist[from] = 0;
    let mut queue = VecDeque::from([from]);
    while let Some(i) = queue.pop_front() {
        for (bit, _, dr, dc) in SIDES {
            if doors[i] & bit == 0 {
                continue;
            }
            if let Some(j) = neighbour(n, i, dr, dc).filter(|&j| dist[j] == usize::MAX) {
                dist[j] = dist[i] + 1;
                queue.push_back(j);
            }
        }
    }
    dist
}

fn carve(n: usize, rng: &mut Rng) -> Vec<u8> {
    let mut doors = vec![0u8; n * n];
    let mut visited = vec![false; n * n];
    let first = rng.below(n * n);
    visited[first] = true;
    let mut stack = vec![first];
    while let Some(&i) = stack.last() {
        let mut sides = SIDES;
        rng.shuffle(&mut sides);
        let next = sides.iter().find_map(|&(bit, back, dr, dc)| {
            neighbour(n, i, dr, dc)
                .filter(|&j| !visited[j])
                .map(|j| (bit, back, j))
        });
        match next {
            Some((bit, back, j)) => {
                doors[i] |= bit;
                doors[j] |= back;
                visited[j] = true;
                stack.push(j);
            }
            None => {
                stack.pop();
            }
        }
    }
    // Buka sekitar separuh jalan buntu supaya ada lebih dari satu rute.
    for i in 0..n * n {
        if doors[i].count_ones() == 1 && rng.below(2) == 0 {
            let mut sides = SIDES;
            rng.shuffle(&mut sides);
            let closed = sides.iter().find_map(|&(bit, back, dr, dc)| {
                neighbour(n, i, dr, dc)
                    .filter(|_| doors[i] & bit == 0)
                    .map(|j| (bit, back, j))
            });
            if let Some((bit, back, j)) = closed {
                doors[i] |= bit;
                doors[j] |= back;
            }
        }
    }
    doors
}

pub fn generate(spec: Spec, rng: &mut Rng) -> Maze {
    let n = spec.n;
    let corners = [0, n - 1, n * n - 1, n * n - n];
    let corner = rng.below(4);
    let (start, goal) = (corners[corner], corners[(corner + 2) % 4]);
    // Dari beberapa labirin, ambil yang rutenya paling berliku.
    let mut best = Maze {
        n,
        doors: vec![],
        start,
        goal,
        distance: vec![],
    };
    for _ in 0..6 {
        let doors = carve(n, rng);
        let distance = distances(n, &doors, goal);
        if best.distance.is_empty() || distance[start] > best.distance[start] {
            best.doors = doors;
            best.distance = distance;
        }
    }
    best
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mazes_are_connected_and_consistent() {
        for level in [Level::Easy, Level::Medium, Level::Hard] {
            let mut with_choices = 0;
            for seed in 0..200 {
                let m = generate(level.spec(), &mut Rng::new(seed));
                let mut open = 0;
                for i in 0..m.n * m.n {
                    assert_ne!(m.distance[i], usize::MAX, "kotak {i} terputus");
                    for (bit, back, dr, dc) in SIDES {
                        if m.doors[i] & bit != 0 {
                            let j = neighbour(m.n, i, dr, dc).expect("pintu mengarah keluar");
                            assert_ne!(m.doors[j] & back, 0, "pintu hanya terbuka satu arah");
                            assert!(m.distance[i].abs_diff(m.distance[j]) <= 1);
                            open += 1;
                        }
                    }
                }
                assert_eq!(m.distance[m.goal], 0);
                assert!(m.distance[m.start] >= 2 * (m.n - 1));
                with_choices += usize::from(open / 2 > m.n * m.n - 1);
            }
            assert!(
                with_choices > 190,
                "{level:?}: hanya {with_choices} labirin punya pilihan rute"
            );
        }
    }
}
