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
