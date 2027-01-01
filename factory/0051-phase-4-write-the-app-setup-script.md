---
kind: factory
title: "Phase 4: Write the app setup script"
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/51-app-setup
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Write `chrysalis/scripts/app-setup.ts`, which builds `apps/<app>/` from the stack profile's source repository at the commit the profile pins, as step 2 of the pipeline's app setup and factory ADR 0030 describe. Its tests run it end to end in a temporary folder, against a small local source repository instead of the real one. This issue was split out of factory#9.

It also does the work of factory#10. The script refuses to run when `origin` is the template or the app name is `factory`, it checks tool versions with `chrysalis/scripts/lib/versions.ts`, and `check.ts` gains a check that fails when `apps/` exists in the template. That check goes in `check.ts`, so this issue follows factory#50. Settle here how the setup commit gets its `Issue:` trailer, because the pipeline creates the setup issue after the script runs, and how `check.ts` accepts that commit when the TPM's write scope is empty.

Owner: Agent
When: After factory#50

## Comments
