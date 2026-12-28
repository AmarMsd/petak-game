#!/usr/bin/env bash
# Memasang atau memperbarui Petak sebagai layanan systemd. Jalankan sebagai pengguna biasa.
set -euo pipefail
cd "$(dirname "$0")/.."

gagal() { echo "Gagal: $*" >&2; exit 1; }

[ "$(uname -s)" = Linux ] || gagal "skrip ini untuk server Linux"
[ "$(id -u)" -ne 0 ] || gagal "jalankan sebagai pengguna biasa, bukan root"
for alat in systemctl curl sudo; do
  command -v "$alat" >/dev/null || gagal "$alat belum terpasang"
done
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env"
command -v cargo >/dev/null || gagal "Rust belum terpasang. Lihat https://rustup.rs"

if ! systemctl is-active --quiet petak && curl -s -o /dev/null --max-time 3 http://127.0.0.1:7878/; then
  gagal "port 7878 sudah dipakai program lain"
fi

cargo build --release --locked
sudo install -m 755 target/release/petak /usr/local/bin/petak
sudo install -m 644 deploy/petak.service /etc/systemd/system/petak.service
sudo systemctl daemon-reload
sudo systemctl enable petak
sudo systemctl restart petak

for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fs --max-time 3 http://127.0.0.1:7878/ | grep -q '<title>Petak'; then
    echo "Petak berjalan di http://127.0.0.1:7878"
    echo "Sekarang arahkan Cloudflare Tunnel ke alamat itu."
    exit 0
  fi
  sleep 1
done
sudo systemctl status petak --no-pager || true
gagal "Petak tidak menjawab. Lihat: journalctl -u petak -e"
