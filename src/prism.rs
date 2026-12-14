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
        "standaloneConflict": detect_standalone_prism(paths),
    })
}

fn resolve_home_dir() -> Option<PathBuf> {
    #[cfg(windows)]
    {
        env::var_os("USERPROFILE")
            .or_else(|| env::var_os("HOME"))
            .map(PathBuf::from)
    }
    #[cfg(not(windows))]
    {
        env::var_os("HOME").map(PathBuf::from)
    }
}

fn is_same_or_inside(candidate: &Path, root: &Path) -> bool {
    let cand = fs::canonicalize(candidate).unwrap_or_else(|_| candidate.to_path_buf());
    let base = fs::canonicalize(root).unwrap_or_else(|_| root.to_path_buf());
    #[cfg(windows)]
    {
        let c = cand.to_string_lossy().to_ascii_lowercase();
        let b = base.to_string_lossy().to_ascii_lowercase();
        c == b || c.starts_with(&format!("{b}\\"))
    }
    #[cfg(not(windows))]
    {
        cand == base || cand.starts_with(&base)
    }
}

fn looks_like_prism_install_dir(dir: &Path) -> bool {
    dir.is_dir()
        && (dir.join("inject.js").is_file()
            || dir.join("manifest.json").is_file()
            || dir.join("config.json").is_file())
}

fn inspect_settings_has_prism(settings_path: &Path) -> bool {
    let Some(map) = read_json_object_no_bom(settings_path) else {
        return false;
    };
    let has_plugin = map
        .get("plugins")
        .and_then(Value::as_object)
        .is_some_and(|p| p.contains_key("obsidian-prism"));
    let has_sidecar = map
        .get("sidecars")
        .and_then(Value::as_object)
        .is_some_and(|s| s.contains_key("obsidian-prism/daemon"));
    has_plugin || has_sidecar
}

pub fn strip_prism_from_settings_json(settings_path: &Path) -> Result<bool> {
    if !settings_path.is_file() {
        return Ok(false);
    }
    let Some(mut map) = read_json_object_no_bom(settings_path) else {
        return Ok(false);
    };
    let mut changed = false;
    if let Some(Value::Object(plugins)) = map.get_mut("plugins") {
        if plugins.shift_remove("obsidian-prism").is_some() {
            changed = true;
        }
    }
    if let Some(Value::Object(sidecars)) = map.get_mut("sidecars") {
        if sidecars.shift_remove("obsidian-prism/daemon").is_some() {
            changed = true;
        }
    }
    if !changed {
        return Ok(false);
    }
    let formatted = serde_json::to_string_pretty(&Value::Object(map))?;
    let tmp_path = settings_path.with_extension("json.tmp");
    fs::write(&tmp_path, format!("{formatted}\n"))?;
    if settings_path.is_file() {
        let _ = fs::remove_file(settings_path);
    }
    fs::rename(&tmp_path, settings_path)?;
    Ok(true)
}

