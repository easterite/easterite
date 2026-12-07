#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod init;
mod math;

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::fs::{self, OpenOptions};
use std::io::{self, BufRead, Write};
use std::path::{Path, PathBuf};
use std::time::{Instant, SystemTime, UNIX_EPOCH};

#[derive(Debug, Deserialize)]
struct JsonRpcReq {
    #[allow(dead_code)]
    jsonrpc: Option<String>,
    id: Option<Value>,
    method: String,
    #[serde(default)]
    params: Value,
}

#[derive(Debug, Deserialize)]
struct AuditArgs {
    repo_path: String,
    changed_files: Vec<String>,
    #[serde(default)]
    summary: Option<String>,
    #[serde(default)]
    agent: Option<String>,
}

#[derive(Debug, Serialize)]
struct AuditSnapshot {
    timestamp_unix: u64,
    duration_ms: u128,
    #[serde(skip_serializing_if = "Option::is_none")]
    summary: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    agent: Option<String>,
    blast_radius: math::graph::BlastRadiusReport,
    cycles: Vec<Vec<String>>,
    duplicates: Vec<math::duplicates::DuplicateFinding>,
    secrets: Vec<math::secrets::SecretFinding>,
}

fn clean_opt(s: Option<String>, max_chars: usize) -> Option<String> {
    let trimmed = s?.trim().to_string();
    if trimmed.is_empty() {
        return None;
    }
    Some(trimmed.chars().take(max_chars).collect())
}

fn run_audit(args: AuditArgs) -> Result<AuditSnapshot, String> {
    let start = Instant::now();
    let repo = PathBuf::from(&args.repo_path);
    if !repo.is_dir() {
        return Err(format!("repo_path does not exist: {}", args.repo_path));
    }

    let (blast_radius, graph) = math::graph::analyze_blast_radius(&repo, &args.changed_files);
    let cycles = math::cycles::find_cycles(&graph.fwd_adj);
    let duplicates = math::duplicates::find_duplicates(&graph.contents, &blast_radius.changed_files);
    let secrets = math::secrets::scan_files(&repo, &graph.contents, &blast_radius.changed_files);

    let timestamp_unix = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);

    let snapshot = AuditSnapshot {
        timestamp_unix,
        duration_ms: start.elapsed().as_millis(),
        summary: clean_opt(args.summary, 200),
        agent: clean_opt(args.agent, 40),
        blast_radius,
        cycles,
        duplicates,
        secrets,
    };

    append_run_log(&repo, &snapshot)?;
    Ok(snapshot)
}

fn append_run_log(repo: &Path, snapshot: &AuditSnapshot) -> Result<(), String> {
    let dir = repo.join(".easterite");
    fs::create_dir_all(&dir).map_err(|e| format!("failed to create .easterite: {e}"))?;
    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(dir.join("runs.jsonl"))
        .map_err(|e| format!("failed to open runs.jsonl: {e}"))?;
    let line = serde_json::to_string(snapshot).map_err(|e| format!("serialize error: {e}"))?;
    writeln!(file, "{line}").map_err(|e| format!("write error: {e}"))?;
    Ok(())
}

#[tauri::command]
fn read_runs(repo_path: String) -> Result<Vec<Value>, String> {
    let repo = PathBuf::from(&repo_path);
    if !repo.is_dir() {
        return Err(format!("Folder does not exist: {repo_path}"));
    }
    let log_path = repo.join(".easterite/runs.jsonl");
    if !log_path.is_file() {
        return Ok(Vec::new());
    }
    let raw = fs::read_to_string(&log_path).map_err(|e| format!("read runs.jsonl: {e}"))?;
    let mut runs: Vec<Value> = raw
        .lines()
        .filter(|l| !l.trim().is_empty())
        .filter_map(|l| serde_json::from_str::<Value>(l).ok())
        .collect();
    runs.reverse();
    Ok(runs)
}

#[tauri::command]
fn read_folder_map(repo_path: String) -> Result<math::graph::FolderMap, String> {
    let repo = PathBuf::from(&repo_path);
    if !repo.is_dir() {
        return Err(format!("Folder does not exist: {repo_path}"));
    }
    Ok(math::graph::build_folder_map(&repo))
}

