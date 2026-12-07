---
name: easterite
description: Mandatory post-edit code audit via Easterite MCP (`audit_changes`). Use after editing or creating source files (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.py`, `.rs`, `.go`, or other code files) before claiming completion.
---

# Easterite Post-Edit Gate

After your final edit to source files, call `easterite` MCP `audit_changes`:
- `repo_path`: absolute repo root
- `changed_files`: repo-relative paths of all edited/created files
- `summary` *(optional)*: 1-line note of what changed (for multi-agent handoff)
- `agent` *(optional)*: agent name (`antigravity`, `claude`, `codex`)

Do NOT claim completion until you process every non-empty field in the response:
1. `secrets` → remove/externalize the flagged literal (use `masked_preview`, never echo raw values) and re-run `audit_changes`.
2. `cycles` → break the circular import or report the exact cycle paths.
3. `duplicates` → deduplicate or report `file_a:start_a-end_a`, `file_b:start_b-end_b`, and `similarity`.
4. `blast_radius.hop_1` / `hop_2` / `unresolved` → verify impacted callers against your change; if `unresolved` is non-empty, state that blast radius may be incomplete.
