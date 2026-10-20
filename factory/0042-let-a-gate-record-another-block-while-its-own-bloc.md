---
kind: factory
title: Let a gate record another block while its own block stands
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/42-gate-reblock
pr: https://github.com/jabarihunt/chrysalis/pull/13
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

When a gate blocks, the issue stays `blocked` while the fix owner works and the gate reruns. If the rerun blocks again, `tracker set <ref> --status blocked --gate <gate>` fails with "already has status blocked", because `planSet` refuses a move to the status the issue already holds. The second block goes uncounted in `blocks`, so the escalation on a gate's third block fires one block late, or never.

Let the gate that holds the block set `blocked` again with its own `--gate`, and add one to its count. Cover it in the tracker tests. Touches `chrysalis/scripts/lib/tracker/rules.ts`, its tests, and the status rules in `chrysalis/workflow/tracker.md`. Found while preparing the code review rerun on factory#7.

## Comments

### report from factory-maintainer at 2026-10-20T17:41:29Z

Committed 6efdf3c on factory/42-gate-reblock. Not pushed.

The gate that holds a block may now set blocked again with its own --gate, and its count goes up, so a rerun that blocks again counts toward the third-block escalation. Every other agent and gate still gets "already has status blocked". tracker.md's status rules describe it.

Verified: 78 tests pass, including new rule, local-tracker, and pr-verdict tests for the rerun, and the typecheck passes. The new tests fail on master's rules.ts with "already has status blocked".

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-10-20T18:25:11Z

The human asked the factory-maintainer to open the pull request for factory/42-gate-reblock, as a one-time exception to the AGENTS.md rule that humans open and merge pull requests and to factory ADR 0004. Merging stays with the human. The human: "Can you create the PR yourself and add the title, body, etc?"

### report from factory-maintainer at 2026-10-20T18:39:47Z

Code review verdict: https://github.com/jabarihunt/chrysalis/pull/13#issuecomment-6298202693
