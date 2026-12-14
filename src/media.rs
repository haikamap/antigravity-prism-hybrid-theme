//! Pure-Rust Local HTTP Media Server for Antigravity Custom Theme (Tawa Edition).
//! Serves `/assets/*` and `/user_media/*` with 64 KiB streaming + HTTP `Range` (206),
//! plus `/user_media_list`, `/upload` (64 KiB streaming MD5 dedup), and `/delete_media`.

use crate::builder::{build_payload, BuildOptions};
use crate::config::{read_config, save_config_merge};
use crate::md5::{md5_file_streaming, Md5};
use crate::paths::AppPaths;
use crate::sys::trim_working_set;
use crate::Result;
use serde_json::{json, Map, Value};
use std::collections::{HashMap, HashSet};
use std::fs::{self, File};
use std::io::{BufReader, Read, Seek, SeekFrom, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
#[cfg(windows)]
use std::os::windows::process::CommandExt;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::thread::{self, JoinHandle};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const MAX_UPLOAD_BYTES: u64 = 100 * 1024 * 1024;
const MAX_JSON_BODY: usize = 64 * 1024;
const STREAM_CHUNK: usize = 64 * 1024;
const DEFAULT_REPO_URL: &str = "https://github.com/haikamap/antigravity-prism-hybrid-theme.git";

pub type Md5Cache = Arc<Mutex<HashMap<String, (u64, u64, String)>>>;

pub struct MediaServer {
    port: u16,
    shutdown: Arc<AtomicBool>,
    handle: Option<JoinHandle<()>>,
}

impl MediaServer {
    pub fn start(paths: Arc<AppPaths>, md5_cache: Md5Cache, preferred_port: u16) -> Result<Self> {
        let listener = if preferred_port != 0 {
            TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], preferred_port)))
                .or_else(|_| TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], 0))))?
        } else {
            TcpListener::bind(SocketAddr::from(([127, 0, 0, 1], 0)))?
        };
        let port = listener.local_addr()?.port();

        let shutdown = Arc::new(AtomicBool::new(false));
        let flag = Arc::clone(&shutdown);
        let handle = thread::Builder::new()
            .name("agy-media-http".into())
            .stack_size(256 * 1024)
            .spawn(move || {
                loop {
                    match listener.accept() {
                        Ok((stream, _)) => {
                            if flag.load(Ordering::Relaxed) {
                                break;
                            }
                            let p = Arc::clone(&paths);
                            let c = Arc::clone(&md5_cache);
                            let _ = thread::Builder::new()
                                .name("agy-media-req".into())
                                .stack_size(256 * 1024)
                                .spawn(move || {
                                    let _ = handle_connection(stream, &p, &c);
                                });
                        }
                        Err(_) => {
                            if flag.load(Ordering::Relaxed) {
                                break;
                            }
                            thread::sleep(Duration::from_millis(50));
                        }
                    }
                }
            })?;

        Ok(Self {
            port,
            shutdown,
            handle: Some(handle),
        })
    }

    pub fn port(&self) -> u16 {
        self.port
    }

    pub fn stop(&mut self) {
        self.shutdown.store(true, Ordering::SeqCst);
        let _ = TcpStream::connect_timeout(
            &SocketAddr::from(([127, 0, 0, 1], self.port)),
            Duration::from_millis(200),
        );
        if let Some(h) = self.handle.take() {
            let _ = h.join();
        }
    }
}

impl Drop for MediaServer {
    fn drop(&mut self) {
        self.stop();
    }
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn modified_ms(meta: &fs::Metadata) -> u64 {
    meta.modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn get_media_kind(file_name: &str) -> Option<&'static str> {
    let ext = Path::new(file_name)
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())?;
    match ext.as_str() {
        "webp" | "png" | "jpg" | "jpeg" | "gif" | "svg" | "bmp" => Some("image"),
        "mp4" | "webm" | "mov" | "m4v" => Some("video"),
        "mp3" | "ogg" | "wav" | "m4a" | "aac" | "flac" => Some("audio"),
        _ => None,
    }
}

fn mime_for_path(path: &Path) -> &'static str {
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_ascii_lowercase())
        .unwrap_or_default();
    match ext.as_str() {
        "mp4" | "m4v" => "video/mp4",
        "webm" => "video/webm",
        "mov" => "video/quicktime",
        "mp3" => "audio/mpeg",
        "ogg" => "audio/ogg",
        "wav" => "audio/wav",
        "m4a" => "audio/mp4",
        "aac" => "audio/aac",
        "flac" => "audio/flac",
        "webp" => "image/webp",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "svg" => "image/svg+xml",
        "bmp" => "image/bmp",
        "woff2" => "font/woff2",
        "js" => "application/javascript; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn strip_media_timestamp(file_name: &str) -> String {
    if let Some((prefix, rest)) = file_name.split_once('_') {
        if prefix.len() >= 10 && prefix.bytes().all(|b| b.is_ascii_digit()) && !rest.is_empty() {
            return rest.to_string();
        }
    }
    file_name.to_string()
}

fn percent_decode(input: &str, plus_as_space: bool) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0usize;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let (Some(h), Some(l)) = (
                (bytes[i + 1] as char).to_digit(16),
                (bytes[i + 2] as char).to_digit(16),
            ) {
                out.push(((h << 4) | l) as u8);
                i += 3;
                continue;
            }
        }
        if plus_as_space && bytes[i] == b'+' {
            out.push(b' ');
        } else {
            out.push(bytes[i]);
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn percent_encode_component(s: &str) -> String {
    const HEX: &[u8; 16] = b"0123456789ABCDEF";
    let mut out = String::with_capacity(s.len());
    for &b in s.as_bytes() {
        let safe = b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~' | b'!' | b'\'' | b'(' | b')' | b'*');
        if safe {
            out.push(b as char);
        } else {
            out.push('%');
            out.push(HEX[(b >> 4) as usize] as char);
            out.push(HEX[(b & 0x0f) as usize] as char);
        }
    }
    out
}

fn normalize_user_media_file_name(url_or_name: &str) -> String {
    let mut s = url_or_name.trim().to_string();
    if s.is_empty() {
        return String::new();
    }
    let lower = s.to_ascii_lowercase();
    if let Some(idx) = lower.find("user_media/") {
        let after = &s[idx + "user_media/".len()..];
        let end = after.find(&['?', '#'][..]).unwrap_or(after.len());
        s = after[..end].to_string();
    }
    s = percent_decode(&s, false);
    let p = Path::new(&s);
    let Some(base) = p.file_name().and_then(|n| n.to_str()) else {
        return String::new();
    };
    if base.is_empty() || base == "." || base == ".." || base.contains('/') || base.contains('\\') {
        return String::new();
    }
    base.to_string()
}

fn cached_file_md5(path: &Path, size: u64, mtime: u64, cache: &Md5Cache) -> Result<String> {
    let key = path.to_string_lossy().into_owned();
    {
        let guard = cache.lock().unwrap();
        if let Some((sz, mt, hash)) = guard.get(&key) {
            if *sz == size && *mt == mtime {
                return Ok(hash.clone());
            }
        }
    }
    let hash = md5_file_streaming(path)?;
    {
        let mut guard = cache.lock().unwrap();
        if guard.len() > 500 {
            guard.clear();
        }
        guard.insert(key, (size, mtime, hash.clone()));
    }
    Ok(hash)
}

#[derive(Clone)]
struct ScannedItem {
    url: String,
    file_name: String,
    name: String,
    kind: &'static str,
    size: u64,
    added_at: u64,
}

