---
name: easterite
description: >
  Mandatory post-edit code audit via Easterite MCP (`audit_changes`). Use after
  editing or creating any source or config file (`.js`, `.jsx`, `.ts`, `.tsx`,
  `.mjs`, `.cjs`, `.py`, `.rs`, `.go`, `.json`, `.toml`, `.yaml`, or other
  code files) before claiming completion. Skip lockfiles and generated output.
  Do NOT use for pure prose/markdown edits or read-only questions.
---

# Easterite

Do not report a task as finished until `audit_changes` has run on your final edits.

## Gate

After your last edit, call `easterite` MCP `audit_changes`:
- `repo_path`: absolute repo root
- `changed_files`: repo-relative paths of every file you edited or created (include files touched by fixes on re-runs)
- `summary`: one line on what changed, for multi-agent handoff
- `agent`: your agent name (e.g. `claude`, `codex`, `antigravity`)

If the tool errors or is unavailable, say so explicitly. Do not claim the audit passed.

## Rules

Handle every non-empty field before claiming completion:

1. **`secrets`**: Remove or externalize the literal, then re-run. Never echo raw values; use `masked_preview`. If it's a false positive (placeholder, test fixture), say so and cite file and `masked_preview`.
2. **`cycles`**: Break the circular import if it's in scope; otherwise report the exact cycle paths.
3. **`duplicates`**: Deduplicate if in scope; otherwise report `file_a:start-end`, `file_b:start-end`, and `similarity`.
4. **`blast_radius`**: Open each `hop_1` caller and confirm it still works with your change. Check `hop_2` only if you changed a public API. If `unresolved` is non-empty, state that the blast radius may be incomplete.

Re-run `audit_changes` after any fix. If findings remain after 3 runs, stop and report them.

## Output

One to three short lines:
- Clean: `easterite: clean`
- Flagged: `easterite: flagged — secrets: N, cycles: N, duplicates: N, unresolved: N. Next: <action>`