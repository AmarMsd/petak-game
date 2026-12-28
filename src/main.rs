//! Server kecil: menyajikan tampilan, membuat teka-teki, dan mengelola ruang tanding.

use petak::{
    career,
    limit::Limiter,
    puzzle::{Game, Puzzle},
    rng::Rng,
    versus::{Lobby, Params},
};
use std::{
    env,
    io::{self, BufRead, BufReader, Read, Write},
    net::{IpAddr, Ipv4Addr, TcpListener, TcpStream, UdpSocket},
    process::{Command, ExitCode},
    sync::{
        atomic::{AtomicUsize, Ordering},
        Arc, Mutex, PoisonError,
    },
    thread,
    time::{Duration, Instant},
};

const DEFAULT_PORT: u16 = 7878;
const MAX_REQUEST: u64 = 16 * 1024;
const MAX_BODY: usize = 4 * 1024;
/// Batas sambungan bersamaan, supaya server tetap sehat bila dibuka ke internet.
const MAX_CONNECTIONS: usize = 256;

const HELP: &str = "\
Petak: Sudoku, Crossmath, Cari Kata, dan Cari Rute

Pemakaian: petak [pilihan]
  --lan          izinkan HP atau tablet di Wi-Fi yang sama ikut bermain
  --port ANGKA   pakai port tertentu (bawaan 7878)
  --no-open      jangan buka browser otomatis
  --help         tampilkan bantuan ini";

struct Options {
    lan: bool,
    open: bool,
    port: Option<u16>,
}

fn parse_args() -> Result<Option<Options>, String> {
    let mut options = Options {
        lan: false,
        open: true,
        port: None,
    };
    let mut args = env::args().skip(1);
    while let Some(arg) = args.next() {
        match arg.as_str() {
            "--lan" => options.lan = true,
            "--no-open" => options.open = false,
            "--port" => {
                let value = args.next().ok_or("--port membutuhkan angka")?;
                options.port = Some(
                    value
                        .parse()
                        .map_err(|_| format!("port tidak sah: {value}"))?,
                );
            }
            "--help" | "-h" => return Ok(None),
            other => return Err(format!("pilihan tidak dikenal: {other}")),
        }
    }
    Ok(Some(options))
}

/// Tanpa port khusus, coba beberapa port berikutnya bila yang pertama terpakai.
fn bind(options: &Options) -> io::Result<TcpListener> {
    let host = if options.lan {
        Ipv4Addr::UNSPECIFIED
    } else {
        Ipv4Addr::LOCALHOST
    };
    if let Some(port) = options.port {
        return TcpListener::bind((host, port));
    }
    (DEFAULT_PORT..DEFAULT_PORT + 10)
        .find_map(|port| TcpListener::bind((host, port)).ok())
        .map_or_else(|| TcpListener::bind((host, 0)), Ok)
}

/// Alamat komputer ini di jaringan lokal. `connect` pada UDP tidak mengirim apa pun.
fn lan_address() -> Option<String> {
    let socket = UdpSocket::bind("0.0.0.0:0").ok()?;
    socket.connect("10.255.255.255:1").ok()?;
    Some(socket.local_addr().ok()?.ip().to_string())
}

fn open_browser(url: &str) {
    let result = if cfg!(target_os = "macos") {
        Command::new("open").arg(url).spawn()
    } else if cfg!(target_os = "windows") {
        Command::new("cmd").args(["/C", "start", "", url]).spawn()
    } else {
        Command::new("xdg-open").arg(url).spawn()
    };
    if result.is_err() {
        println!("Browser gagal dibuka. Buka alamat di atas secara manual.");
    }
}

struct Response {
    status: &'static str,
    kind: &'static str,
    body: String,
}

impl Response {
    fn ok(kind: &'static str, body: impl Into<String>) -> Self {
        Response {
            status: "200 OK",
            kind,
            body: body.into(),
        }
    }