pub fn scan_user_media(paths: &AppPaths, md5_cache: &Md5Cache) -> Value {
    let mut images = Vec::new();
    let mut videos = Vec::new();
    let mut audios = Vec::new();

    if !paths.user_media_dir.is_dir() {
        return json!({ "images": images, "videos": videos, "audios": audios });
    }

    let cfg = read_config(&paths.config_json);
    let cfg_str = |k: &str| cfg.get(k).and_then(Value::as_str).unwrap_or("");
    let active_wp = normalize_user_media_file_name(cfg_str("customWp"));
    let active_vid = normalize_user_media_file_name(cfg_str("customVideo"));
    let active_voice = normalize_user_media_file_name(cfg_str("customVoice"));

    let Ok(entries) = fs::read_dir(&paths.user_media_dir) else {
        return json!({ "images": images, "videos": videos, "audios": audios });
    };

    let mut by_hash: HashMap<String, (ScannedItem, bool)> = HashMap::new();
    for entry in entries.flatten() {
        let Ok(ft) = entry.file_type() else { continue };
        if !ft.is_file() {
            continue;
        }
        let file_name = entry.file_name().to_string_lossy().into_owned();
        let Some(kind) = get_media_kind(&file_name) else {
            continue;
        };
        let full_path = entry.path();
        let Ok(meta) = fs::metadata(&full_path) else {
            continue;
        };
        let size = meta.len();
        let mtime = modified_ms(&meta);
        let Ok(md5) = cached_file_md5(&full_path, size, mtime, md5_cache) else {
            continue;
        };
        let item = ScannedItem {
            url: format!("user_media/{}", percent_encode_component(&file_name)),
            name: strip_media_timestamp(&file_name),
            file_name: file_name.clone(),
            kind,
            size,
            added_at: mtime,
        };
        let is_active =
            file_name == active_wp || file_name == active_vid || file_name == active_voice;
        match by_hash.get_mut(&md5) {
            None => {
                by_hash.insert(md5, (item, is_active));
            }
            Some((existing, existing_active)) => {
                if (is_active && !*existing_active)
                    || (!*existing_active && item.added_at > existing.added_at)
                {
                    *existing = item;
                    *existing_active = is_active;
                }
            }
        }
    }

    for (_, (item, _)) in by_hash {
        let val = json!({
            "url": item.url,
            "fileName": item.file_name,
            "name": item.name,
            "kind": item.kind,
            "size": item.size,
            "addedAt": item.added_at,
        });
        match item.kind {
            "image" => images.push((item.added_at, val)),
            "video" => videos.push((item.added_at, val)),
            _ => audios.push((item.added_at, val)),
        }
    }

    images.sort_by(|a, b| b.0.cmp(&a.0));
    videos.sort_by(|a, b| b.0.cmp(&a.0));
    audios.sort_by(|a, b| b.0.cmp(&a.0));

    json!({
        "images": images.into_iter().map(|(_, v)| v).collect::<Vec<_>>(),
        "videos": videos.into_iter().map(|(_, v)| v).collect::<Vec<_>>(),
        "audios": audios.into_iter().map(|(_, v)| v).collect::<Vec<_>>(),
    })
}

fn cors_headers() -> &'static str {
    "Access-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type, Range\r\nConnection: close\r\n"
}

fn send_json(stream: &mut TcpStream, status: &str, value: &Value) -> Result<()> {
    let body = serde_json::to_vec(value)?;
    let hdr = format!(
        "HTTP/1.1 {status}\r\n{}Content-Type: application/json\r\nContent-Length: {}\r\n\r\n",
        cors_headers(),
        body.len()
    );
    stream.write_all(hdr.as_bytes())?;
    stream.write_all(&body)?;
    Ok(())
}

fn send_text(stream: &mut TcpStream, status: &str, body: &str) -> Result<()> {
    let hdr = format!(
        "HTTP/1.1 {status}\r\n{}Content-Type: text/plain; charset=utf-8\r\nContent-Length: {}\r\n\r\n",
        cors_headers(),
        body.len()
    );
    stream.write_all(hdr.as_bytes())?;
    if !body.is_empty() {
        stream.write_all(body.as_bytes())?;
    }
    Ok(())
}

fn parse_query_param(query: &str, target_key: &str) -> Option<String> {
    for pair in query.split('&') {
        if pair.is_empty() {
            continue;
        }
        let (k, v) = pair.split_once('=').unwrap_or((pair, ""));
        if percent_decode(k, true) == target_key {
            return Some(percent_decode(v, true));
        }
    }
    None
}

fn resolve_safe_subpath(base_dir: &Path, rel: &str) -> Option<PathBuf> {
    let decoded = percent_decode(rel, false);
    if decoded.is_empty() || decoded.contains('\0') {
        return None;
    }
    let rel_path = Path::new(&decoded);
    for comp in rel_path.components() {
        match comp {
            Component::Normal(_) => {}
            _ => return None,
        }
    }
    let base_canon = fs::canonicalize(base_dir).ok()?;
    let target_canon = fs::canonicalize(base_dir.join(rel_path)).ok()?;
    if target_canon.starts_with(&base_canon) && target_canon.is_file() {
        Some(target_canon)
    } else {
        None
    }
}

fn sanitize_upload_base(raw_name: &str) -> String {
    let decoded = raw_name.replace('\\', "/");
    let tail = decoded.rsplit('/').next().unwrap_or("media.bin");
    let cleaned: String = tail
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-') {
                c
            } else {
                '_'
            }
        })
        .collect();
    let trimmed = cleaned.trim_start_matches('.');
    if trimmed.is_empty() {
        "media.bin".to_string()
    } else {
        trimmed.to_string()
    }
}

struct BodyReader<'a> {
    stream: &'a mut TcpStream,
    leftover: Vec<u8>,
    pos: usize,
}

impl<'a> BodyReader<'a> {
    fn read_exact_or_eof(&mut self, buf: &mut [u8]) -> std::io::Result<usize> {
        let mut total = 0usize;
        if self.pos < self.leftover.len() {
            let avail = self.leftover.len() - self.pos;
            let take = avail.min(buf.len());
            buf[..take].copy_from_slice(&self.leftover[self.pos..self.pos + take]);
            self.pos += take;
            total += take;
            if self.pos == self.leftover.len() {
                self.leftover.clear();
                self.pos = 0;
            }
        }
        while total < buf.len() {
            let n = self.stream.read(&mut buf[total..])?;
            if n == 0 {
                break;
            }
            total += n;
        }
        Ok(total)
    }

    fn read_line(&mut self) -> Result<String> {
        let mut line = Vec::with_capacity(64);
        let mut one = [0u8; 1];
        loop {
            let n = self.read_exact_or_eof(&mut one)?;
            if n == 0 {
                return Err("Unexpected EOF reading chunk header".into());
            }
            line.push(one[0]);
            if line.ends_with(b"\r\n") {
                line.truncate(line.len() - 2);
                return Ok(String::from_utf8_lossy(&line).into_owned());
            }
            if line.len() > 4096 {
                return Err("Chunk line too long".into());
            }
        }
    }
}

fn read_small_body(
    reader: &mut BodyReader<'_>,
    content_length: Option<u64>,
    is_chunked: bool,
    max_bytes: usize,
) -> std::result::Result<Vec<u8>, &'static str> {
    let mut out = Vec::new();
    if is_chunked {
        loop {
            let Ok(sz_line) = reader.read_line() else {
                return Err("Bad chunk");
            };
            let hex = sz_line.split(';').next().unwrap_or("").trim();
            let Ok(chunk_len) = usize::from_str_radix(hex, 16) else {
                return Err("Bad chunk length");
            };
            if chunk_len == 0 {
                let _ = reader.read_line();
                break;
            }
            if out.len().saturating_add(chunk_len) > max_bytes {
                return Err("Payload too large");
            }
            let cur = out.len();
            out.resize(cur + chunk_len, 0);
            if reader.read_exact_or_eof(&mut out[cur..]).unwrap_or(0) < chunk_len {
                return Err("Truncated chunk");
            }
            let mut crlf = [0u8; 2];
            let _ = reader.read_exact_or_eof(&mut crlf);
        }
        return Ok(out);
    }

    let len = content_length.unwrap_or(0);
    if len > max_bytes as u64 {
        return Err("Payload too large");
    }
    let want = len as usize;
    out.resize(want, 0);
    if want > 0 && reader.read_exact_or_eof(&mut out).unwrap_or(0) < want {
        return Err("Truncated body");
    }
    Ok(out)
}

