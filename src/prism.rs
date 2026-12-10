use crate::config::read_config;
use crate::paths::AppPaths;
use crate::sys::{is_pid_alive, spawn_detached, terminate_pid};
use crate::Result;
use serde_json::{json, Map, Value};
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::thread;
use std::time::Duration;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

pub fn is_prism_available(paths: &AppPaths) -> bool {
    paths.prism_daemon_entry.is_file()
}

pub fn is_prism_enabled(paths: &AppPaths) -> bool {
    if !is_prism_available(paths) {
        return false;
    }
    let cfg = read_config(&paths.config_json);
    cfg.get("prismEnabled")
        .and_then(Value::as_bool)
        .unwrap_or(true)
}

pub fn find_node_exe() -> Option<PathBuf> {
    let exe_name = if cfg!(windows) { "node.exe" } else { "node" };
    if let Some(path_var) = env::var_os("PATH") {
        for dir in env::split_paths(&path_var) {
            let candidate = dir.join(exe_name);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }
    #[cfg(windows)]
    {
        for fb in [
            r"C:\Program Files\nodejs\node.exe",
            r"C:\Program Files (x86)\nodejs\node.exe",
        ] {
            let p = PathBuf::from(fb);
            if p.is_file() {
                return Some(p);
            }
        }
    }
    #[cfg(unix)]
    {
        for fb in ["/usr/local/bin/node", "/usr/bin/node", "/opt/homebrew/bin/node"] {
            let p = PathBuf::from(fb);
            if p.is_file() {
                return Some(p);
            }
        }
    }
    None
}

pub fn parse_pid_content(raw: &str) -> Option<u32> {
    let trimmed = raw.trim().trim_start_matches('\u{FEFF}');
    if trimmed.is_empty() {
        return None;
    }
    if let Ok(v) = serde_json::from_str::<Value>(trimmed) {
        if let Some(pid) = v.get("pid").and_then(Value::as_u64) {
            if pid > 0 && pid <= u32::MAX as u64 {
                return Some(pid as u32);
            }
        }
    }
    if let Ok(pid) = trimmed.parse::<u32>() {
        if pid > 0 {
            return Some(pid);
        }
    }
    if let Some(rest) = trimmed.strip_prefix("pid:") {
        if let Ok(pid) = rest.trim().parse::<u32>() {
            if pid > 0 {
                return Some(pid);
            }
        }
    }
    if let Some(first_line) = trimmed.lines().next() {
        if let Ok(pid) = first_line.trim().parse::<u32>() {
            if pid > 0 {
                return Some(pid);
            }
        }
    }
    None
}

pub fn read_prism_pid(paths: &AppPaths) -> Option<u32> {
    let raw = fs::read_to_string(&paths.prism_pid_file).ok()?;
    let pid = parse_pid_content(&raw)?;
    if is_pid_alive(pid) {
        Some(pid)
    } else {
        None
    }
}

fn ensure_prism_config(paths: &AppPaths) -> Result<()> {
    if !paths.prism_config_json.is_file() && paths.prism_default_config_json.is_file() {
        fs::copy(&paths.prism_default_config_json, &paths.prism_config_json)?;
    }
    Ok(())
}

pub fn start_prism_sidecar(paths: &AppPaths) -> Result<Option<u32>> {
    if !is_prism_available(paths) {
        return Ok(None);
    }
    ensure_prism_config(paths)?;
    if let Some(pid) = read_prism_pid(paths) {
        return Ok(Some(pid));
    }

    let Some(node_exe) = find_node_exe() else {
        return Err("Node.js runtime not found in PATH for Obsidian Prism sidecar.".into());
    };

    let entry_str = paths.prism_daemon_entry.to_string_lossy().to_string();
    let root_str = paths.prism_dir.to_string_lossy().to_string();
    let args = [
        "--max-old-space-size=96",
        "--optimize-for-size",
        entry_str.as_str(),
        "--root",
        root_str.as_str(),
    ];
    let _spawned = spawn_detached(&node_exe, &args, &paths.prism_dir)?;

    for _ in 0..20 {
        thread::sleep(Duration::from_millis(150));
        if let Some(pid) = read_prism_pid(paths) {
            return Ok(Some(pid));
        }
    }
    Ok(read_prism_pid(paths))
}

pub fn stop_prism_sidecar(paths: &AppPaths, clean_dom: bool) -> Result<Option<u32>> {
    let stopped = if let Some(pid) = read_prism_pid(paths) {
        terminate_pid(pid);
        for _ in 0..10 {
            thread::sleep(Duration::from_millis(80));
            if !is_pid_alive(pid) {
                break;
            }
        }
        Some(pid)
    } else {
        None
    };

    if paths.prism_pid_file.is_file() {
        let _ = fs::remove_file(&paths.prism_pid_file);
    }

    if clean_dom && paths.prism_remove_script.is_file() {
        if let Some(node_exe) = find_node_exe() {
            let mut cmd = Command::new(&node_exe);
            cmd.arg(&paths.prism_remove_script).current_dir(&paths.prism_dir);
            #[cfg(windows)]
            {
                use std::os::windows::process::CommandExt;
                cmd.creation_flags(CREATE_NO_WINDOW);
            }
            let _ = cmd.output();
        }
    }

    Ok(stopped)
}

fn read_json_object_no_bom(path: &Path) -> Option<Map<String, Value>> {
    let raw = fs::read_to_string(path).ok()?;
    let trimmed = raw.trim_start_matches('\u{FEFF}');
    match serde_json::from_str::<Value>(trimmed).ok()? {
        Value::Object(map) => Some(map),
        _ => None,
    }
}

pub fn read_prism_config(paths: &AppPaths) -> Value {
    let map = read_json_object_no_bom(&paths.prism_config_json)
        .or_else(|| read_json_object_no_bom(&paths.prism_default_config_json))
        .unwrap_or_default();
    Value::Object(map)
}

fn reconcile_alias_pairs(map: &mut Map<String, Value>, patch: &Map<String, Value>) {
    let str_pairs = [
        ("language", "lang"),
        ("homeLayout", "homeMode"),
        ("placeholderStyle", "promptStyle"),
    ];
    for (primary, alias) in str_pairs {
        if let Some(v) = patch.get(primary) {
            map.insert(alias.to_string(), v.clone());
        } else if let Some(v) = patch.get(alias) {
            map.insert(primary.to_string(), v.clone());
        }
    }

    let bool_onoff_pairs = [
        ("homeRipple", "ripple"),
        ("composerRestyle", "composer"),
        ("sidebarRestyle", "sidebar"),
    ];
    for (bool_key, onoff_key) in bool_onoff_pairs {
        if let Some(v) = patch.get(bool_key).or_else(|| patch.get(onoff_key)) {
            let on = match v {
                Value::Bool(b) => *b,
                Value::String(s) => !matches!(s.trim().to_ascii_lowercase().as_str(), "off" | "false"),
                _ => true,
            };
            map.insert(bool_key.to_string(), Value::Bool(on));
            map.insert(
                onoff_key.to_string(),
                Value::String(if on { "on" } else { "off" }.to_string()),
            );
        }
    }
}

pub fn patch_prism_config(paths: &AppPaths, patch: &Map<String, Value>) -> Result<Value> {
    ensure_prism_config(paths)?;
    let mut map = read_json_object_no_bom(&paths.prism_config_json)
        .or_else(|| read_json_object_no_bom(&paths.prism_default_config_json))
        .unwrap_or_default();

    for (k, v) in patch {
        map.insert(k.clone(), v.clone());
    }
    reconcile_alias_pairs(&mut map, patch);

    let out = Value::Object(map);
    let formatted = serde_json::to_string_pretty(&out)?;
    let tmp_path = paths.prism_dir.join("config.json.tmp");
    fs::write(&tmp_path, format!("{formatted}\n"))?;
    if paths.prism_config_json.is_file() {
        let _ = fs::remove_file(&paths.prism_config_json);
    }
    fs::rename(&tmp_path, &paths.prism_config_json)?;
    Ok(out)
}

pub fn reset_prism_config(paths: &AppPaths) -> Result<Value> {
    if paths.prism_default_config_json.is_file() {
        fs::copy(&paths.prism_default_config_json, &paths.prism_config_json)?;
    }
    Ok(read_prism_config(paths))
}

pub fn prism_status_json(paths: &AppPaths) -> Value {
    let available = is_prism_available(paths);
    let enabled = is_prism_enabled(paths);
    let pid = read_prism_pid(paths);
    let running = pid.is_some();
    let node_found = find_node_exe().is_some();
    let config = if available {
        read_prism_config(paths)
    } else {
        json!({})
    };
    json!({
        "available": available,
        "enabled": enabled,
        "running": running,
        "pid": pid,
        "nodeFound": node_found,
        "config": config,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn make_temp_paths(tag: &str) -> AppPaths {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("agy_prism_test_{tag}_{nanos}"));
        let _ = fs::create_dir_all(root.join("obsidian-prism"));
        AppPaths::discover(Some(&root))
    }

    #[test]
    fn parses_plain_and_json_pid_formats() {
        assert_eq!(parse_pid_content("12345\n"), Some(12345));
        assert_eq!(
            parse_pid_content("\u{FEFF}{\"pid\":28796,\"token\":\"abc\"}"),
            Some(28796)
        );
        assert_eq!(parse_pid_content("pid: 9876"), Some(9876));
        assert_eq!(parse_pid_content("0"), None);
        assert_eq!(parse_pid_content("  "), None);
    }

    #[test]
    fn reads_bom_and_patches_prism_config_atomically() {
        let paths = make_temp_paths("cfg");
        fs::write(
            &paths.prism_default_config_json,
            "{\"palette\":\"host\",\"mascot\":\"quad-minis\",\"composerRestyle\":true,\"composer\":\"on\"}\n",
        )
        .unwrap();
        fs::write(
            &paths.prism_config_json,
            "\u{FEFF}{\"palette\":\"host\",\"mascot\":\"crab\",\"composerRestyle\":true,\"composer\":\"on\"}\n",
        )
        .unwrap();

        let initial = read_prism_config(&paths);
        assert_eq!(initial.get("mascot").and_then(Value::as_str), Some("crab"));

        let mut patch = Map::new();
        patch.insert("mascot".into(), Value::String("quad-minis".into()));
        patch.insert("composerRestyle".into(), Value::Bool(false));
        let updated = patch_prism_config(&paths, &patch).unwrap();
        assert_eq!(updated.get("mascot").and_then(Value::as_str), Some("quad-minis"));
        assert_eq!(updated.get("composerRestyle").and_then(Value::as_bool), Some(false));
        assert_eq!(updated.get("composer").and_then(Value::as_str), Some("off"));

        let _ = fs::remove_dir_all(&paths.root);
    }
}
