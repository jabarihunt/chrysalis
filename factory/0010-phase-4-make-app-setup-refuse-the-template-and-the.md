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

### report from factory-maintainer at 2027-01-01T06:49:33Z

factory#51 did this issue's work, as the decision of 2026-11-12T03:48:04Z says. Pull request #23 merged it into master at 00492f0: app-setup.ts refuses an origin that is the template and the app name factory, checks tool versions with lib/versions.ts, and tests all three. check.ts check 12 fails when apps/ exists in the template, and gates.md lists it.