pub fn detect_standalone_prism(paths: &AppPaths) -> Value {
    let home = resolve_home_dir();
    let mut plugin_dir: Option<String> = None;
    let mut settings_entries = false;
    let mut install_dirs: Vec<String> = Vec::new();
    let mut startup_files: Vec<String> = Vec::new();
    let mut items: Vec<String> = Vec::new();

    if let Some(h) = &home {
        let p_dir = h.join(".gemini").join("config").join("plugins").join("obsidian-prism");
        if p_dir.is_dir() && !is_same_or_inside(&p_dir, &paths.root) {
            let s = p_dir.display().to_string();
            items.push(format!("Plugin: {s}"));
            plugin_dir = Some(s);
        }

        let settings_path = h.join(".gemini").join("config").join("settings.json");
        if inspect_settings_has_prism(&settings_path) {
            settings_entries = true;
            items.push(format!("Config: {}", settings_path.display()));
        }

        for candidate in [h.join(".obsidian-prism"), h.join(".antigravity-prism")] {
            if !is_same_or_inside(&candidate, &paths.root) && looks_like_prism_install_dir(&candidate) {
                let s = candidate.display().to_string();
                items.push(format!("Install dir: {s}"));
                install_dirs.push(s);
            }
        }
    }

    #[cfg(windows)]
    {
        if let Some(local_app) = env::var_os("LOCALAPPDATA").map(PathBuf::from) {
            let cand = local_app.join("obsidian-prism");
            if !is_same_or_inside(&cand, &paths.root) && looks_like_prism_install_dir(&cand) {
                let s = cand.display().to_string();
                items.push(format!("Install dir: {s}"));
                install_dirs.push(s);
            }
        }
        if let Some(app_data) = env::var_os("APPDATA").map(PathBuf::from) {
            let startup = app_data
                .join("Microsoft")
                .join("Windows")
                .join("Start Menu")
                .join("Programs")
                .join("Startup");
            if let Ok(entries) = fs::read_dir(&startup) {
                for entry in entries.flatten() {
                    let fname = entry.file_name().to_string_lossy().into_owned();
                    let lower = fname.to_ascii_lowercase();
                    if lower.contains("prism") && !lower.contains("antigravitycustomtheme") {
                        let s = entry.path().display().to_string();
                        items.push(format!("Startup: {s}"));
                        startup_files.push(s);
                    }
                }
            }
        }
    }

    let found = !items.is_empty();
    json!({
        "found": found,
        "pluginDir": plugin_dir,
        "settingsEntries": settings_entries,
        "installDirs": install_dirs,
        "startupFiles": startup_files,
        "items": items,
    })
}

