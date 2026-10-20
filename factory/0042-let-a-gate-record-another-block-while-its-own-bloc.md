---
kind: factory
title: Let a gate record another block while its own block stands
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/42-gate-reblock
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

When a gate blocks, the issue stays `blocked` while the fix owner works and the gate reruns. If the rerun blocks again, `tracker set <ref> --status blocked --gate <gate>` fails with "already has status blocked", because `planSet` refuses a move to the status the issue already holds. The second block goes uncounted in `blocks`, so the escalation on a gate's third block fires one block late, or never.

Let the gate that holds the block set `blocked` again with its own `--gate`, and add one to its count. Cover it in the tracker tests. Touches `chrysalis/scripts/lib/tracker/rules.ts`, its tests, and the status rules in `chrysalis/workflow/tracker.md`. Found while preparing the code review rerun on factory#7.

## Comments
