use ignore::WalkBuilder;
use regex::Regex;
use serde::Serialize;
use std::collections::{BTreeSet, HashMap, HashSet, VecDeque};
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::sync::OnceLock;

const MAX_GRAPH_NODES: usize = 120;
const SKIP_DIRS: &[&str] = &[
    ".git",
    "node_modules",
    "dist",
    "build",
    "target",
    ".easterite",
    ".agents",
    ".claude",
    ".gemini",
    ".codex",
    "vendor",
    "__pycache__",
    ".venv",
    "venv",
];
const STATIC_ASSET_EXTS: &[&str] = &[
    "css", "scss", "less", "svg", "png", "jpg", "jpeg", "webp", "gif", "ico", "woff", "woff2",
    "ttf", "otf", "eot", "mp3", "wav", "ogg", "mp4", "webm", "lottie", "json", "wasm", "pdf",
];

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct UnresolvedImport {
    pub file: String,
    pub spec: String,
    pub reason: String,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct BlastRadiusReport {
    pub changed_files: Vec<String>,
    pub graph_supported: bool,
    pub hop_1: Vec<String>,
    pub hop_2: Vec<String>,
    pub edges: Vec<[String; 2]>,
    pub total_impacted: usize,
    pub truncated: bool,
    pub unresolved: Vec<UnresolvedImport>,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct FolderMap {
    pub folders: Vec<String>,
    pub edges: Vec<(String, String)>,
}

pub struct RepoGraph {
    pub contents: Vec<(String, String)>,
    pub fwd_adj: HashMap<String, Vec<String>>,
}

fn js_import_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| {
        Regex::new(r#"(?:import\s+(?:[^'"]*\s+from\s+)?|require\s*\(\s*|import\s*\(\s*)['"]([^'"]+)['"]"#)
            .expect("valid js import regex")
    })
}

fn js_dynamic_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| {
        Regex::new(r#"(?:^|[^\w.])(?:import|require)\s*\(\s*([^'"\s\)]+)"#)
            .expect("valid js dynamic regex")
    })
}

fn py_import_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| {
        Regex::new(r#"(?m)^\s*from\s+(\.+[\w.]*)\s+import\b"#).expect("valid py import regex")
    })
}

fn rs_mod_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r#"(?m)^\s*(?:pub\s+)?mod\s+([A-Za-z0-9_]+)\s*;"#).unwrap())
}

fn go_single_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| {
        Regex::new(r#"(?m)^\s*import\s+(?:[A-Za-z_.\w]*\s+)?"([^"]+)""#).unwrap()
    })
}

fn go_block_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r#"(?s)\bimport\s*\((.*?)\)"#).unwrap())
}

fn go_quoted_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r#""([^"]+)""#).unwrap())
}

fn c_include_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r#"(?m)^\s*#\s*include\s+"([^"]+)""#).unwrap())
}

fn php_require_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| {
        Regex::new(r#"\b(?:require|require_once|include|include_once)\s*(?:\(\s*)?['"]([^'"]+)['"]"#)
            .unwrap()
    })
}

fn ruby_rel_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r#"\brequire_relative\s*(?:\(\s*)?['"]([^'"]+)['"]"#).unwrap())
}

fn lua_require_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r#"\brequire\s*(?:\(\s*)?['"]([^'"]+)['"]"#).unwrap())
}

fn normalize_rel(p: &Path) -> String {
    p.components()
        .filter_map(|c| match c {
            Component::Normal(s) => Some(s.to_string_lossy().into_owned()),
            _ => None,
        })
        .collect::<Vec<_>>()
        .join("/")
}

fn clean_join(base_dir: &str, rel_target: &str) -> String {
    let mut parts: Vec<String> = if base_dir.is_empty() {
        Vec::new()
    } else {
        base_dir.split('/').map(|s| s.to_string()).collect()
    };
    for seg in rel_target.split('/') {
        match seg {
            "" | "." => {}
            ".." => {
                parts.pop();
            }
            s => parts.push(s.to_string()),
        }
    }
    parts.join("/")
}

fn is_graph_ext(ext: &str) -> bool {
    matches!(
        ext,
        "js" | "jsx"
            | "ts"
            | "tsx"
            | "mjs"
            | "cjs"
            | "vue"
            | "svelte"
            | "astro"
            | "py"
            | "rs"
            | "go"
            | "c"
            | "cpp"
            | "h"
            | "hpp"
            | "php"
            | "rb"
            | "lua"
            | "luau"
    )
}