pub fn cleanup_standalone_prism(paths: &AppPaths) -> Result<Value> {
    let mut removed: Vec<String> = Vec::new();
    let bundled_lower = fs::canonicalize(&paths.prism_dir)
        .unwrap_or_else(|_| paths.prism_dir.clone())
        .to_string_lossy()
        .to_ascii_lowercase();

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let bundled_q = format!("'{}'", bundled_lower.replace('\'', "''"));
        let raw_prism_q = format!(
            "'{}'",
            paths
                .prism_dir
                .to_string_lossy()
                .to_ascii_lowercase()
                .replace('\'', "''")
        );
        let ps = format!(
            "$ErrorActionPreference='SilentlyContinue'; \
             $own1={bundled_q}; $own2={raw_prism_q}; \
             Get-CimInstance Win32_Process -Filter \"Name = 'node.exe'\" | ForEach-Object {{ \
               $cl = [string]$_.CommandLine; $low = $cl.ToLowerInvariant(); \
               if ($low -match 'obsidian-prism' -and (-not $own1 -or -not $low.Contains($own1)) -and (-not $own2 -or -not $low.Contains($own2))) {{ \
                 Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue; \
                 Write-Output ('PID:' + $_.ProcessId) \
               }} \
             }}; \
             Get-ScheduledTask | Where-Object {{ $_.TaskName -imatch 'prism' -and $_.TaskName -ne 'AntigravityCustomTheme' }} | ForEach-Object {{ \
               Stop-ScheduledTask -TaskName $_.TaskName -ErrorAction SilentlyContinue; \
               Unregister-ScheduledTask -TaskName $_.TaskName -Confirm:$false -ErrorAction SilentlyContinue; \
               Write-Output ('TASK:' + $_.TaskName) \
             }}"
        );
        if let Ok(out) = Command::new("powershell.exe")
            .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", &ps])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
        {
            for line in String::from_utf8_lossy(&out.stdout).lines() {
                let t = line.trim();
                if let Some(pid) = t.strip_prefix("PID:") {
                    removed.push(format!("Stopped standalone Prism process (PID {pid})"));
                } else if let Some(task) = t.strip_prefix("TASK:") {
                    removed.push(format!("Removed Scheduled Task: {task}"));
                }
            }
        }
    }
    #[cfg(not(windows))]
    {
        let _ = &bundled_lower;
    }

    if let Some(home) = resolve_home_dir() {
        let p_dir = home.join(".gemini").join("config").join("plugins").join("obsidian-prism");
        if p_dir.is_dir() && !is_same_or_inside(&p_dir, &paths.root) && fs::remove_dir_all(&p_dir).is_ok() {
            removed.push(format!("Removed plugin directory: {}", p_dir.display()));
        }

        let settings_path = home.join(".gemini").join("config").join("settings.json");
        if strip_prism_from_settings_json(&settings_path)? {
            removed.push(format!("Cleaned obsidian-prism entries in {}", settings_path.display()));
        }

        for cand in [home.join(".obsidian-prism"), home.join(".antigravity-prism")] {
            if !is_same_or_inside(&cand, &paths.root)
                && looks_like_prism_install_dir(&cand)
                && fs::remove_dir_all(&cand).is_ok()
            {
                removed.push(format!("Removed standalone directory: {}", cand.display()));
            }
        }
    }

    #[cfg(windows)]
    {
        if let Some(local_app) = env::var_os("LOCALAPPDATA").map(PathBuf::from) {
            let cand = local_app.join("obsidian-prism");
            if !is_same_or_inside(&cand, &paths.root)
                && looks_like_prism_install_dir(&cand)
                && fs::remove_dir_all(&cand).is_ok()
            {
                removed.push(format!("Removed standalone directory: {}", cand.display()));
            }
        }
        if let Some(app_data) = env::var_os("APPDATA").map(PathBuf::from) {
            let startup = app_data
                .join("Microsoft")
                .join("Windows")
                .join("Start Menu")
                .join("Programs")
                .join("Startup");
            if let Ok(entries) = fs::read_dir(&startup) {
                for entry in entries.flatten() {
                    let fname = entry.file_name().to_string_lossy().into_owned();
                    let lower = fname.to_ascii_lowercase();
                    if lower.contains("prism") && !lower.contains("antigravitycustomtheme") {
                        if fs::remove_file(entry.path()).is_ok() {
                            removed.push(format!("Removed Startup shortcut: {}", entry.path().display()));
                        }
                    }
                }
            }
        }
    }

    let remaining = detect_standalone_prism(paths);
    Ok(json!({
        "ok": true,
        "cleaned": !removed.is_empty(),
        "removed": removed,
        "remaining": remaining,
    }))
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

    #[test]
    fn strip_prism_from_settings_json_preserves_other_entries() {
        let paths = make_temp_paths("settings_strip");
        let settings_path = paths.root.join("settings.json");
        fs::write(
            &settings_path,
            "\u{FEFF}{\n  \"plugins\": {\n    \"canva\": { \"enabled\": true },\n    \"obsidian-prism\": { \"enabled\": true }\n  },\n  \"sidecars\": {\n    \"obsidian-prism/daemon\": { \"projectId\": \"abc\" },\n    \"robotics/mujoco_studio\": { \"projectId\": \"def\" }\n  },\n  \"userSettings\": { \"themeMode\": \"THEME_MODE_DARK\" }\n}\n",
        )
        .unwrap();

        assert!(inspect_settings_has_prism(&settings_path));
        assert!(strip_prism_from_settings_json(&settings_path).unwrap());
        assert!(!inspect_settings_has_prism(&settings_path));
        assert!(!strip_prism_from_settings_json(&settings_path).unwrap());

        let after: Value = serde_json::from_str(&fs::read_to_string(&settings_path).unwrap()).unwrap();
        assert_eq!(after["plugins"]["canva"]["enabled"], true);
        assert!(after["plugins"].get("obsidian-prism").is_none());
        assert_eq!(after["sidecars"]["robotics/mujoco_studio"]["projectId"], "def");
        assert!(after["sidecars"].get("obsidian-prism/daemon").is_none());
        assert_eq!(after["userSettings"]["themeMode"], "THEME_MODE_DARK");

        let _ = fs::remove_dir_all(&paths.root);
    }
}
