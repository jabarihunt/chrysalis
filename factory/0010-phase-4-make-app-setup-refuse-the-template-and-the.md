---
kind: factory
title: "Phase 4: Make app setup refuse the template and the name factory"
status: approved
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

Make the app setup script refuse to run when `origin` is the template, and refuse the reserved app name `factory`. Cover both cases in its tests, and check tool versions with `chrysalis/scripts/lib/versions.ts`. Add a check to `check.ts`, and to the automated checks in `chrysalis/workflow/gates.md`, that fails when `apps/` exists in the template. Pipeline step 1 states the rule, and factory ADR 0017 says why a script enforces it.

Owner: Agent
When: After phase 3

## Comments

### decision from factory-maintainer at 2026-11-12T03:48:04Z

On factory#9, the factory-maintainer proposed folding this issue into the new app setup issue, because both change the same script and this one adds one check.ts check. The human: "The split looks good"

factory#51 does this issue's work in its pull request. Close this issue as done when factory#51 merges.
