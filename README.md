# Petak

Game Sudoku, Crossmath, cari kata, dan labirin. Bisa dimainkan sendiri atau lawan teman.
Dibuat dengan Rust tanpa pustaka tambahan. Tampilannya dibuka di browser dan bisa dimainkan tanpa internet.

## Menjalankan

```bash
cargo run --release
```

Browser terbuka otomatis. Untuk bermain dari HP atau tablet di Wi-Fi yang sama:

```bash
cargo run --release -- --lan
```

Lalu buka alamat yang muncul di layar. Pilihan ini membuat game bisa dibuka siapa pun di jaringan itu, jadi pakai di jaringan yang kamu percaya.

| Pilihan | Kegunaan |
| --- | --- |
| `--lan` | Perangkat lain di Wi-Fi yang sama bisa ikut bermain |
| `--port ANGKA` | Memakai port tertentu (bawaan 7878) |
| `--no-open` | Tidak membuka browser otomatis |

## Cara bermain

- **Petualangan**: 500 level dalam 20 dunia. Nomor level yang sama selalu memberi soal yang sama.
- **Tanding**: 2 sampai 4 pemain mengerjakan soal yang sama. Buat ruang lalu bagikan kodenya, cari lawan, atau lawan robot.
- **Main bebas**: pilih permainan dan tingkatnya sendiri.

Crossmath ada di Main bebas dan Tanding, belum di Petualangan.

### Tanding lewat internet

Semua pemain harus terhubung ke server yang sama. Cara tercepat adalah terowongan sementara dengan `cloudflared`. Jalankan game di satu terminal:

```bash
cargo run --release -- --no-open --port 7878
```

Lalu di terminal lain:

```bash
cloudflared tunnel --url http://localhost:7878
```

Buka alamat `https://….trycloudflare.com` yang muncul, buat ruang, lalu bagikan tautannya. **Siapa pun yang punya alamat itu bisa membuka gamenya** selama kedua perintah berjalan. Tekan Ctrl+C untuk menutupnya. Agar selalu tersedia, pasang di server seperti di bawah ini.

Ruang tanding hanya ada di memori, jadi hilang saat program dimatikan. Server memeriksa jawaban akhir, tetapi soal beserta kuncinya dikirim ke browser, jadi pemain yang berniat curang tetap bisa curang.

## Memasang di server Linux dengan Cloudflare Tunnel

Yang dibutuhkan di server: `systemd`, `curl`, dan Rust 1.75 atau lebih baru. Tidak perlu membuka port di firewall.

1. Salin proyek dari komputer ini. Ganti `user@server` dengan alamat servermu:

   ```bash
   rsync -av --exclude target --exclude unslop --exclude .claude ./ user@server:petak/
   ```

2. Di server, masuk ke folder `petak`, lalu pasang. Jalankan sebagai pengguna biasa; skrip meminta `sudo` saat perlu:

   ```bash
   bash deploy/pasang.sh
   ```

3. Sambungkan tunnel yang sudah ada.
   - **Diatur lewat dashboard**: tambahkan public hostname pada tunnel itu, misalnya `petak.domainmu.com`, dengan layanan `HTTP` dan alamat `localhost:7878`.
   - **Diatur lewat `config.yml`**: tambahkan aturan ini di atas aturan terakhir (`http_status:404`), lalu mulai ulang `cloudflared`:

     ```yaml
     - hostname: petak.domainmu.com
       service: http://localhost:7878
     ```

     Nama itu juga perlu didaftarkan di DNS dengan `cloudflared tunnel route dns NAMA_TUNNEL petak.domainmu.com`.

`cloudflared` harus berjalan langsung di server yang sama. Bila ia berjalan di dalam Docker, `localhost` menunjuk ke kontainernya sendiri, jadi kontainer itu perlu memakai `--network host`.

Untuk memperbarui, ulangi langkah 1 dan 2. Pertandingan yang sedang berjalan akan terputus.

| Keperluan | Perintah |
| --- | --- |
| Melihat keadaan | `systemctl status petak` |
| Melihat catatan | `journalctl -u petak -e` |
| Menghentikan | `sudo systemctl disable --now petak` |

Setiap pengunjung dibatasi sekitar 40 permintaan per detik. Alamatnya dibaca dari header Cloudflare, dan hanya bila permintaan datang dari server itu sendiri. Jalankan satu salinan program saja, karena ruang tanding disimpan di memorinya.

## Aturan desain

- Kesulitan naik bertahap. Setiap level kelima lebih mudah, level terakhir tiap dunia lebih sulit
- Bintang dihitung dari jawaban yang dibuka dan panjang rute, bukan dari waktu
- Petunjuk ada dua tahap: arahan gratis, lalu jawaban bila diminta
- Bintang tidak pernah berkurang saat level diulang
- Pemain memilih sendiri mulai dari level 1, 101, atau 251
- Setiap lima level berturut-turut, tombol utama adalah berhenti
- Tidak ada nyawa, hadiah acak, notifikasi, atau hitungan hari yang hangus

## Isi proyek

| Berkas | Isi |
| --- | --- |
| `src/sudoku.rs` | Pembuat Sudoku; setiap soal punya tepat satu jawaban |
| `src/cross.rs` | Pembuat Crossmath; setiap soal punya tepat satu jawaban |
| `src/words.rs` | Daftar kata per tema dan pembuat papan Cari Kata |
| `src/maze.rs` | Pembuat labirin dan penghitung rute terpendek |
| `src/career.rs` | 500 level Petualangan dan lengkung kesulitannya |
| `src/versus.rs` | Ruang dan aturan Tanding |
| `src/puzzle.rs` | Wadah bersama semua permainan dan pemeriksa jawaban |
| `src/limit.rs` | Pembatas permintaan per pengunjung |
| `src/main.rs` | Server kecil |
| `deploy/` | Layanan systemd dan skrip pasang untuk server Linux |
| `web/` | Tampilan (HTML, CSS, JavaScript); ditanam ke dalam program saat dikompilasi |

Untuk menambah tema kata, tambahkan baris di `THEMES` pada `src/words.rs`, lalu jalankan `cargo test`.
Kemajuan bermain disimpan di browser masing-masing perangkat. Untuk melanjutkan di perangkat lain, buka Pengaturan lalu **Lanjut di perangkat lain**. Kemajuan ditulis di dalam tautannya sendiri, jadi tidak disimpan di server.