    fn error(status: &'static str, body: &str) -> Self {
        Response {
            status,
            kind: "text/plain; charset=utf-8",
            body: body.into(),
        }
    }
}

/// Hal yang dipakai bersama oleh semua sambungan.
struct App {
    lobby: Mutex<Lobby>,
    limiter: Mutex<Limiter>,
    connections: AtomicUsize,
    /// Alamat di jaringan lokal, hanya ada dengan `--lan`.
    lan_url: Option<String>,
}

fn page(app: &App, target: &str) -> Response {
    let (path, query) = target.split_once('?').unwrap_or((target, ""));
    let level = parse_params(query).get("level").copied().unwrap_or("0");
    let puzzle = match path {
        "/" => {
            return Response::ok(
                "text/html; charset=utf-8",
                include_str!("../web/index.html"),
            )
        }
        "/style.css" => {
            return Response::ok("text/css; charset=utf-8", include_str!("../web/style.css"))
        }
        "/app.js" => {
            return Response::ok(
                "text/javascript; charset=utf-8",
                include_str!("../web/app.js"),
            )
        }
        "/icon.svg" => return Response::ok("image/svg+xml", include_str!("../web/icon.svg")),
        "/api/info" => {
            let lan = app
                .lan_url
                .as_ref()
                .map_or("null".into(), |u| format!("\"{u}\""));
            return Response::ok("application/json", format!(r#"{{"lan":{lan}}}"#));
        }
        "/api/petualangan" => level.parse().ok().and_then(career::generate),
        _ => match path.strip_prefix("/api/").and_then(Game::parse) {
            Some(game) => Puzzle::free_play(game, level, &mut Rng::from_entropy()),
            None => return Response::error("404 Not Found", "Halaman tidak ditemukan"),
        },
    };
    match puzzle {
        Some(p) => Response::ok("application/json", p.to_json()),
        None => Response::error("400 Bad Request", "Tingkat tidak dikenal"),
    }
}

fn parse_params(text: &str) -> Params<'_> {
    text.split('&')
        .filter_map(|pair| pair.split_once('='))
        .collect()
}

/// Membuat soal jauh lebih berat daripada mengirim berkas atau kabar tanding.
fn allowed(app: &App, visitor: Option<IpAddr>, target: &str) -> bool {
    let Some(who) = visitor else { return true };
    let light = !target.starts_with("/api/")
        || target.starts_with("/api/vs/")
        || target.starts_with("/api/info");
    let mut limiter = app.limiter.lock().unwrap_or_else(PoisonError::into_inner);
    limiter.allow(who, if light { 1.0 } else { 10.0 }, Instant::now())
}

fn versus(app: &App, action: &str, body: &str) -> Response {
    // Bila satu permintaan gagal di tengah jalan, ruang lain tetap harus bisa dipakai.
    let mut lobby = app.lobby.lock().unwrap_or_else(PoisonError::into_inner);
    match lobby.handle(action, &parse_params(body), Instant::now()) {
        Ok(json) => Response::ok("application/json", json),
        Err((code, message)) => {
            let status = match code {
                403 => "403 Forbidden",
                404 => "404 Not Found",
                409 => "409 Conflict",
                _ => "503 Service Unavailable",
            };
            Response::error(status, message)
        }
    }
}

fn handle(app: &App, mut stream: TcpStream) -> io::Result<()> {
    stream.set_read_timeout(Some(Duration::from_secs(5)))?;
    stream.set_write_timeout(Some(Duration::from_secs(10)))?;
    let mut reader = BufReader::new(stream.try_clone()?.take(MAX_REQUEST));
    let mut request = String::new();
    reader.read_line(&mut request)?;
    if request.is_empty() {
        return Ok(()); // Browser kadang membuka sambungan cadangan tanpa mengirim apa pun.
    }
    // Header Cloudflare hanya dipercaya bila datang dari komputer ini, yaitu dari cloudflared.
    // Permintaan lokal tanpa header itu adalah pemiliknya sendiri, jadi tidak dibatasi.
    let peer = stream.peer_addr()?.ip();
    let mut visitor = Some(peer).filter(|ip| !ip.is_loopback());
    let mut length = 0;
    let mut header = String::new();
    while reader.read_line(&mut header)? > 2 {
        if let Some((name, value)) = header.split_once(':') {
            if name.eq_ignore_ascii_case("content-length") {
                length = value.trim().parse().unwrap_or(usize::MAX);
            } else if peer.is_loopback() && name.eq_ignore_ascii_case("cf-connecting-ip") {
                visitor = value.trim().parse().ok();
            }
        }
        header.clear();
    }

    let mut parts = request.split_whitespace();
    let response = match (parts.next(), parts.next()) {
        (_, Some(target)) if !allowed(app, visitor, target) => Response::error(
            "429 Too Many Requests",
            "Terlalu banyak permintaan. Tunggu sebentar",
        ),
        (Some("GET"), Some(target)) => page(app, target),
        (Some("POST"), Some(_)) if length > MAX_BODY => {
            Response::error("413 Content Too Large", "Permintaan terlalu besar")
        }
        (Some("POST"), Some(target)) => match target.strip_prefix("/api/vs/") {
            Some(action) => {
                let mut body = vec![0; length];
                reader.read_exact(&mut body)?;
                versus(app, action, &String::from_utf8_lossy(&body))
            }
            None => Response::error("404 Not Found", "Halaman tidak ditemukan"),
        },
        _ => Response::error("405 Method Not Allowed", "Hanya GET dan POST yang didukung"),
    };
    let head = format!(
        "HTTP/1.1 {}\r\nContent-Type: {}\r\nContent-Length: {}\r\nCache-Control: no-store\r\n\
         X-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n",
        response.status,
        response.kind,
        response.body.len()
    );
    stream.write_all(head.as_bytes())?;
    stream.write_all(response.body.as_bytes())
}

fn main() -> ExitCode {
    let options = match parse_args() {
        Ok(Some(options)) => options,
        Ok(None) => {
            println!("{HELP}");
            return ExitCode::SUCCESS;
        }
        Err(message) => {
            eprintln!("{message}\n\n{HELP}");
            return ExitCode::FAILURE;
        }
    };
    let bound = bind(&options).and_then(|l| l.local_addr().map(|a| (l, a.port())));
    let (listener, port) = match bound {
        Ok(found) => found,
        Err(error) => {
            eprintln!("Server tidak bisa dimulai: {error}");
            return ExitCode::FAILURE;
        }
    };

    let url = format!("http://localhost:{port}");
    println!("Petak berjalan di {url}");
    let lan_url = lan_address()
        .filter(|_| options.lan)
        .map(|ip| format!("http://{ip}:{port}"));
    match &lan_url {
        Some(lan) => println!("Dari HP di Wi-Fi yang sama: {lan}"),
        None if options.lan => println!("Alamat jaringan tidak ditemukan. Pastikan Wi-Fi menyala."),
        None => {}
    }
    println!("Tekan Ctrl+C untuk berhenti.");
    if options.open {
        open_browser(&url);
    }

    let app = Arc::new(App {
        lobby: Mutex::default(),
        limiter: Mutex::default(),
        connections: AtomicUsize::new(0),
        lan_url,
    });
    for stream in listener.incoming().flatten() {
        if app.connections.fetch_add(1, Ordering::Relaxed) >= MAX_CONNECTIONS {
            app.connections.fetch_sub(1, Ordering::Relaxed);
            continue;
        }
        let app = Arc::clone(&app);
        thread::spawn(move || {
            // Sambungan yang putus di tengah jalan wajar terjadi dan tidak perlu dilaporkan.
            let _ = handle(&app, stream);
            app.connections.fetch_sub(1, Ordering::Relaxed);
        });
    }
    ExitCode::SUCCESS
}