fn handle_upload(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
) -> Result<()> {
    if !is_chunked {
        if let Some(len) = content_length {
            if len > MAX_UPLOAD_BYTES {
                return send_json(
                    stream,
                    "413 Payload Too Large",
                    &json!({ "error": "File too large (max 100MB)" }),
                );
            }
        }
    }

    fs::create_dir_all(&paths.user_media_dir)?;
    let raw_name = parse_query_param(query, "name").unwrap_or_else(|| "custom_media.bin".into());
    let safe_base = sanitize_upload_base(&raw_name);
    let ts = now_ms();
    let final_name = format!("{ts}_{safe_base}");
    let tmp_path = paths
        .user_media_dir
        .join(format!(".upload_{ts}_{}.tmp", std::process::id()));

    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let mut tmp_file = File::create(&tmp_path)?;
    let mut hasher = Md5::new();
    let mut total_written: u64 = 0;
    let mut buf = vec![0u8; STREAM_CHUNK];

    let stream_res: std::result::Result<(), &'static str> = (|| {
        if is_chunked {
            loop {
                let sz_line = reader.read_line().map_err(|_| "Invalid chunk header")?;
                let hex = sz_line.split(';').next().unwrap_or("").trim();
                let chunk_len = usize::from_str_radix(hex, 16).map_err(|_| "Invalid chunk size")?;
                if chunk_len == 0 {
                    let _ = reader.read_line();
                    break;
                }
                if total_written.saturating_add(chunk_len as u64) > MAX_UPLOAD_BYTES {
                    return Err("File too large (max 100MB)");
                }
                let mut rem = chunk_len;
                while rem > 0 {
                    let want = rem.min(buf.len());
                    let got = reader
                        .read_exact_or_eof(&mut buf[..want])
                        .map_err(|_| "Stream read error")?;
                    if got == 0 {
                        return Err("Unexpected EOF during chunk");
                    }
                    tmp_file
                        .write_all(&buf[..got])
                        .map_err(|_| "Disk write error")?;
                    hasher.update(&buf[..got]);
                    total_written += got as u64;
                    rem -= got;
                }
                let mut crlf = [0u8; 2];
                let _ = reader.read_exact_or_eof(&mut crlf);
            }
        } else {
            let mut rem = content_length.unwrap_or(0);
            while rem > 0 {
                let want = (rem as usize).min(buf.len());
                let got = reader
                    .read_exact_or_eof(&mut buf[..want])
                    .map_err(|_| "Stream read error")?;
                if got == 0 {
                    return Err("Unexpected EOF during upload");
                }
                tmp_file
                    .write_all(&buf[..got])
                    .map_err(|_| "Disk write error")?;
                hasher.update(&buf[..got]);
                total_written += got as u64;
                rem -= got as u64;
                if total_written > MAX_UPLOAD_BYTES {
                    return Err("File too large (max 100MB)");
                }
            }
        }
        Ok(())
    })();

    drop(tmp_file);
    if let Err(err_msg) = stream_res {
        let _ = fs::remove_file(&tmp_path);
        let status = if err_msg.contains("large") {
            "413 Payload Too Large"
        } else {
            "400 Bad Request"
        };
        return send_json(stream, status, &json!({ "error": err_msg }));
    }

    let upload_md5 = hasher.finalize_hex();

    if let Ok(entries) = fs::read_dir(&paths.user_media_dir) {
        for entry in entries.flatten() {
            let Ok(ft) = entry.file_type() else { continue };
            if !ft.is_file() {
                continue;
            }
            let existing_name = entry.file_name().to_string_lossy().into_owned();
            if existing_name.starts_with(".upload_") {
                continue;
            }
            let existing_path = entry.path();
            let Ok(meta) = fs::metadata(&existing_path) else {
                continue;
            };
            if meta.len() == total_written {
                let mtime = modified_ms(&meta);
                if let Ok(existing_md5) = cached_file_md5(&existing_path, meta.len(), mtime, md5_cache) {
                    if existing_md5 == upload_md5 {
                        let _ = fs::remove_file(&tmp_path);
                        let resp = json!({
                            "ok": true,
                            "duplicate": true,
                            "url": format!("user_media/{}", percent_encode_component(&existing_name)),
                            "fileName": existing_name,
                            "name": strip_media_timestamp(&existing_name),
                            "kind": get_media_kind(&existing_name).unwrap_or("image"),
                        });
                        trim_working_set();
                        return send_json(stream, "200 OK", &resp);
                    }
                }
            }
        }
    }

    let dest_path = paths.user_media_dir.join(&final_name);
    fs::rename(&tmp_path, &dest_path)?;
    if let Ok(meta) = fs::metadata(&dest_path) {
        let mtime = modified_ms(&meta);
        let mut guard = md5_cache.lock().unwrap();
        guard.insert(dest_path.to_string_lossy().into_owned(), (meta.len(), mtime, upload_md5));
    }
    trim_working_set();

    let resp = json!({
        "ok": true,
        "duplicate": false,
        "url": format!("user_media/{}", percent_encode_component(&final_name)),
        "fileName": final_name,
        "name": strip_media_timestamp(&final_name),
        "kind": get_media_kind(&final_name).unwrap_or("image"),
    });
    send_json(stream, "200 OK", &resp)
}

fn handle_delete_media(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    query: &str,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
    md5_cache: &Md5Cache,
) -> Result<()> {
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg })),
    };

    let mut target_input = parse_query_param(query, "name").unwrap_or_default();
    if target_input.is_empty() && !body_bytes.is_empty() {
        if let Ok(Value::Object(map)) = serde_json::from_slice::<Value>(&body_bytes) {
            target_input = map
                .get("url")
                .or_else(|| map.get("fileName"))
                .or_else(|| map.get("name"))
                .and_then(Value::as_str)
                .unwrap_or("")
                .to_string();
        }
    }

    let file_name = normalize_user_media_file_name(&target_input);
    if file_name.is_empty() {
        return send_json(
            stream,
            "400 Bad Request",
            &json!({ "error": "Invalid media target" }),
        );
    }

    let mut deleted_files = Vec::new();
    if paths.user_media_dir.is_dir() {
        if let Some(resolved) = resolve_safe_subpath(&paths.user_media_dir, &file_name) {
            if let Ok(target_meta) = fs::metadata(&resolved) {
                let target_size = target_meta.len();
                let target_md5 = cached_file_md5(&resolved, target_size, modified_ms(&target_meta), md5_cache).ok();
                if let Ok(entries) = fs::read_dir(&paths.user_media_dir) {
                    for entry in entries.flatten() {
                        let Ok(ft) = entry.file_type() else { continue };
                        if !ft.is_file() {
                            continue;
                        }
                        let candidate = entry.path();
                        let Ok(c_meta) = fs::metadata(&candidate) else { continue };
                        let same_file = fs::canonicalize(&candidate).ok().as_ref() == Some(&resolved);
                        let same_md5 = target_md5.as_ref().is_some_and(|t_md5| {
                            c_meta.len() == target_size
                                && cached_file_md5(&candidate, c_meta.len(), modified_ms(&c_meta), md5_cache)
                                    .ok()
                                    .as_ref()
                                    == Some(t_md5)
                        });
                        if same_file || same_md5 {
                            if fs::remove_file(&candidate).is_ok() {
                                deleted_files.push(entry.file_name().to_string_lossy().into_owned());
                            }
                        }
                    }
                }
            }
        }
    }

    let mut deleted_set: HashSet<String> = deleted_files.iter().cloned().collect();
    deleted_set.insert(file_name);

    let cfg = read_config(&paths.config_json);
    let mut patch = Map::new();
    if let Some(v) = cfg.get("customWp").and_then(Value::as_str) {
        if deleted_set.contains(&normalize_user_media_file_name(v)) {
            patch.insert("customWp".into(), Value::String(String::new()));
        }
    }
    if let Some(v) = cfg.get("customVideo").and_then(Value::as_str) {
        if deleted_set.contains(&normalize_user_media_file_name(v)) {
            patch.insert("customVideo".into(), Value::String(String::new()));
        }
    }
    for arr_key in ["savedImages", "savedVideos", "taskVoices"] {
        if let Some(Value::Array(arr)) = cfg.get(arr_key) {
            let filtered: Vec<Value> = arr
                .iter()
                .filter(|it| {
                    let u = it.get("url").and_then(Value::as_str).unwrap_or("");
                    !deleted_set.contains(&normalize_user_media_file_name(u))
                })
                .cloned()
                .collect();
            patch.insert(arr_key.into(), Value::Array(filtered));
        }
    }
    if !patch.is_empty() {
        let _ = save_config_merge(&paths.config_json, &patch);
    }

    let media = scan_user_media(paths, md5_cache);
    send_json(
        stream,
        "200 OK",
        &json!({ "ok": true, "deleted": deleted_files, "media": media }),
    )
}

fn serve_file(
    stream: &mut TcpStream,
    file_path: &Path,
    range_hdr: Option<&str>,
    head_only: bool,
) -> Result<()> {
    let mut file = File::open(file_path)?;
    let size = file.metadata()?.len();
    let mime = mime_for_path(file_path);

    if let Some(range_val) = range_hdr {
        if let Some(spec) = range_val.trim().strip_prefix("bytes=") {
            let mut parts = spec.splitn(2, '-');
            let start_str = parts.next().unwrap_or("").trim();
            let end_str = parts.next().unwrap_or("").trim();
            let parsed = if start_str.is_empty() {
                // Suffix range: bytes=-N
                end_str.parse::<u64>().ok().and_then(|suffix| {
                    if suffix == 0 || size == 0 {
                        None
                    } else {
                        let s = size.saturating_sub(suffix);
                        Some((s, size - 1))
                    }
                })
            } else {
                start_str.parse::<u64>().ok().and_then(|s| {
                    if s >= size {
                        None
                    } else if end_str.is_empty() {
                        Some((s, size - 1))
                    } else {
                        end_str
                            .parse::<u64>()
                            .ok()
                            .filter(|&e| e >= s && e < size)
                            .map(|e| (s, e))
                    }
                })
            };

            let Some((start, end)) = parsed else {
                let hdr = format!(
                    "HTTP/1.1 416 Range Not Satisfiable\r\n{}Content-Range: bytes */{size}\r\nContent-Length: 0\r\n\r\n",
                    cors_headers()
                );
                stream.write_all(hdr.as_bytes())?;
                return Ok(());
            };

            let len = end - start + 1;
            let hdr = format!(
                "HTTP/1.1 206 Partial Content\r\n{}Content-Range: bytes {start}-{end}/{size}\r\nAccept-Ranges: bytes\r\nCache-Control: public, max-age=86400\r\nContent-Length: {len}\r\nContent-Type: {mime}\r\n\r\n",
                cors_headers()
            );
            stream.write_all(hdr.as_bytes())?;
            if !head_only {
                file.seek(SeekFrom::Start(start))?;
                stream_copy_exact(&mut file, stream, len)?;
            }
            return Ok(());
        }
    }

    let hdr = format!(
        "HTTP/1.1 200 OK\r\n{}Accept-Ranges: bytes\r\nCache-Control: public, max-age=86400\r\nContent-Length: {size}\r\nContent-Type: {mime}\r\n\r\n",
        cors_headers()
    );
    stream.write_all(hdr.as_bytes())?;
    if !head_only {
        stream_copy_exact(&mut file, stream, size)?;
    }
    Ok(())
}

