---
kind: factory
title: "Phase 4: Write the app setup script"
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/51-app-setup
pr: https://github.com/jabarihunt/chrysalis/pull/23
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

### decision from factory-maintainer at 2027-01-01T04:40:21Z

The factory-maintainer asked the two open questions with a recommendation for each. The human chose the recommended option both times:

a. The setup commit's Issue: trailer. The script builds apps/<app>/ and writes app.yaml, then creates the setup issue by running the tracker CLI as the TPM, links the <app>/setup branch to it, and commits with `Agent: tpm` and `Issue: <app>#<n>`. Pipeline steps 2 and 3 become one step, and the issue body comes from the work issue template's Setup section. If the commit fails after the issue exists, the script prints the reference, and the TPM cancels the issue or reruns the script with `--issue <ref>`.

b. How check.ts accepts the setup commit. check.ts treats a commit as the setup commit only when it's the first commit on <app>/setup, it has `Agent: tpm`, its Issue: trailer names a setup issue in that app, it changes only files under apps/<app>/, and that app.yaml's stack_commit equals the profile's pinned commit. Check 6 accepts its files, and check 8 skips its lines, because the stack's source is copied as it is. Any other tpm commit still fails. A new ADR records the exemption.

### report from factory-maintainer at 2027-01-01T06:46:48Z

At the human's request, commit c7d06ff moved refExists from lib/tracker/local.ts to lib/proc.ts and replaced the two inline git show-ref calls in app-setup.ts, with no change in behavior. This resolves the earlier pass's note on duplicated code. The code review gate passed on c7d06ff at 2027-01-01T06:40:19Z: https://github.com/jabarihunt/chrysalis/pull/23#issuecomment-8275067356