fn is_source_file(path: &Path) -> bool {
    path.extension().and_then(|e| e.to_str()).is_some_and(|ext| {
        is_graph_ext(ext)
            || matches!(
                ext,
                "java"
                    | "kt"
                    | "cs"
                    | "swift"
                    | "dart"
                    | "sh"
                    | "ps1"
                    | "sql"
                    | "scala"
                    | "ex"
                    | "exs"
                    | "zig"
            )
    })
}

fn is_static_asset(spec: &str) -> bool {
    let clean = spec.split(['?', '#']).next().unwrap_or(spec);
    Path::new(clean)
        .extension()
        .and_then(|e| e.to_str())
        .is_some_and(|ext| STATIC_ASSET_EXTS.contains(&ext.to_ascii_lowercase().as_str()))
}

fn parent_dir(rel_file: &str) -> &str {
    rel_file.rsplit_once('/').map(|(d, _)| d).unwrap_or("")
}

fn resolve_js_target(
    from_file: &str,
    spec: &str,
    known: &HashSet<String>,
) -> Result<String, String> {
    let clean = spec.split(['?', '#']).next().unwrap_or(spec);
    let base = clean_join(parent_dir(from_file), clean);
    let candidates = [
        base.clone(),
        format!("{base}.ts"),
        format!("{base}.tsx"),
        format!("{base}.js"),
        format!("{base}.jsx"),
        format!("{base}.mjs"),
        format!("{base}.cjs"),
        format!("{base}/index.ts"),
        format!("{base}/index.tsx"),
        format!("{base}/index.js"),
        format!("{base}/index.jsx"),
    ];
    candidates
        .into_iter()
        .find(|c| known.contains(c))
        .ok_or(base)
}

fn resolve_py_relative(
    from_file: &str,
    spec: &str,
    known: &HashSet<String>,
) -> Result<String, String> {
    let dots = spec.chars().take_while(|&c| c == '.').count();
    let rest = &spec[dots..];
    let mut dir_parts: Vec<&str> = from_file
        .rsplit_once('/')
        .map(|(d, _)| d.split('/').collect())
        .unwrap_or_default();
    for _ in 1..dots {
        dir_parts.pop();
    }
    if !rest.is_empty() {
        dir_parts.extend(rest.split('.'));
    }
    let base = dir_parts.join("/");
    [format!("{base}.py"), format!("{base}/__init__.py")]
        .into_iter()
        .find(|c| known.contains(c))
        .ok_or_else(|| format!("{base}.py"))
}

fn resolve_rs_mod(from_file: &str, mod_name: &str, known: &HashSet<String>) -> Option<String> {
    let parent = parent_dir(from_file);
    let prefix = if parent.is_empty() {
        mod_name.to_string()
    } else {
        format!("{parent}/{mod_name}")
    };
    [format!("{prefix}.rs"), format!("{prefix}/mod.rs")]
        .into_iter()
        .find(|c| known.contains(c))
}

fn read_go_module(repo_path: &Path) -> Option<String> {
    let raw = fs::read_to_string(repo_path.join("go.mod")).ok()?;
    raw.lines()
        .find_map(|l| l.trim().strip_prefix("module "))
        .map(|m| m.trim().to_string())
}

pub fn collect_repo_files(repo_path: &Path) -> Vec<String> {
    let mut builder = WalkBuilder::new(repo_path);
    builder.filter_entry(|entry| {
        let name = entry.file_name().to_string_lossy();
        !(entry.file_type().is_some_and(|ft| ft.is_dir()) && SKIP_DIRS.contains(&name.as_ref()))
    });

    let mut files = Vec::new();
    for entry in builder.build().flatten() {
        if entry.file_type().is_some_and(|ft| ft.is_file()) && is_source_file(entry.path()) {
            if let Ok(rel) = entry.path().strip_prefix(repo_path) {
                files.push(normalize_rel(rel));
            }
        }
    }
    files.sort();
    files
}

