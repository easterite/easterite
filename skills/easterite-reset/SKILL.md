---
name: easterite-reset
description: >
  Reset (clear) `.easterite/runs.jsonl` in the current repository. Only use
  when the user explicitly invokes `/easterite-reset` or asks to clear
  Easterite logs. Do NOT run automatically or as part of another task.
---

# Easterite Reset

Destructive and not recoverable unless the file is tracked in git. Never run without explicit user intent.

## Steps

1. Resolve the repo root (`git rev-parse --show-toplevel`) and locate `.easterite/runs.jsonl`. If it doesn't exist, output `easterite-reset: no log found` and stop.
2. Count the runs with `wc -l`.
3. If the user did not explicitly invoke `/easterite-reset` or ask to clear the log, ask for confirmation first, including the count (e.g. "This will delete 42 runs. Proceed?"), and wait for a yes.
4. Truncate the file with `: > .easterite/runs.jsonl`. Do not delete it.
5. If truncation fails, report the error. Do not claim success.

## Output

One line:
- Success: `easterite-reset: cleared N runs from .easterite/runs.jsonl`
- Missing: `easterite-reset: no log found`