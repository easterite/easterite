use serde_json::{json, Value};
use std::fs;
use std::io::{self, Write};
use std::path::{Path, PathBuf};

const SKILLS: &[(&str, &str)] = &[
    ("easterite", include_str!("../../skills/easterite/SKILL.md")),
    ("easterite-audit", include_str!("../../skills/easterite-audit/SKILL.md")),
    ("easterite-reset", include_str!("../../skills/easterite-reset/SKILL.md")),
];
const RULE_MARKER: &str = "POST-EDIT CODE AUDIT (EASTERITE)";
const RULE_TEXT: &str = "\n\nPOST-EDIT CODE AUDIT (EASTERITE).\nAfter editing or creating any code or config file (excluding .easterite/), always run the `easterite` MCP tool `audit_changes` on the touched files before claiming completion.\n";

fn home_dir() -> Result<PathBuf, String> {
    std::env::var_os("USERPROFILE")
        .or_else(|| std::env::var_os("HOME"))
        .map(PathBuf::from)
        .ok_or_else(|| "Could not determine home directory (USERPROFILE/HOME)".to_string())
}

fn upsert_json_mcp(path: &Path, exe: &str, dry_run: bool) -> Result<&'static str, String> {
    let mut root: Value = if path.exists() {
        let raw = fs::read_to_string(path).map_err(|e| format!("read {}: {e}", path.display()))?;
        if raw.trim().is_empty() {
            json!({})
        } else {
            serde_json::from_str(&raw)
                .map_err(|e| format!("invalid JSON in {} (skipped): {e}", path.display()))?
        }
    } else {
        json!({})
    };

    let obj = root
        .as_object_mut()
        .ok_or_else(|| format!("{} is not a JSON object (skipped)", path.display()))?;
    let servers = obj
        .entry("mcpServers")
        .or_insert_with(|| json!({}))
        .as_object_mut()
        .ok_or_else(|| format!("mcpServers in {} is not an object (skipped)", path.display()))?;

    let desired = json!({ "command": exe, "args": ["--mcp"] });
    if servers.get("easterite") == Some(&desired) {
        return Ok("unchanged");
    }
    if dry_run {
        return Ok("would update");
    }
    servers.insert("easterite".to_string(), desired);
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let out = serde_json::to_string_pretty(&root).map_err(|e| e.to_string())?;
    fs::write(path, format!("{out}\n")).map_err(|e| e.to_string())?;
    Ok("updated")
}

fn upsert_codex_toml(path: &Path, exe: &str, dry_run: bool) -> Result<&'static str, String> {
    let existing = if path.exists() {
        fs::read_to_string(path).map_err(|e| e.to_string())?
    } else {
        String::new()
    };
    if existing.contains("[mcp_servers.easterite]") {
        return Ok("unchanged");
    }
    if dry_run {
        return Ok("would update");
    }
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let escaped = exe.replace('\\', "\\\\");
    let block = format!("\n[mcp_servers.easterite]\ncommand = \"{escaped}\"\nargs = [\"--mcp\"]\n");
    fs::write(path, format!("{existing}{block}")).map_err(|e| e.to_string())?;
    Ok("updated")
}

fn upsert_rule_md(path: &Path, dry_run: bool) -> Result<&'static str, String> {
    let existing = if path.exists() {
        fs::read_to_string(path).map_err(|e| e.to_string())?
    } else {
        String::new()
    };
    if existing.to_ascii_uppercase().contains(RULE_MARKER) {
        return Ok("unchanged");
    }
    if dry_run {
        return Ok("would update");
    }
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let next = if existing.is_empty() {
        format!("# Global Rules{RULE_TEXT}")
    } else {
        format!("{}{RULE_TEXT}", existing.trim_end())
    };
    fs::write(path, next).map_err(|e| e.to_string())?;
    Ok("updated")
}

fn upsert_skill(path: &Path, content: &str, dry_run: bool) -> Result<&'static str, String> {
    if path.exists() && fs::read_to_string(path).ok().as_deref() == Some(content) {
        return Ok("unchanged");
    }
    if dry_run {
        return Ok("would update");
    }
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    fs::write(path, content).map_err(|e| e.to_string())?;
    Ok("updated")
}

#[cfg(windows)]
fn upsert_desktop_shortcut(lnk: &Path, exe: &str, dry_run: bool) -> Result<&'static str, String> {
    if lnk.exists() {
        return Ok("unchanged");
    }
    if dry_run {
        return Ok("would update");
    }
    let esc = |s: &str| s.replace('\'', "''");
    let script = format!(
        "$s=(New-Object -ComObject WScript.Shell).CreateShortcut('{}');$s.TargetPath='{}';$s.IconLocation='{},0';$s.Save()",
        esc(&lnk.display().to_string()),
        esc(exe),
        esc(exe)
    );
    let status = std::process::Command::new("powershell")
        .args(["-NoProfile", "-Command", &script])
        .status()
        .map_err(|e| e.to_string())?;
    if !status.success() {
        return Err(format!("powershell exited with {status}"));
    }
    Ok("updated")
}