fn stream_copy_exact(file: &mut File, stream: &mut TcpStream, mut remaining: u64) -> Result<()> {
    let mut reader = BufReader::with_capacity(STREAM_CHUNK, file);
    let mut buf = vec![0u8; STREAM_CHUNK];
    while remaining > 0 {
        let want = (remaining as usize).min(buf.len());
        let n = reader.read(&mut buf[..want])?;
        if n == 0 {
            break;
        }
        stream.write_all(&buf[..n])?;
        remaining -= n as u64;
    }
    Ok(())
}

fn handle_connection(mut stream: TcpStream, paths: &AppPaths, md5_cache: &Md5Cache) -> Result<()> {
    stream.set_read_timeout(Some(Duration::from_secs(15)))?;
    stream.set_write_timeout(Some(Duration::from_secs(30)))?;
    let _ = stream.set_nodelay(true);

    let mut raw = Vec::with_capacity(2048);
    let mut tmp = [0u8; 2048];
    let header_end = loop {
        let n = stream.read(&mut tmp)?;
        if n == 0 {
            return Ok(());
        }
        raw.extend_from_slice(&tmp[..n]);
        if let Some(pos) = raw.windows(4).position(|w| w == b"\r\n\r\n") {
            break pos;
        }
        if raw.len() > 32 * 1024 {
            return send_text(&mut stream, "431 Request Header Fields Too Large", "Headers too large");
        }
    };

    let header_str = String::from_utf8_lossy(&raw[..header_end]).into_owned();
    let leftover = raw[header_end + 4..].to_vec();

    let mut lines = header_str.lines();
    let req_line = lines.next().unwrap_or("");
    let mut req_parts = req_line.split_whitespace();
    let method = req_parts.next().unwrap_or("");
    let target = req_parts.next().unwrap_or("/");

    let mut content_length: Option<u64> = None;
    let mut is_chunked = false;
    let mut range_hdr: Option<String> = None;

    for line in lines {
        if let Some((k, v)) = line.split_once(':') {
            let key = k.trim();
            let val = v.trim();
            if key.eq_ignore_ascii_case("content-length") {
                content_length = val.parse::<u64>().ok();
            } else if key.eq_ignore_ascii_case("transfer-encoding")
                && val.to_ascii_lowercase().contains("chunked")
            {
                is_chunked = true;
            } else if key.eq_ignore_ascii_case("range") {
                range_hdr = Some(val.to_string());
            }
        }
    }

    if method == "OPTIONS" {
        let hdr = format!("HTTP/1.1 204 No Content\r\n{}Content-Length: 0\r\n\r\n", cors_headers());
        stream.write_all(hdr.as_bytes())?;
        return Ok(());
    }

    let (raw_path, query) = target.split_once('?').unwrap_or((target, ""));
    let pathname = percent_decode(raw_path, false);

    if method == "GET" && pathname == "/user_media_list" {
        let mut val = scan_user_media(paths, md5_cache);
        if let Some(obj) = val.as_object_mut() {
            obj.insert("ok".into(), Value::Bool(true));
        }
        return send_json(&mut stream, "200 OK", &val);
    }

    if method == "POST" && pathname == "/upload" {
        return handle_upload(
            &mut stream,
            leftover,
            query,
            content_length,
            is_chunked,
            paths,
            md5_cache,
        );
    }

    if method == "POST" && pathname == "/delete_media" {
        return handle_delete_media(
            &mut stream,
            leftover,
            query,
            content_length,
            is_chunked,
            paths,
            md5_cache,
        );
    }

    if method == "GET" && pathname == "/steam_wallpapers" {
        let val = match detect_steam_workshop_root(paths) {
            Some(dir) => scan_steam_workshop_dir(&dir),
            None => json!({
                "ok": true,
                "found": false,
                "workshopDir": "",
                "videos": [],
                "sceneCount": 0
            }),
        };
        return send_json(&mut stream, "200 OK", &val);
    }

    if method == "GET" && pathname == "/update_check" {
        return handle_update_check(&mut stream, paths);
    }

    if method == "POST" && pathname == "/update_apply" {
        return handle_update_apply(&mut stream, paths);
    }

    if method == "POST" && pathname == "/open_install_dir" {
        return handle_open_install_dir(&mut stream, paths);
    }

    if method == "POST" && pathname == "/update_rebuild" {
        return handle_update_rebuild(&mut stream, paths);
    }

    if method == "GET" && pathname == "/prism_status" {
        let mut val = crate::prism::prism_status_json(paths);
        if let Some(obj) = val.as_object_mut() {
            obj.insert("ok".into(), Value::Bool(true));
        }
        return send_json(&mut stream, "200 OK", &val);
    }

    if method == "POST" && pathname == "/prism_config" {
        return handle_prism_config(&mut stream, leftover, content_length, is_chunked, paths);
    }

    if method == "POST" && pathname == "/prism_control" {
        return handle_prism_control(&mut stream, leftover, content_length, is_chunked, paths);
    }

    if method == "GET" || method == "HEAD" {
        let head_only = method == "HEAD";
        let resolved = if let Some(rel) = pathname.strip_prefix("/assets/") {
            resolve_safe_subpath(&paths.themes_assets_dir, rel)
        } else if let Some(rel) = pathname.strip_prefix("/user_media/") {
            resolve_safe_subpath(&paths.user_media_dir, rel)
        } else if let Some(rel) = pathname.strip_prefix("/steam_media/") {
            if let Some((id, file_rel)) = rel.split_once('/') {
                if !id.is_empty() && id.bytes().all(|b| b.is_ascii_digit()) {
                    detect_steam_workshop_root(paths)
                        .and_then(|root| resolve_safe_subpath(&root.join(id), file_rel))
                } else {
                    None
                }
            } else {
                None
            }
        } else if let Some(rel) = pathname.strip_prefix("/engine/") {
            if matches!(rel, "studio.js" | "boot.js" | "reveal.js" | "pets.js" | "prism-mascot-rig.js") {
                resolve_safe_subpath(&paths.dist_dir, rel)
                    .or_else(|| resolve_safe_subpath(&paths.root.join("engine"), rel))
            } else {
                None
            }
        } else {
            None
        };

        if let Some(file_path) = resolved {
            return serve_file(&mut stream, &file_path, range_hdr.as_deref(), head_only);
        }
    }

    send_text(&mut stream, "404 Not Found", "Not found")
}

fn handle_prism_config(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
) -> Result<()> {
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg })),
    };
    let patch_map = match serde_json::from_slice::<Value>(&body_bytes) {
        Ok(Value::Object(map)) => map,
        _ => {
            return send_json(
                stream,
                "400 Bad Request",
                &json!({ "ok": false, "error": "Expected JSON object body" }),
            );
        }
    };
    match crate::prism::patch_prism_config(paths, &patch_map) {
        Ok(cfg) => send_json(stream, "200 OK", &json!({ "ok": true, "config": cfg })),
        Err(e) => send_json(
            stream,
            "500 Internal Server Error",
            &json!({ "ok": false, "error": e.to_string() }),
        ),
    }
}