pub fn analyze_blast_radius(
    repo_path: &Path,
    changed_files: &[String],
) -> (BlastRadiusReport, RepoGraph) {
    let files = collect_repo_files(repo_path);
    let known: HashSet<String> = files.iter().cloned().collect();
    let go_module = read_go_module(repo_path);
    let mut fwd_adj: HashMap<String, Vec<String>> = HashMap::new();
    let mut rev_adj: HashMap<String, Vec<String>> = HashMap::new();
    let mut unresolved = Vec::new();
    let mut contents = Vec::with_capacity(files.len());

    for file in &files {
        let Ok(content) = fs::read_to_string(repo_path.join(file)) else {
            continue;
        };
        let ext = Path::new(file).extension().and_then(|e| e.to_str()).unwrap_or("");

        let mut add_edge = |target: String| {
            fwd_adj.entry(file.clone()).or_default().push(target.clone());
            rev_adj.entry(target).or_default().push(file.clone());
        };

        match ext {
            "js" | "jsx" | "ts" | "tsx" | "mjs" | "cjs" | "vue" | "svelte" | "astro" => {
                for caps in js_import_re().captures_iter(&content) {
                    let spec = &caps[1];
                    if !spec.starts_with('.') {
                        continue;
                    }
                    match resolve_js_target(file, spec, &known) {
                        Ok(target) => add_edge(target),
                        Err(expected) if !is_static_asset(spec) => {
                            unresolved.push(UnresolvedImport {
                                file: file.clone(),
                                spec: spec.to_string(),
                                reason: format!("target not found: {expected}"),
                            });
                        }
                        Err(_) => {}
                    }
                }
                for caps in js_dynamic_re().captures_iter(&content) {
                    unresolved.push(UnresolvedImport {
                        file: file.clone(),
                        spec: caps[1].to_string(),
                        reason: "dynamic import (cannot trace statically)".to_string(),
                    });
                }
            }
            "py" => {
                for caps in py_import_re().captures_iter(&content) {
                    let spec = &caps[1];
                    match resolve_py_relative(file, spec, &known) {
                        Ok(target) => add_edge(target),
                        Err(expected) => unresolved.push(UnresolvedImport {
                            file: file.clone(),
                            spec: spec.to_string(),
                            reason: format!("target not found: {expected}"),
                        }),
                    }
                }
            }
            "rs" => {
                for caps in rs_mod_re().captures_iter(&content) {
                    if let Some(target) = resolve_rs_mod(file, &caps[1], &known) {
                        add_edge(target);
                    }
                }
            }
            "go" => {
                if let Some(ref module) = go_module {
                    let prefix = format!("{module}/");
                    let mut specs: Vec<&str> = go_single_re()
                        .captures_iter(&content)
                        .map(|c| c.get(1).unwrap().as_str())
                        .collect();
                    for blk in go_block_re().captures_iter(&content) {
                        for q in go_quoted_re().captures_iter(blk.get(1).unwrap().as_str()) {
                            specs.push(q.get(1).unwrap().as_str());
                        }
                    }
                    for spec in specs {
                        if let Some(sub) = spec.strip_prefix(&prefix) {
                            for candidate in &files {
                                if candidate.ends_with(".go")
                                    && !candidate.ends_with("_test.go")
                                    && candidate.rsplit_once('/').map(|(d, _)| d) == Some(sub)
                                {
                                    add_edge(candidate.clone());
                                }
                            }
                        }
                    }
                }
            }
            "c" | "cpp" | "h" | "hpp" => {
                for caps in c_include_re().captures_iter(&content) {
                    let spec = &caps[1];
                    let rel = clean_join(parent_dir(file), spec);
                    if let Some(t) = [rel, clean_join("", spec)].into_iter().find(|c| known.contains(c)) {
                        add_edge(t);
                    }
                }
            }
            "php" => {
                for caps in php_require_re().captures_iter(&content) {
                    let rel = clean_join(parent_dir(file), &caps[1]);
                    if known.contains(&rel) {
                        add_edge(rel);
                    }
                }
            }
            "rb" => {
                for caps in ruby_rel_re().captures_iter(&content) {
                    let base = clean_join(parent_dir(file), &caps[1]);
                    if let Some(t) = [base.clone(), format!("{base}.rb")].into_iter().find(|c| known.contains(c)) {
                        add_edge(t);
                    }
                }
            }
            "lua" | "luau" => {
                for caps in lua_require_re().captures_iter(&content) {
                    let norm = caps[1].replace('.', "/");
                    let rel = clean_join(parent_dir(file), &norm);
                    let candidates = [
                        format!("{norm}.lua"),
                        format!("{norm}.luau"),
                        format!("{norm}/init.lua"),
                        format!("{rel}.lua"),
                        format!("{rel}.luau"),
                    ];
                    if let Some(t) = candidates.into_iter().find(|c| known.contains(c)) {
                        add_edge(t);
                    }
                }
            }
            _ => {}
        }

        contents.push((file.clone(), content));
    }

    let normalized_changed: Vec<String> = changed_files
        .iter()
        .map(|p| {
            let pb = PathBuf::from(p);
            let rel = pb.strip_prefix(repo_path).unwrap_or(&pb);
            normalize_rel(rel)
        })
        .collect();

    let graph_supported = normalized_changed.is_empty()
        || normalized_changed.iter().any(|f| {
            Path::new(f)
                .extension()
                .and_then(|e| e.to_str())
                .is_some_and(is_graph_ext)
        });

    let mut visited: HashSet<String> = normalized_changed.iter().cloned().collect();
    let mut queue: VecDeque<(String, usize)> = normalized_changed
        .iter()
        .cloned()
        .map(|f| (f, 0))
        .collect();

    let mut hop_1 = Vec::new();
    let mut hop_2 = Vec::new();
    let mut total_impacted = 0usize;

    while let Some((node, dist)) = queue.pop_front() {
        if let Some(importers) = rev_adj.get(&node) {
            for imp in importers {
                if visited.insert(imp.clone()) {
                    let next_dist = dist + 1;
                    total_impacted += 1;
                    if next_dist == 1 {
                        hop_1.push(imp.clone());
                    } else if next_dist == 2 {
                        hop_2.push(imp.clone());
                    }
                    queue.push_back((imp.clone(), next_dist));
                }
            }
        }
    }

    hop_1.sort();
    hop_2.sort();
    let mut truncated = false;
    let remaining = MAX_GRAPH_NODES.saturating_sub(normalized_changed.len());
    if hop_1.len() + hop_2.len() > remaining {
        truncated = true;
        hop_1.truncate(remaining);
        let left = remaining.saturating_sub(hop_1.len());
        hop_2.truncate(left);
    }

    let kept: HashSet<&str> = normalized_changed
        .iter()
        .chain(hop_1.iter())
        .chain(hop_2.iter())
        .map(String::as_str)
        .collect();
    let mut edge_set: BTreeSet<[String; 2]> = BTreeSet::new();
    for &target in &kept {
        if let Some(importers) = rev_adj.get(target) {
            for imp in importers {
                if kept.contains(imp.as_str()) {
                    edge_set.insert([imp.clone(), target.to_string()]);
                }
            }
        }
    }
    let edges: Vec<[String; 2]> = edge_set.into_iter().collect();

    (
        BlastRadiusReport {
            changed_files: normalized_changed,
            graph_supported,
            hop_1,
            hop_2,
            edges,
            total_impacted,
            truncated,
            unresolved,
        },
        RepoGraph { contents, fwd_adj },
    )
}

