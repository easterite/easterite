---
name: easterite-audit
description: >
  Read the last 20 lines of `.easterite/runs.jsonl` and `git status --short`
  for fast session context. Use when resuming work, starting a session, or
  checking recent agent handoffs. Do NOT use to clear logs (use
  `/easterite-reset`) or run a new audit (use `/easterite`).
---

# Easterite Audit

Read-only. Never edit, create, or delete files.

## Steps
1. Run `tail -n 20 .easterite/runs.jsonl` (skip if the file is missing) and `git status --short`.
2. Do not read earlier lines unless explicitly asked. Skip lines that fail to parse.

## Output
At most four short lines:
- `recent`: `agent`, `summary`, `changed_files` from the last run
- `edges`: key impacted callers
- `open`: unresolved `secrets`, `cycles`, `duplicates`, or `unresolved` warnings from the latest run
- `git`: dirty/untracked files

If the log is missing or empty, output `recent: no easterite history` and still report `git`.