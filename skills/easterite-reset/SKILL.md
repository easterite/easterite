---
name: easterite-reset
description: Reset (clear) `.easterite/runs.jsonl` in the current repository when explicitly requested.
---

# Easterite Reset

Only run when the user explicitly invokes `/easterite-reset` or asks to clear Easterite logs:
1. Check if `.easterite/runs.jsonl` exists in the repo root.
2. Confirm with the user before clearing if they did not explicitly ask to reset the log.
3. Truncate `.easterite/runs.jsonl` to empty (or remove it) and report how many runs were cleared.