fn folder_bucket(rel_file: &str) -> String {
    let dir = parent_dir(rel_file);
    if dir.is_empty() {
        return ".".to_string();
    }
    let mut segs = dir.split('/');
    match (segs.next(), segs.next()) {
        (Some(a), Some(b)) => format!("{a}/{b}"),
        (Some(a), None) => a.to_string(),
        _ => ".".to_string(),
    }
}

pub fn build_folder_map(repo_path: &Path) -> FolderMap {
    let (_, graph) = analyze_blast_radius(repo_path, &[]);
    let mut folders = BTreeSet::new();
    let mut edges = BTreeSet::new();

    for (from_file, targets) in &graph.fwd_adj {
        let from_dir = folder_bucket(from_file);
        for target in targets {
            let to_dir = folder_bucket(target);
            if from_dir != to_dir {
                folders.insert(from_dir.clone());
                folders.insert(to_dir.clone());
                edges.insert((from_dir.clone(), to_dir));
            }
        }
    }

    FolderMap {
        folders: folders.into_iter().collect(),
        edges: edges.into_iter().collect(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn make_temp_repo(name: &str) -> PathBuf {
        let nanos = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let dir = std::env::temp_dir().join(format!("easterite_{name}_{nanos}"));
        fs::create_dir_all(dir.join("src")).unwrap();
        dir
    }

    #[test]
    fn computes_reverse_bfs_and_reports_dynamic_imports() {
        let repo = make_temp_repo("graph_bfs");
        fs::write(repo.join("src/c.ts"), "export const x = 1;").unwrap();
        fs::write(repo.join("src/b.ts"), r#"import { x } from "./c";"#).unwrap();
        fs::write(
            repo.join("src/a.ts"),
            "import './b';\nimport './missing';\nimport './styles.css';\nimport './rain.mp3';\nimport './anim.lottie?url';\nconst mod = import(dynamicPath);",
        )
        .unwrap();

        let (report, _graph) = analyze_blast_radius(&repo, &["src/c.ts".to_string()]);
        assert!(report.graph_supported);
        assert_eq!(report.hop_1, vec!["src/b.ts"]);
        assert_eq!(report.hop_2, vec!["src/a.ts"]);
        assert_eq!(
            report.edges,
            vec![
                ["src/a.ts".to_string(), "src/b.ts".to_string()],
                ["src/b.ts".to_string(), "src/c.ts".to_string()],
            ]
        );
        assert_eq!(report.total_impacted, 2);
        assert!(report
            .unresolved
            .iter()
            .any(|u| u.file == "src/a.ts" && u.reason.starts_with("dynamic import")));
        assert!(report
            .unresolved
            .iter()
            .any(|u| u.file == "src/a.ts" && u.reason == "target not found: src/missing"));
        assert!(!report.unresolved.iter().any(|u| u.spec == "./styles.css"));
        assert!(!report.unresolved.iter().any(|u| u.spec == "./rain.mp3"));
        assert!(!report.unresolved.iter().any(|u| u.spec == "./anim.lottie?url"));

        let _ = fs::remove_dir_all(repo);
    }

    #[test]
    fn resolves_go_module_imports() {
        let repo = make_temp_repo("go_mod");
        fs::create_dir_all(repo.join("internal/auth")).unwrap();
        fs::write(repo.join("go.mod"), "module example.com/app\n\ngo 1.22\n").unwrap();
        fs::write(repo.join("internal/auth/token.go"), "package auth\n").unwrap();
        fs::write(
            repo.join("main.go"),
            "package main\nimport (\n\t\"fmt\"\n\t\"example.com/app/internal/auth\"\n)\n",
        )
        .unwrap();

        let (report, _graph) =
            analyze_blast_radius(&repo, &["internal/auth/token.go".to_string()]);
        assert_eq!(report.hop_1, vec!["main.go"]);

        let _ = fs::remove_dir_all(repo);
    }

    #[test]
    fn resolves_c_ruby_lua_and_flags_unsupported_graph_type() {
        let repo = make_temp_repo("polyglot");
        fs::write(repo.join("src/util.h"), "#pragma once\n").unwrap();
        fs::write(repo.join("src/main.c"), "#include \"util.h\"\n").unwrap();
        fs::write(repo.join("src/helper.rb"), "def hi; end\n").unwrap();
        fs::write(repo.join("src/app.rb"), "require_relative 'helper'\n").unwrap();
        fs::write(repo.join("src/mod.lua"), "return {}\n").unwrap();
        fs::write(repo.join("src/init.lua"), "local m = require('src.mod')\n").unwrap();
        fs::write(repo.join("src/schema.sql"), "SELECT 1;\n").unwrap();

        assert_eq!(analyze_blast_radius(&repo, &["src/util.h".into()]).0.hop_1, vec!["src/main.c"]);
        assert_eq!(analyze_blast_radius(&repo, &["src/helper.rb".into()]).0.hop_1, vec!["src/app.rb"]);
        assert_eq!(analyze_blast_radius(&repo, &["src/mod.lua".into()]).0.hop_1, vec!["src/init.lua"]);
        assert!(!analyze_blast_radius(&repo, &["src/schema.sql".into()]).0.graph_supported);

        let _ = fs::remove_dir_all(repo);
    }

    #[test]
    fn builds_deduped_folder_map() {
        let repo = make_temp_repo("folder_map");
        fs::create_dir_all(repo.join("routes")).unwrap();
        fs::create_dir_all(repo.join("config")).unwrap();
        fs::write(repo.join("config/db.js"), "export const db = 1;").unwrap();
        fs::write(repo.join("routes/a.js"), r#"import { db } from "../config/db";"#).unwrap();
        fs::write(repo.join("routes/b.js"), r#"import { db } from "../config/db";"#).unwrap();

        let map = build_folder_map(&repo);
        assert_eq!(map.folders, vec!["config", "routes"]);
        assert_eq!(map.edges, vec![("routes".into(), "config".into())]);

        let _ = fs::remove_dir_all(repo);
    }
}
