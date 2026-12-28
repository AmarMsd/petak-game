//! Pembatas permintaan per pengunjung, supaya satu orang tidak menghabiskan server.

use std::{
    collections::HashMap,
    net::{IpAddr, Ipv6Addr},
    time::{Duration, Instant},
};

/// Jatah penuh. Cukup besar agar satu sekolah atau kantor dengan satu alamat tetap bisa bermain.
const BURST: f64 = 300.0;
/// Jatah yang kembali tiap detik. Satu pemain Tanding memakai sekitar satu.
const REFILL: f64 = 40.0;
const MAX_VISITORS: usize = 20_000;

#[derive(Default)]
pub struct Limiter {
    visitors: HashMap<IpAddr, (f64, Instant)>,
}

impl Limiter {
    /// Benar bila permintaan seharga `cost` masih boleh dilayani.
    pub fn allow(&mut self, who: IpAddr, cost: f64, now: Instant) -> bool {
        let who = group(who);
        if self.visitors.len() >= MAX_VISITORS && !self.visitors.contains_key(&who) {
            // Yang jatahnya sudah penuh lagi sama saja dengan pengunjung baru.
            let full = Duration::from_secs_f64(BURST / REFILL);
            self.visitors
                .retain(|_, (_, at)| now.duration_since(*at) < full);
            if self.visitors.len() >= MAX_VISITORS {
                return false;
            }
        }
        let (left, at) = self.visitors.entry(who).or_insert((BURST, now));
        *left = (*left + now.duration_since(*at).as_secs_f64() * REFILL).min(BURST);
        *at = now;
        if *left < cost {
            return false;
        }
        *left -= cost;
        true
    }
}

/// Satu pelanggan IPv6 biasanya memegang satu blok /64 penuh.
fn group(ip: IpAddr) -> IpAddr {
    match ip {
        IpAddr::V4(_) => ip,
        IpAddr::V6(v6) => Ipv6Addr::from(u128::from(v6) >> 64 << 64).into(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stops_floods_and_recovers() {
        let (mut limiter, start) = (Limiter::default(), Instant::now());
        let (a, b) = ([1, 1, 1, 1].into(), [2, 2, 2, 2].into());
        assert!((0..300).all(|_| limiter.allow(a, 1.0, start)));
        assert!(!limiter.allow(a, 1.0, start));
        assert!(limiter.allow(b, 1.0, start), "pengunjung lain ikut terkena");
        assert!(limiter.allow(a, 40.0, start + Duration::from_secs(1)));
        assert!(!limiter.allow(a, 1.0, start + Duration::from_secs(1)));
    }

    #[test]
    fn same_ipv6_block_shares_one_allowance() {
        let (mut limiter, now) = (Limiter::default(), Instant::now());
        assert!(limiter.allow("2001:db8::1".parse().unwrap(), 300.0, now));
        assert!(!limiter.allow("2001:db8::2".parse().unwrap(), 1.0, now));
        assert!(limiter.allow("2001:db8:0:1::1".parse().unwrap(), 1.0, now));
    }

    #[test]
    fn memory_stays_bounded() {
        let (mut limiter, now) = (Limiter::default(), Instant::now());
        for i in 0..MAX_VISITORS as u32 + 50 {
            limiter.allow(std::net::Ipv4Addr::from(i).into(), 1.0, now);
        }
        assert_eq!(limiter.visitors.len(), MAX_VISITORS);
        assert!(limiter.allow([9, 9, 9, 9].into(), 1.0, now + Duration::from_secs(60)));
        assert_eq!(limiter.visitors.len(), 1);
    }
}