fn handle_prism_control(
    stream: &mut TcpStream,
    leftover: Vec<u8>,
    content_length: Option<u64>,
    is_chunked: bool,
    paths: &AppPaths,
) -> Result<()> {
    let mut reader = BodyReader {
        stream,
        leftover,
        pos: 0,
    };
    let body_bytes = match read_small_body(&mut reader, content_length, is_chunked, MAX_JSON_BODY) {
        Ok(b) => b,
        Err(msg) => return send_json(stream, "413 Payload Too Large", &json!({ "error": msg })),
    };
    let action = match serde_json::from_slice::<Value>(&body_bytes) {
        Ok(Value::Object(map)) => map
            .get("action")
            .and_then(Value::as_str)
            .unwrap_or("")
            .trim()
            .to_ascii_lowercase(),
        _ => String::new(),
    };

    match action.as_str() {
        "enable" => {
            let mut m = Map::new();
            m.insert("prismEnabled".into(), Value::Bool(true));
            let _ = save_config_merge(&paths.config_json, &m);
            if let Err(e) = crate::prism::start_prism_sidecar(paths) {
                return send_json(
                    stream,
                    "500 Internal Server Error",
                    &json!({ "ok": false, "error": e.to_string() }),
                );
            }
        }
        "disable" => {
            let mut m = Map::new();
            m.insert("prismEnabled".into(), Value::Bool(false));
            let _ = save_config_merge(&paths.config_json, &m);
            if let Err(e) = crate::prism::stop_prism_sidecar(paths, true) {
                return send_json(
                    stream,
                    "500 Internal Server Error",
                    &json!({ "ok": false, "error": e.to_string() }),
                );
            }
        }
        "restart" => {
            let _ = crate::prism::stop_prism_sidecar(paths, true);
            if let Err(e) = crate::prism::start_prism_sidecar(paths) {
                return send_json(
                    stream,
                    "500 Internal Server Error",
                    &json!({ "ok": false, "error": e.to_string() }),
                );
            }
        }
        "reset" => {
            if let Err(e) = crate::prism::reset_prism_config(paths) {
                return send_json(
                    stream,
                    "500 Internal Server Error",
                    &json!({ "ok": false, "error": e.to_string() }),
                );
            }
        }
        "clean_standalone" => {
            let report = match crate::prism::cleanup_standalone_prism(paths) {
                Ok(v) => v,
                Err(e) => {
                    return send_json(
                        stream,
                        "500 Internal Server Error",
                        &json!({ "ok": false, "error": e.to_string() }),
                    );
                }
            };
            let status = crate::prism::prism_status_json(paths);
            return send_json(
                stream,
                "200 OK",
                &json!({ "ok": true, "cleanup": report, "status": status }),
            );
        }
        _ => {
            return send_json(
                stream,
                "400 Bad Request",
                &json!({ "ok": false, "error": "Invalid action; expected enable, disable, restart, reset, or clean_standalone" }),
            );
        }
    }

    let mut val = crate::prism::prism_status_json(paths);
    if let Some(obj) = val.as_object_mut() {
        obj.insert("ok".into(), Value::Bool(true));
    }
    send_json(stream, "200 OK", &val)
}

fn encode_rel_url_path(rel: &str) -> String {
    rel.split(&['/', '\\'][..])
        .filter(|seg| !seg.is_empty())
        .map(percent_encode_component)
        .collect::<Vec<_>>()
        .join("/")
}

fn extract_vdf_path_value(line: &str) -> Option<String> {
    let trimmed = line.trim();
    if !trimmed.starts_with("\"path\"") {
        return None;
    }
    let after_key = trimmed["\"path\"".len()..].trim();
    let start = after_key.find('"')? + 1;
    let rest = &after_key[start..];
    let end = rest.find('"')?;
    Some(rest[..end].replace("\\\\", "\\"))
}

fn detect_steam_workshop_root(paths: &AppPaths) -> Option<PathBuf> {
    let cfg = read_config(&paths.config_json);
    if let Some(custom_dir) = cfg.get("steamWorkshopDir").and_then(Value::as_str) {
        let trimmed = custom_dir.trim();
        if !trimmed.is_empty() {
            let p = PathBuf::from(trimmed);
            if p.is_dir() {
                return Some(p);
            }
        }
    }

    let vdf_candidates = [
        r"C:\Program Files (x86)\Steam\steamapps\libraryfolders.vdf",
        r"C:\Program Files\Steam\steamapps\libraryfolders.vdf",
    ];
    for vdf_path in vdf_candidates {
        if let Ok(content) = fs::read_to_string(vdf_path) {
            for line in content.lines() {
                if let Some(lib_root) = extract_vdf_path_value(line) {
                    let ws = PathBuf::from(lib_root)
                        .join("steamapps")
                        .join("workshop")
                        .join("content")
                        .join("431960");
                    if ws.is_dir() {
                        return Some(ws);
                    }
                }
            }
        }
    }

    let fallbacks = [
        r"C:\Program Files (x86)\Steam\steamapps\workshop\content\431960",
        r"C:\Program Files\Steam\steamapps\workshop\content\431960",
        r"D:\Steam\steamapps\workshop\content\431960",
        r"D:\SteamLibrary\steamapps\workshop\content\431960",
        r"E:\SteamLibrary\steamapps\workshop\content\431960",
        r"F:\SteamLibrary\steamapps\workshop\content\431960",
    ];
    for fb in fallbacks {
        let p = PathBuf::from(fb);
        if p.is_dir() {
            return Some(p);
        }
    }
    None
}

fn scan_steam_workshop_dir(workshop_dir: &Path) -> Value {
    let mut videos: Vec<Value> = Vec::new();
    let mut scene_count: usize = 0;

    let Ok(entries) = fs::read_dir(workshop_dir) else {
        return json!({
            "ok": true,
            "found": false,
            "workshopDir": workshop_dir.to_string_lossy(),
            "videos": videos,
            "sceneCount": scene_count
        });
    };

    for entry in entries.flatten() {
        let Ok(ft) = entry.file_type() else { continue };
        if !ft.is_dir() {
            continue;
        }
        let id = entry.file_name().to_string_lossy().into_owned();
        if id.is_empty() || !id.bytes().all(|b| b.is_ascii_digit()) {
            continue;
        }
        let item_dir = entry.path();
        let proj_path = item_dir.join("project.json");
        let Ok(raw_proj) = fs::read_to_string(&proj_path) else {
            continue;
        };
        let clean_proj = raw_proj.trim_start_matches('\u{feff}');
        let Ok(proj) = serde_json::from_str::<Value>(clean_proj) else {
            continue;
        };

        let title = proj
            .get("title")
            .and_then(Value::as_str)
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
            .unwrap_or(&id)
            .to_string();
        let item_type = proj
            .get("type")
            .and_then(Value::as_str)
            .unwrap_or("")
            .trim()
            .to_ascii_lowercase();
        let file_rel = proj
            .get("file")
            .and_then(Value::as_str)
            .unwrap_or("")
            .trim();

        let ext = Path::new(file_rel)
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.to_ascii_lowercase())
            .unwrap_or_default();
        let is_video = item_type == "video"
            || matches!(ext.as_str(), "mp4" | "webm" | "mov" | "m4v");

        if !is_video {
            scene_count += 1;
            continue;
        }

        let Some(video_path) = resolve_safe_subpath(&item_dir, file_rel) else {
            continue;
        };
        if !video_path.is_file() {
            continue;
        }

        let size_bytes = fs::metadata(&video_path).map(|m| m.len()).unwrap_or(0);
        let size_mb = ((size_bytes as f64 / (1024.0 * 1024.0)) * 10.0).round() / 10.0;

        let preview_candidates = [
            proj.get("preview").and_then(Value::as_str).unwrap_or("").trim(),
            "preview.jpg",
            "preview.gif",
            "preview.png",
        ];
        let mut preview_url = String::new();
        for cand in preview_candidates {
            if cand.is_empty() {
                continue;
            }
            if let Some(p_path) = resolve_safe_subpath(&item_dir, cand) {
                if p_path.is_file() {
                    preview_url = format!("steam_media/{id}/{}", encode_rel_url_path(cand));
                    break;
                }
            }
        }

        let video_url = format!("steam_media/{id}/{}", encode_rel_url_path(file_rel));
        videos.push(json!({
            "id": id,
            "title": title,
            "type": "video",
            "videoUrl": video_url,
            "previewUrl": preview_url,
            "sizeMb": size_mb
        }));
    }

    videos.sort_by(|a, b| {
        let ta = a.get("title").and_then(Value::as_str).unwrap_or("").to_ascii_lowercase();
        let tb = b.get("title").and_then(Value::as_str).unwrap_or("").to_ascii_lowercase();
        ta.cmp(&tb)
    });

    json!({
        "ok": true,
        "found": true,
        "workshopDir": workshop_dir.to_string_lossy(),
        "videos": videos,
        "sceneCount": scene_count
    })
}

fn run_git(root: &Path, args: &[&str]) -> std::result::Result<String, String> {
    let mut cmd = Command::new("git");
    cmd.arg("-C").arg(root).args(args);
    #[cfg(windows)]
    cmd.creation_flags(0x0800_0000);
    let out = cmd.output().map_err(|e| format!("git failed: {e}"))?;
    if out.status.success() {
        Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
    } else {
        let stderr = String::from_utf8_lossy(&out.stderr).trim().to_string();
        let stdout = String::from_utf8_lossy(&out.stdout).trim().to_string();
        let msg = if !stderr.is_empty() { stderr } else { stdout };
        Err(if msg.is_empty() {
            format!("git exited with {}", out.status)
        } else {
            msg
        })
    }
}

#[cfg(test)]
fn parse_ls_remote_hash(output: &str) -> Option<String> {
    let first_line = output.lines().next()?.trim();
    let hash = first_line.split_whitespace().next()?;
    if hash.len() == 40 && hash.bytes().all(|b| b.is_ascii_hexdigit()) {
        Some(hash.to_ascii_lowercase())
    } else {
        None
    }
}

