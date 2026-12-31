---
kind: factory
title: "Phase 4: Write check.ts"
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: none
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Write `chrysalis/scripts/check.ts`, which runs the automated checks in `chrysalis/workflow/gates.md`, including `--red`, on demand and in CI. Factory ADR 0017 says why a script enforces these rules. This issue was split out of factory#9, which keeps the tool generator. Check 10 runs the generator in check mode, so this issue follows factory#9.

Once `check.ts` exists, remove the code review gate's exception for it in `chrysalis/workflow/gates.md` and in the code review agent's steps. factory#10 adds the check that fails when `apps/` exists in the template, and factory#11 makes `check.ts` a required status check. The decision of 2026-10-25T02:32:11Z on factory#9 plans to move the accepted-ADR check from `bun test chrysalis/scripts` into `check.ts`, comparing against `master`. Settle here whether that move happens in this issue or in factory#11.

Owner: Agent
When: After factory#9

## Comments