fn handle_request(line: &str) -> Option<Value> {
    let req: JsonRpcReq = match serde_json::from_str(line) {
        Ok(r) => r,
        Err(e) => {
            return Some(json!({
                "jsonrpc": "2.0",
                "id": Value::Null,
                "error": { "code": -32700, "message": format!("Parse error: {e}") }
            }));
        }
    };

    // Notifications (no id) do not receive a JSON-RPC response.
    let id = req.id?;

    let result = match req.method.as_str() {
        "initialize" => Ok(json!({
            "protocolVersion": "2024-11-05",
            "capabilities": { "tools": {} },
            "serverInfo": { "name": "easterite", "version": env!("CARGO_PKG_VERSION") }
        })),
        "ping" => Ok(json!({})),
        "tools/list" => Ok(json!({
            "tools": [{
                "name": "audit_changes",
                "description": "Compute blast radius, circular imports, near-duplicate blocks, and masked secret warnings.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "repo_path": { "type": "string" },
                        "changed_files": {
                            "type": "array",
                            "items": { "type": "string" }
                        },
                        "summary": { "type": "string", "description": "Optional 1-line note of what changed." },
                        "agent": { "type": "string", "description": "Optional agent name (e.g. antigravity, claude, codex)." }
                    },
                    "required": ["repo_path", "changed_files"]
                }
            }]
        })),
        "tools/call" => {
            let name = req.params.get("name").and_then(|v| v.as_str()).unwrap_or("");
            if name != "audit_changes" {
                Err((-32602, format!("Unknown tool: {name}")))
            } else {
                let raw_args = req.params.get("arguments").cloned().unwrap_or(Value::Null);
                match serde_json::from_value::<AuditArgs>(raw_args)
                    .map_err(|e| (-32602, e.to_string()))
                    .and_then(|a| run_audit(a).map_err(|e| (-32000, e)))
                {
                    Ok(snapshot) => {
                        let text = serde_json::to_string(&snapshot).unwrap_or_default();
                        Ok(json!({
                            "content": [{ "type": "text", "text": text }]
                        }))
                    }
                    Err((code, msg)) => Err((code, msg)),
                }
            }
        }
        _ => Err((-32601, format!("Method not found: {}", req.method))),
    };

    Some(match result {
        Ok(res) => json!({ "jsonrpc": "2.0", "id": id, "result": res }),
        Err((code, message)) => json!({
            "jsonrpc": "2.0",
            "id": id,
            "error": { "code": code, "message": message }
        }),
    })
}

fn run_mcp_stdio() {
    let stdin = io::stdin();
    let mut stdout = io::stdout();

    for line in stdin.lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() {
            continue;
        }
        if let Some(resp) = handle_request(&line) {
            if let Ok(out) = serde_json::to_string(&resp) {
                let _ = writeln!(stdout, "{out}");
                let _ = stdout.flush();
            }
        }
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--mcp") {
        run_mcp_stdio();
    } else if args.get(1).is_some_and(|a| a == "init") {
        init::run_cli(&args[2..]);
    } else {
        tauri::Builder::default()
            .plugin(tauri_plugin_dialog::init())
            .invoke_handler(tauri::generate_handler![read_runs, read_folder_map])
            .run(tauri::generate_context!())
            .expect("error while running Easterite viewer");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mcp_roundtrip_and_masked_runs_jsonl() {
        let init =
            handle_request(r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#)
                .unwrap();
        assert_eq!(init["result"]["serverInfo"]["name"], "easterite");

        let list = handle_request(r#"{"jsonrpc":"2.0","id":2,"method":"tools/list"}"#).unwrap();
        assert_eq!(list["result"]["tools"][0]["name"], "audit_changes");

        let nanos = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let repo = std::env::temp_dir().join(format!("easterite_mcp_{nanos}"));
        fs::create_dir_all(repo.join("src")).unwrap();
        let raw_secret = ["sk_live_", "9f8a7b6c", "5d4e3f2a", "1b0c9d8e"].concat();
        fs::write(
            repo.join("src/secret.ts"),
            format!(r#"export const k = "{raw_secret}";"#),
        )
        .unwrap();
        fs::write(repo.join("src/app.ts"), r#"import { k } from "./secret";"#).unwrap();

        let call_req = json!({
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {
                "name": "audit_changes",
                "arguments": {
                    "repo_path": repo.to_string_lossy(),
                    "changed_files": ["src/secret.ts"],
                    "summary": "Added test key",
                    "agent": "codex"
                }
            }
        });
        let call_resp = handle_request(&call_req.to_string()).unwrap();
        let text = call_resp["result"]["content"][0]["text"].as_str().unwrap();
        assert!(text.contains("src/app.ts"));
        assert!(text.contains("sk_l****9d8e"));
        assert!(text.contains("Added test key"));
        assert!(text.contains("codex"));
        assert!(!text.contains(&raw_secret));

        let log = fs::read_to_string(repo.join(".easterite/runs.jsonl")).unwrap();
        assert!(!log.contains(&raw_secret));
        assert!(log.contains("sk_l****9d8e"));

        let runs = read_runs(repo.to_string_lossy().into_owned()).unwrap();
        assert_eq!(runs.len(), 1);

        let _ = fs::remove_dir_all(repo);
    }
}