fn parse_semver_tag(tag: &str) -> Option<(u64, u64, u64)> {
    let rest = tag.strip_prefix('v')?;
    let mut parts = rest.split('.');
    let major = parts.next()?;
    let minor = parts.next()?;
    let patch = parts.next()?;
    if parts.next().is_some()
        || major.is_empty()
        || minor.is_empty()
        || patch.is_empty()
        || !major.bytes().all(|b| b.is_ascii_digit())
        || !minor.bytes().all(|b| b.is_ascii_digit())
        || !patch.bytes().all(|b| b.is_ascii_digit())
    {
        return None;
    }
    Some((major.parse().ok()?, minor.parse().ok()?, patch.parse().ok()?))
}

fn parse_highest_semver_tag(output: &str) -> Option<String> {
    let mut best: Option<((u64, u64, u64), String)> = None;
    for line in output.lines() {
        let mut cols = line.split_whitespace();
        let _hash = cols.next()?;
        let Some(ref_name) = cols.next() else {
            continue;
        };
        let Some(raw_tag) = ref_name.strip_prefix("refs/tags/") else {
            continue;
        };
        let tag = raw_tag.strip_suffix("^{}").unwrap_or(raw_tag);
        let Some(ver) = parse_semver_tag(tag) else {
            continue;
        };
        if best.as_ref().is_none_or(|(b, _)| ver > *b) {
            best = Some((ver, tag.to_string()));
        }
    }
    best.map(|(_, tag)| tag)
}

fn is_semver_newer(remote: &str, local: &str) -> bool {
    match (parse_semver_tag(remote), parse_semver_tag(local)) {
        (Some(r), Some(l)) => r > l,
        _ => false,
    }
}

fn read_package_version(repo_root: &Path) -> String {
    if let Ok(raw) = fs::read_to_string(repo_root.join("VERSION")) {
        let trimmed = raw.trim().trim_start_matches('\u{FEFF}');
        if !trimmed.is_empty() {
            let candidate = if trimmed.starts_with('v') {
                trimmed.to_string()
            } else {
                format!("v{trimmed}")
            };
            if parse_semver_tag(&candidate).is_some() {
                return candidate;
            }
        }
    }
    format!("v{}", env!("CARGO_PKG_VERSION"))
}

fn parse_ls_remote_main_and_version(output: &str) -> Option<(String, String)> {
    let mut remote_full: Option<String> = None;
    let mut tag_hashes: std::collections::BTreeMap<String, String> =
        std::collections::BTreeMap::new();

    for line in output.lines() {
        let mut cols = line.split_whitespace();
        let Some(raw_hash) = cols.next() else {
            continue;
        };
        let Some(ref_name) = cols.next() else {
            continue;
        };
        if raw_hash.len() != 40 || !raw_hash.bytes().all(|b| b.is_ascii_hexdigit()) {
            continue;
        }
        let hash = raw_hash.to_ascii_lowercase();
        if ref_name == "refs/heads/main" {
            remote_full = Some(hash);
        } else if let Some(raw_tag) = ref_name.strip_prefix("refs/tags/") {
            let (tag, is_deref) = match raw_tag.strip_suffix("^{}") {
                Some(t) => (t, true),
                None => (raw_tag, false),
            };
            if parse_semver_tag(tag).is_some() && (is_deref || !tag_hashes.contains_key(tag)) {
                tag_hashes.insert(tag.to_string(), hash);
            }
        }
    }

    let remote_full = remote_full?;
    let short7: String = remote_full.chars().take(7).collect();

    let mut exact_best: Option<((u64, u64, u64), String)> = None;
    let mut overall_best: Option<((u64, u64, u64), String)> = None;
    for (tag, hash) in &tag_hashes {
        let Some(ver) = parse_semver_tag(tag) else {
            continue;
        };
        if hash == &remote_full && exact_best.as_ref().is_none_or(|(b, _)| ver > *b) {
            exact_best = Some((ver, tag.clone()));
        }
        if overall_best.as_ref().is_none_or(|(b, _)| ver > *b) {
            overall_best = Some((ver, tag.clone()));
        }
    }

    let version = if let Some((_, tag)) = exact_best {
        tag
    } else if let Some((_, tag)) = overall_best {
        format!("{tag}+{short7}")
    } else {
        short7
    };

    Some((remote_full, version))
}

fn resolve_local_version(repo_root: &Path, local_short: &str) -> String {
    if let Ok(exact) = run_git(repo_root, &["describe", "--tags", "--exact-match", "--match", "v*", "HEAD"]) {
        let t = exact.trim();
        if !t.is_empty() {
            return t.to_string();
        }
    }
    if let Ok(desc) = run_git(repo_root, &["describe", "--tags", "--abbrev=7", "--match", "v*", "HEAD"]) {
        let d = desc.trim();
        if let Some(pos) = d.rfind("-g") {
            let prefix = &d[..pos];
            if let Some(dash) = prefix.rfind('-') {
                let count = &prefix[dash + 1..];
                if !count.is_empty() && count.bytes().all(|b| b.is_ascii_digit()) {
                    let tag = &prefix[..dash];
                    if !tag.is_empty() {
                        return format!("{tag}+{local_short}");
                    }
                }
            }
        }
        if !d.is_empty() {
            return d.to_string();
        }
    }
    local_short.to_string()
}

fn handle_update_check(stream: &mut TcpStream, paths: &AppPaths) -> Result<()> {
    let pkg_version = read_package_version(&paths.root);
    let clean_default_url = DEFAULT_REPO_URL.trim_end_matches(".git").to_string();
    let install_dir = paths.root.to_string_lossy().into_owned();

    let Ok(local_full_raw) = run_git(&paths.root, &["rev-parse", "HEAD"]) else {
        let remote_tag = run_git(
            &paths.root,
            &["ls-remote", "--tags", DEFAULT_REPO_URL, "refs/tags/v*"],
        )
        .ok()
        .and_then(|out| parse_highest_semver_tag(&out));
        let update_available = remote_tag
            .as_deref()
            .is_some_and(|rv| is_semver_newer(rv, &pkg_version));
        let remote_ver = remote_tag.clone().unwrap_or_else(|| pkg_version.clone());
        return send_json(
            stream,
            "200 OK",
            &json!({
                "ok": true,
                "repoUrl": clean_default_url,
                "installDir": install_dir,
                "localCommit": pkg_version,
                "remoteCommit": remote_ver,
                "localVersion": pkg_version,
                "remoteVersion": remote_ver,
                "updateAvailable": update_available,
                "canAutoUpdate": false,
                "installMode": "zip",
                "offline": remote_tag.is_none(),
                "checkedAt": now_ms()
            }),
        );
    };

    let local_full = local_full_raw.to_ascii_lowercase();
    let local_short = run_git(&paths.root, &["rev-parse", "--short", "HEAD"])
        .unwrap_or_else(|_| local_full.chars().take(7).collect());
    let local_version = resolve_local_version(&paths.root, &local_short);

    let raw_url = run_git(&paths.root, &["remote", "get-url", "origin"])
        .unwrap_or_else(|_| DEFAULT_REPO_URL.to_string());
    let clean_url = raw_url.trim_end_matches(".git").to_string();

    let ls_out = match run_git(&paths.root, &["ls-remote", "origin", "refs/heads/main", "refs/tags/v*"])
        .or_else(|_| run_git(&paths.root, &["ls-remote", DEFAULT_REPO_URL, "refs/heads/main", "refs/tags/v*"]))
    {
        Ok(v) => v,
        Err(_) => {
            return send_json(
                stream,
                "200 OK",
                &json!({
                    "ok": true,
                    "repoUrl": clean_url,
                    "installDir": install_dir,
                    "localCommit": local_short,
                    "remoteCommit": local_short,
                    "localVersion": local_version,
                    "remoteVersion": local_version,
                    "updateAvailable": false,
                    "canAutoUpdate": true,
                    "installMode": "git",
                    "offline": true,
                    "checkedAt": now_ms()
                }),
            );
        }
    };

    let Some((remote_full, remote_version)) = parse_ls_remote_main_and_version(&ls_out) else {
        return send_json(
            stream,
            "200 OK",
            &json!({ "ok": false, "error": "Không đọc được phiên bản từ GitHub" }),
        );
    };
    let remote_short: String = remote_full.chars().take(7).collect();
    let update_available = remote_full != local_full;

    send_json(
        stream,
        "200 OK",
        &json!({
            "ok": true,
            "repoUrl": clean_url,
            "installDir": install_dir,
            "localCommit": local_short,
            "remoteCommit": remote_short,
            "localVersion": local_version,
            "remoteVersion": remote_version,
            "updateAvailable": update_available,
            "canAutoUpdate": true,
            "installMode": "git",
            "offline": false,
            "checkedAt": now_ms()
        }),
    )
}

