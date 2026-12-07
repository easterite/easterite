---
name: easterite-audit
description: Read the last 20 `.easterite/runs.jsonl` receipts and `git status` for fast session context before coding.
---

# Easterite Audit (Session Context)

Before making edits or resuming work in a repository:
1. Read **at most the last 20 lines** of `.easterite/runs.jsonl` (if it exists) and run `git status --short`.
2. Summarize concisely:
   - Recent `agent`, `summary`, and `changed_files`
   - Key `edges` / impacted callers
   - Any open `secrets`, `cycles`, `duplicates`, or `unresolved` warnings from the latest run.

Do not read earlier lines beyond the last 20 unless explicitly asked.