pub fn init_for_home(home: &Path, exe: &str, dry_run: bool) -> Vec<String> {
    let mut logs = Vec::new();

    let mut run = |label: &str, res: Result<&'static str, String>| match res {
        Ok(status) => logs.push(format!("  [{status}] {label}")),
        Err(err) => logs.push(format!("  [warn] {label}: {err}")),
    };

    // Antigravity / Gemini
    if home.join(".gemini/config").is_dir() {
        let p = home.join(".gemini/config/mcp_config.json");
        run(&p.display().to_string(), upsert_json_mcp(&p, exe, dry_run));
    }
    if home.join(".gemini").is_dir() {
        let p = home.join(".gemini/GEMINI.md");
        run(&p.display().to_string(), upsert_rule_md(&p, dry_run));
    }
    if home.join(".agents").is_dir() {
        for (name, content) in SKILLS {
            let p = home.join(format!(".agents/skills/{name}/SKILL.md"));
            run(&p.display().to_string(), upsert_skill(&p, content, dry_run));
        }
    }

    // Claude Code
    if home.join(".claude.json").is_file() {
        let p = home.join(".claude.json");
        run(&p.display().to_string(), upsert_json_mcp(&p, exe, dry_run));
    }
    if home.join(".claude").is_dir() || home.join(".claude.json").is_file() {
        let p = home.join(".claude/CLAUDE.md");
        run(&p.display().to_string(), upsert_rule_md(&p, dry_run));
    }

    // Codex CLI
    if home.join(".codex").is_dir() {
        let cfg = home.join(".codex/config.toml");
        run(&cfg.display().to_string(), upsert_codex_toml(&cfg, exe, dry_run));
        let agents = home.join(".codex/AGENTS.md");
        run(&agents.display().to_string(), upsert_rule_md(&agents, dry_run));
    }

    // Cursor
    if home.join(".cursor").is_dir() {
        let p = home.join(".cursor/mcp.json");
        run(&p.display().to_string(), upsert_json_mcp(&p, exe, dry_run));
    }

    // Windsurf
    if home.join(".codeium/windsurf").is_dir() {
        let p = home.join(".codeium/windsurf/mcp_config.json");
        run(&p.display().to_string(), upsert_json_mcp(&p, exe, dry_run));
    }

    #[cfg(windows)]
    if home.join("Desktop").is_dir() {
        let lnk = home.join("Desktop/Easterite.lnk");
        run(&lnk.display().to_string(), upsert_desktop_shortcut(&lnk, exe, dry_run));
    }

    logs
}

pub fn run_cli(args: &[String]) {
    let dry_run = args.iter().any(|a| a == "--dry-run");
    let yes = args.iter().any(|a| a == "--yes" || a == "-y");

    let home = match home_dir() {
        Ok(h) => h,
        Err(e) => {
            eprintln!("easterite init: {e}");
            std::process::exit(1);
        }
    };
    let exe = std::env::current_exe()
        .map(|p| p.to_string_lossy().into_owned())
        .unwrap_or_else(|_| "easterite".to_string());

    if dry_run {
        println!("easterite init (dry-run):");
        for line in init_for_home(&home, &exe, true) {
            println!("{line}");
        }
        return;
    }

    if !yes {
        println!("easterite init preview:");
        for line in init_for_home(&home, &exe, true) {
            println!("{line}");
        }
        print!("Apply these changes? [y/N]: ");
        let _ = io::stdout().flush();
        let mut input = String::new();
        if io::stdin().read_line(&mut input).is_err()
            || !matches!(input.trim().to_ascii_lowercase().as_str(), "y" | "yes")
        {
            println!("Aborted.");
            return;
        }
    }

    for line in init_for_home(&home, &exe, false) {
        println!("{line}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    #[test]
    fn init_is_idempotent_and_fails_closed_on_bad_json() {
        let nanos = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let home = std::env::temp_dir().join(format!("easterite_init_{nanos}"));
        fs::create_dir_all(home.join(".gemini/config")).unwrap();
        fs::create_dir_all(home.join(".codex")).unwrap();
        fs::create_dir_all(home.join(".cursor")).unwrap();

        // Corrupt JSON in .cursor/mcp.json must NOT be overwritten
        fs::write(home.join(".cursor/mcp.json"), "{broken json").unwrap();
        fs::write(
            home.join(".gemini/config/mcp_config.json"),
            r#"{"mcpServers":{"other":{"command":"x"}}}"#,
        )
        .unwrap();

        // Dry-run leaves files untouched
        let dry = init_for_home(&home, "easterite.exe", true);
        assert!(dry.iter().any(|l| l.contains("would update")));
        assert!(!home.join(".gemini/GEMINI.md").exists());

        // Apply
        let first = init_for_home(&home, "easterite.exe", false);
        assert!(first.iter().any(|l| l.contains("[warn]") && l.contains("mcp.json")));
        assert_eq!(
            fs::read_to_string(home.join(".cursor/mcp.json")).unwrap(),
            "{broken json"
        );

        let gemini_cfg: Value = serde_json::from_str(
            &fs::read_to_string(home.join(".gemini/config/mcp_config.json")).unwrap(),
        )
        .unwrap();
        assert!(gemini_cfg["mcpServers"]["other"].is_object());
        assert_eq!(gemini_cfg["mcpServers"]["easterite"]["command"], "easterite.exe");

        // Second run is 100% idempotent
        let second = init_for_home(&home, "easterite.exe", false);
        assert!(second
            .iter()
            .filter(|l| !l.contains("[warn]"))
            .all(|l| l.contains("[unchanged]")));

        let _ = fs::remove_dir_all(home);
    }
}