fn spawn_windows_updater(root: &Path, force_rebuild: bool) -> std::result::Result<(), String> {
    let script = root.join("scripts").join("update-win.ps1");
    if !script.is_file() {
        return Err("scripts/update-win.ps1 not found".into());
    }
    #[cfg(windows)]
    {
        const CREATE_NEW_CONSOLE: u32 = 0x0000_0010;
        let mut cmd = Command::new("powershell.exe");
        cmd.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-NoExit", "-File"])
            .arg(&script);
        if force_rebuild {
            cmd.arg("-ForceRebuild");
        }
        cmd.current_dir(root).creation_flags(CREATE_NEW_CONSOLE);
        cmd.spawn()
            .map(|_| ())
            .map_err(|e| format!("Failed to launch PowerShell updater: {e}"))
    }
    #[cfg(not(windows))]
    {
        let _ = force_rebuild;
        Err("Auto-updater launcher is only supported on Windows".into())
    }
}

fn handle_open_install_dir(stream: &mut TcpStream, paths: &AppPaths) -> Result<()> {
    if !paths.root.is_dir() {
        return send_json(
            stream,
            "200 OK",
            &json!({ "ok": false, "error": "Install directory not found" }),
        );
    }
    #[cfg(windows)]
    {
        match Command::new("explorer.exe").arg(&paths.root).spawn() {
            Ok(_) => send_json(
                stream,
                "200 OK",
                &json!({ "ok": true, "path": paths.root.to_string_lossy() }),
            ),
            Err(e) => send_json(
                stream,
                "200 OK",
                &json!({ "ok": false, "error": format!("Failed to open Explorer: {e}") }),
            ),
        }
    }
    #[cfg(not(windows))]
    {
        send_json(
            stream,
            "200 OK",
            &json!({ "ok": false, "error": "Open folder is only supported on Windows" }),
        )
    }
}

fn handle_update_rebuild(stream: &mut TcpStream, paths: &AppPaths) -> Result<()> {
    let script = paths.root.join("scripts").join("update-win.ps1");
    if !script.is_file() {
        return send_json(
            stream,
            "200 OK",
            &json!({ "ok": false, "error": "scripts/update-win.ps1 not found" }),
        );
    }
    #[cfg(not(windows))]
    {
        return send_json(
            stream,
            "200 OK",
            &json!({ "ok": false, "error": "Auto-updater launcher is only supported on Windows" }),
        );
    }
    #[cfg(windows)]
    {
        send_json(
            stream,
            "200 OK",
            &json!({ "ok": true, "launched": true, "path": paths.root.to_string_lossy() }),
        )?;
        let _ = stream.flush();
        let _ = spawn_windows_updater(&paths.root, true);
        Ok(())
    }
}

