<table>
  <tr>
    <td width="136" align="center">
      <img src="assets/easterite.svg" width="96" alt="Easterite" />
    </td>
    <td>
      <h1>Easterite</h1>
      <p>Get a receipt for every file your AI agent edits. Checks for secrets, circular imports, near-duplicates, and 2-hop callers (<code>MCP</code> + <code>Tauri</code>).</p>
      <p>
        <a href="https://github.com/easterite/easterite/actions/workflows/test.yml"><img src="https://github.com/easterite/easterite/actions/workflows/test.yml/badge.svg" alt="CI" /></a>
        <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg?style=flat-square" alt="license" /></a>
        <a href="https://github.com/easterite"><img src="https://img.shields.io/badge/author-easterite-blue.svg?style=flat-square" alt="author" /></a>
      </p>
    </td>
  </tr>
</table>

Easterite runs right after an AI edits code, checks the live working tree, and saves a receipt to `.easterite/runs.jsonl`.
## Website

<a href="https://easterite.pages.dev"><img src="assets/easterite.svg" width="100" alt="Easterite Website" /></a>

## What it checks

Every `audit_changes` run checks the edited files and logs:

- **Secrets:** High-entropy string literals with masked previews (raw values are not written to logs).
- **Circular imports:** Dependency cycles across source files.
- **Near-duplicates:** Repeated or lightly renamed code blocks (`>= 80%` token-shingle similarity).
- **2-hop blast radius:** Which files import your changes (`hop_1`), which files import those (`hop_2`), `[caller, target]` edges, and a folder-level map.

## How it works

Easterite is a single binary with three modes:

- `easterite` — opens the desktop receipt viewer and blast-radius graph.
- `easterite --mcp` — runs the stdio MCP server (`audit_changes`) for AI agents.
- `easterite init --yes` — sets up the MCP server, rules, and skills for Antigravity/Gemini, Claude Code, Codex CLI, Cursor, and Windsurf (where installed).

## Install

Installs the MCP server, rules, skills and the desktop viewer instantly (same commands as [easterite.pages.dev/download](https://easterite.pages.dev/download)):

**Windows (PowerShell) — tested:**
```powershell
irm https://easterite.pages.dev/install.ps1 | iex
```
**Prefer GitHub?**
```powershell
irm https://raw.githubusercontent.com/easterite/easterite/main/install.ps1 | iex
```

**macOS / Linux (`bash`/`zsh`) — not yet tested:**
```bash
curl -fsSL https://easterite.pages.dev/install.sh | sh
```
**Prefer GitHub?**
```bash
curl -fsSL https://raw.githubusercontent.com/easterite/easterite/main/install.sh | sh
```

If the binary is already running (e.g. your IDE has `easterite --mcp` open), close it first — Windows can't overwrite a running `.exe`.

Once installed, your AI agent calls `audit_changes` after edits, and on Windows a Desktop shortcut (`Easterite`) is created for the desktop viewer.

## Skills

- `/easterite` — Post-edit gate that runs `audit_changes` and handles any flagged secrets, cycles, duplicates, or impacted callers.
- `/easterite-audit` — Reads up to the last 20 receipts in `.easterite/runs.jsonl` plus `git status` when resuming or switching agents.
- `/easterite-reset` — Clears `.easterite/runs.jsonl` in the current repo when asked.

## Desktop viewer

1. Launch `easterite` (or `easterite.exe`).
2. Click **Open Folder** and pick any repository.
3. Click any run in the sidebar, drag nodes in the **Impact** graph, switch to **Folders** for a folder map, or click any flagged issue to copy its location.

## Build from source

```bash
npm install
cargo test --manifest-path src-tauri/Cargo.toml
npm run tauri build -- --no-bundle
```


## License

[Apache-2.0](LICENSE)