fn handle_update_apply(stream: &mut TcpStream, paths: &AppPaths) -> Result<()> {
    match run_git(&paths.root, &["status", "--porcelain", "--untracked-files=no"]) {
        Ok(dirty) if !dirty.is_empty() => {
            return send_json(
                stream,
                "200 OK",
                &json!({
                    "ok": false,
                    "error": "Có thay đổi cục bộ chưa commit. Hãy chạy scripts/update-win.ps1 để cập nhật thủ công."
                }),
            );
        }
        Err(err) => {
            return send_json(stream, "200 OK", &json!({ "ok": false, "error": err }));
        }
        _ => {}
    }

    let old_full = run_git(&paths.root, &["rev-parse", "HEAD"])
        .unwrap_or_default()
        .to_ascii_lowercase();
    let old_short = run_git(&paths.root, &["rev-parse", "--short", "HEAD"])
        .unwrap_or_else(|_| old_full.chars().take(7).collect());
    let old_version = resolve_local_version(&paths.root, &old_short);

    if let Err(err) = run_git(&paths.root, &["fetch", "origin", "main", "--tags"]) {
        return send_json(stream, "200 OK", &json!({ "ok": false, "error": err }));
    }
    if let Err(err) = run_git(&paths.root, &["pull", "--ff-only", "origin", "main"]) {
        return send_json(stream, "200 OK", &json!({ "ok": false, "error": err }));
    }

    let new_full = run_git(&paths.root, &["rev-parse", "HEAD"])
        .unwrap_or_default()
        .to_ascii_lowercase();
    let new_short = run_git(&paths.root, &["rev-parse", "--short", "HEAD"])
        .unwrap_or_else(|_| new_full.chars().take(7).collect());
    let new_version = resolve_local_version(&paths.root, &new_short);

    let updated = !old_full.is_empty() && !new_full.is_empty() && old_full != new_full;
    let needs_rebuild = if updated {
        run_git(&paths.root, &["diff", "--name-only", &old_full, &new_full])
            .map(|diff_files| {
                diff_files.lines().any(|line| {
                    let f = line.trim();
                    f.starts_with("src/") || f == "Cargo.toml" || f == "Cargo.lock"
                })
            })
            .unwrap_or(false)
    } else {
        false
    };

    if let Err(err) = build_payload(&BuildOptions {
        themes_path: paths.themes_json.clone(),
        engine_path: paths.engine_js.clone(),
        out_path: paths.payload_js.clone(),
    }) {
        return send_json(
            stream,
            "200 OK",
            &json!({ "ok": false, "error": format!("Build payload lỗi: {err}") }),
        );
    }

    let script_available = cfg!(windows) && paths.root.join("scripts").join("update-win.ps1").is_file();
    let will_launch_updater = updated && needs_rebuild && script_available;

    let message = if !updated {
        format!("Đã ở phiên bản mới nhất ({new_version})")
    } else if will_launch_updater {
        format!("Đã tải ({old_version} → {new_version}) — đang mở PowerShell để cập nhật Rust daemon...")
    } else if needs_rebuild {
        format!("Đã cập nhật ({old_version} → {new_version}). Chạy .\\scripts\\update-win.ps1 để build lại Rust daemon.")
    } else {
        format!("Đã cập nhật ({old_version} → {new_version}) — đang tự tải lại!")
    };

    let payload = json!({
        "ok": true,
        "updated": updated,
        "fromCommit": old_short,
        "toCommit": new_short,
        "fromVersion": old_version,
        "toVersion": new_version,
        "needsRebuild": needs_rebuild,
        "updaterLaunched": will_launch_updater,
        "installDir": paths.root.to_string_lossy(),
        "message": message
    });
    send_json(stream, "200 OK", &payload)?;
    let _ = stream.flush();
    if will_launch_updater {
        let _ = spawn_windows_updater(&paths.root, true);
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn http_raw(port: u16, req_bytes: &[u8]) -> (u16, String, Vec<u8>) {
        let mut s = TcpStream::connect(("127.0.0.1", port)).unwrap();
        s.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
        s.write_all(req_bytes).unwrap();
        let mut resp = Vec::new();
        s.read_to_end(&mut resp).unwrap();
        let pos = resp.windows(4).position(|w| w == b"\r\n\r\n").unwrap();
        let hdr = String::from_utf8_lossy(&resp[..pos]).into_owned();
        let status: u16 = hdr
            .lines()
            .next()
            .unwrap()
            .split_whitespace()
            .nth(1)
            .unwrap()
            .parse()
            .unwrap();
        (status, hdr, resp[pos + 4..].to_vec())
    }

    #[test]
    fn serves_assets_and_http_range_206_and_blocks_traversal() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_media_range_{stamp}"));
        let assets = root.join("themes").join("assets");
        fs::create_dir_all(&assets).unwrap();
        fs::write(assets.join("sample.mp4"), b"0123456789ABCDEF").unwrap();
        fs::write(root.join("secret.txt"), b"nope").unwrap();

        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(paths, cache, 0).unwrap();
        let port = srv.port();

        let (st_ok, hdr_ok, body_ok) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_ok, 200);
        assert!(hdr_ok.contains("Content-Type: video/mp4"));
        assert_eq!(body_ok, b"0123456789ABCDEF");

        let (st_part, hdr_part, body_part) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nRange: bytes=2-7\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_part, 206);
        assert!(hdr_part.contains("Content-Range: bytes 2-7/16"));
        assert_eq!(body_part, b"234567");

        let (st_bad_range, _, _) = http_raw(
            port,
            format!("GET /assets/sample.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nRange: bytes=99-120\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_bad_range, 416);

        let (st_trav, _, _) = http_raw(
            port,
            format!("GET /assets/../../secret.txt HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_trav, 404);

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn upload_dedup_list_and_delete_media_roundtrip() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_media_upload_{stamp}"));
        fs::create_dir_all(root.join("themes").join("user_media")).unwrap();
        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), cache, 0).unwrap();
        let port = srv.port();

        let payload = b"FAKE_MP4_STREAM_PAYLOAD_1234567890";
        let req1 = [
            format!(
                "POST /upload?name=furina%20clip.mp4 HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                payload.len()
            )
            .into_bytes(),
            payload.to_vec(),
        ]
        .concat();
        let (st1, _, b1) = http_raw(port, &req1);
        assert_eq!(st1, 200);
        let j1: Value = serde_json::from_slice(&b1).unwrap();
        assert_eq!(j1["ok"], true);
        assert_eq!(j1["duplicate"], false);
        assert_eq!(j1["kind"], "video");
        let url1 = j1["url"].as_str().unwrap().to_string();

        // Save reference in theme_config.json to verify delete_media cleans config too
        let mut cfg_patch = Map::new();
        cfg_patch.insert("customVideo".into(), Value::String(url1.clone()));
        save_config_merge(&paths.config_json, &cfg_patch).unwrap();

        // Duplicate upload must return duplicate: true and not write a second file
        let (st2, _, b2) = http_raw(port, &req1);
        assert_eq!(st2, 200);
        let j2: Value = serde_json::from_slice(&b2).unwrap();
        assert_eq!(j2["duplicate"], true);
        assert_eq!(j2["url"], url1);

        // List endpoint returns 1 video
        let (st_list, _, b_list) = http_raw(
            port,
            format!("GET /user_media_list HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_list, 200);
        let j_list: Value = serde_json::from_slice(&b_list).unwrap();
        assert_eq!(j_list["videos"].as_array().unwrap().len(), 1);

        // Delete endpoint removes file & clears customVideo in config
        let del_body = serde_json::to_vec(&json!({ "url": url1 })).unwrap();
        let req_del = [
            format!(
                "POST /delete_media HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                del_body.len()
            )
            .into_bytes(),
            del_body,
        ]
        .concat();
        let (st_del, _, b_del) = http_raw(port, &req_del);
        assert_eq!(st_del, 200);
        let j_del: Value = serde_json::from_slice(&b_del).unwrap();
        assert_eq!(j_del["media"]["videos"].as_array().unwrap().len(), 0);
        let cfg_after = read_config(&paths.config_json);
        assert_eq!(cfg_after.get("customVideo"), Some(&Value::String(String::new())));

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn parse_ls_remote_hash_extracts_sha() {
        let valid = "042ed3917ef70084f56812f82392e63d6ea0fa95\trefs/heads/main\n";
        assert_eq!(
            parse_ls_remote_hash(valid).as_deref(),
            Some("042ed3917ef70084f56812f82392e63d6ea0fa95")
        );
        assert_eq!(parse_ls_remote_hash("not-a-hash\trefs/heads/main"), None);
        assert_eq!(parse_ls_remote_hash(""), None);
    }

    #[test]
    fn parse_ls_remote_main_and_version_resolves_tags_and_fallback() {
        let head = "1111111222222233333334444444555555566666";
        let other = "aaaaaaa222222233333334444444555555566666";
        let tag_obj = "bbbbbbb222222233333334444444555555566666";

        // Annotated tag dereferenced to HEAD wins with numeric SemVer ordering (v2.10.0 > v2.2.0)
        let sample = format!(
            "{head}\trefs/heads/main\n\
             {other}\trefs/tags/v2.2.0\n\
             {tag_obj}\trefs/tags/v2.10.0\n\
             {head}\trefs/tags/v2.10.0^{{}}\n"
        );
        assert_eq!(
            parse_ls_remote_main_and_version(&sample),
            Some((head.to_string(), "v2.10.0".to_string()))
        );

        // Lightweight tag pointing directly to HEAD
        let light = format!("{head}\trefs/heads/main\n{head}\trefs/tags/v2.1.0\n");
        assert_eq!(
            parse_ls_remote_main_and_version(&light),
            Some((head.to_string(), "v2.1.0".to_string()))
        );

        // Untagged commit ahead of latest tag formats as <latestTag>+<short7>
        let ahead = format!("{head}\trefs/heads/main\n{other}\trefs/tags/v2.10.0\n");
        assert_eq!(
            parse_ls_remote_main_and_version(&ahead),
            Some((head.to_string(), "v2.10.0+1111111".to_string()))
        );

        // No SemVer tags falls back to short7
        let no_tags = format!("{head}\trefs/heads/main\n");
        assert_eq!(
            parse_ls_remote_main_and_version(&no_tags),
            Some((head.to_string(), "1111111".to_string()))
        );
    }

    #[test]
    fn scans_steam_workshop_and_serves_video_with_range_and_blocks_traversal() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_steam_ws_{stamp}"));
        let ws = root.join("workshop_431960");
        let vid_item = ws.join("2118426972");
        let scene_item = ws.join("2123137737");
        fs::create_dir_all(&vid_item).unwrap();
        fs::create_dir_all(&scene_item).unwrap();
        fs::create_dir_all(root.join("themes")).unwrap();

        fs::write(
            vid_item.join("project.json"),
            "\u{feff}{\"title\":\"Zelda Loop\",\"type\":\"video\",\"file\":\"loop clip.mp4\",\"preview\":\"preview.jpg\"}",
        )
        .unwrap();
        fs::write(vid_item.join("loop clip.mp4"), b"STEAM_VIDEO_DATA_123").unwrap();
        fs::write(vid_item.join("preview.jpg"), b"JPG_THUMB").unwrap();

        fs::write(
            scene_item.join("project.json"),
            "{\"title\":\"Scene Item\",\"type\":\"scene\",\"file\":\"scene.json\"}",
        )
        .unwrap();

        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let mut cfg_patch = Map::new();
        cfg_patch.insert(
            "steamWorkshopDir".into(),
            Value::String(ws.to_string_lossy().into_owned()),
        );
        save_config_merge(&paths.config_json, &cfg_patch).unwrap();

        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), cache, 0).unwrap();
        let port = srv.port();

        let (st_list, _, b_list) = http_raw(
            port,
            format!("GET /steam_wallpapers HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_list, 200);
        let j_list: Value = serde_json::from_slice(&b_list).unwrap();
        assert_eq!(j_list["ok"], true);
        assert_eq!(j_list["found"], true);
        assert_eq!(j_list["sceneCount"], 1);
        let vids = j_list["videos"].as_array().unwrap();
        assert_eq!(vids.len(), 1);
        assert_eq!(vids[0]["title"], "Zelda Loop");
        let vid_url = vids[0]["videoUrl"].as_str().unwrap();

        let (st_part, _, b_part) = http_raw(
            port,
            format!("GET /{vid_url} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nRange: bytes=0-4\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_part, 206);
        assert_eq!(b_part, b"STEAM");

        let (st_trav, _, _) = http_raw(
            port,
            format!("GET /steam_media/2118426972/../../secret.txt HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_trav, 404);

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn semver_comparison_and_highest_tag_for_zip_installs() {
        let sample = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\trefs/tags/v2.0.0\n\
                      bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb\trefs/tags/v2.2.1^{}\n\
                      cccccccccccccccccccccccccccccccccccccccc\trefs/tags/v2.1.1\n";
        assert_eq!(parse_highest_semver_tag(sample).as_deref(), Some("v2.2.1"));
        assert!(is_semver_newer("v2.2.1", "v2.2.0"));
        assert!(!is_semver_newer("v2.2.1", "v2.2.1"));
        assert!(!is_semver_newer("v2.1.9", "v2.2.0"));
    }

    #[test]
    fn read_package_version_prefers_version_file() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_ver_file_{stamp}"));
        fs::create_dir_all(&root).unwrap();
        assert_eq!(read_package_version(&root), format!("v{}", env!("CARGO_PKG_VERSION")));
        fs::write(root.join("VERSION"), "2.3.4\n").unwrap();
        assert_eq!(read_package_version(&root), "v2.3.4");
        fs::write(root.join("VERSION"), "v2.5.0\n").unwrap();
        assert_eq!(read_package_version(&root), "v2.5.0");
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn update_check_reports_install_dir_and_update_rebuild_validates_script() {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_upd_dir_{stamp}"));
        fs::create_dir_all(&root).unwrap();
        fs::write(root.join("VERSION"), "v2.2.3\n").unwrap();

        let paths = Arc::new(AppPaths::discover(Some(&root)));
        let cache = Arc::new(Mutex::new(HashMap::new()));
        let mut srv = MediaServer::start(Arc::clone(&paths), cache, 0).unwrap();
        let port = srv.port();

        let (st_chk, _, b_chk) = http_raw(
            port,
            format!("GET /update_check HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_chk, 200);
        let j_chk: Value = serde_json::from_slice(&b_chk).unwrap();
        assert_eq!(j_chk["ok"], true);
        assert_eq!(j_chk["installDir"], paths.root.to_string_lossy().as_ref());
        assert_eq!(j_chk["localVersion"], "v2.2.3");

        let (st_reb, _, b_reb) = http_raw(
            port,
            format!("POST /update_rebuild HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").as_bytes(),
        );
        assert_eq!(st_reb, 200);
        let j_reb: Value = serde_json::from_slice(&b_reb).unwrap();
        assert_eq!(j_reb["ok"], false);
        assert!(j_reb["error"]
            .as_str()
            .unwrap_or("")
            .contains("update-win.ps1"));

        srv.stop();
        let _ = fs::remove_dir_all(&root);
    }
}
