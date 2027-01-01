---
kind: factory
title: "Phase 4: Write check.ts"
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/50-check-script
pr: https://github.com/jabarihunt/chrysalis/pull/22
blocked_by: none
blocks: {code-review: 2}
prior_status: none
---

## Factory

Write `chrysalis/scripts/check.ts`, which runs the automated checks in `chrysalis/workflow/gates.md`, including `--red`, on demand and in CI. Factory ADR 0017 says why a script enforces these rules. This issue was split out of factory#9, which keeps the tool generator. Check 10 runs the generator in check mode, so this issue follows factory#9.

Once `check.ts` exists, remove the code review gate's exception for it in `chrysalis/workflow/gates.md` and in the code review agent's steps. factory#10 adds the check that fails when `apps/` exists in the template, and factory#11 makes `check.ts` a required status check. The decision of 2026-10-25T02:32:11Z on factory#9 plans to move the accepted-ADR check from `bun test chrysalis/scripts` into `check.ts`, comparing against `master`. Settle here whether that move happens in this issue or in factory#11.

Owner: Agent
When: After factory#9

## Comments

### decision from factory-maintainer at 2026-12-31T20:42:24Z

The factory-maintainer asked five questions before writing check.ts. The human chose the recommended option for each:

1. Accepted-ADR check: move it to check.ts in this issue. check.ts compares each ADR that is accepted or superseded on master (origin/master in CI) with HEAD. Only the status line may change, unless a commit in the range carries the trailer `ADR-rename-fix: NNNN`. The fingerprint test and adr-fingerprints.json are deleted, and factory-maintainer step 2 changes to match. A new ADR records it.
2. Issue data in CI: check.ts reads the issue from the local backlog branch, then from origin/backlog, and fails when neither has it. The TPM, and the factory-maintainer for factory work, run `git push origin backlog` right before pr-open. The tracker guide changes from "the human pushes backlog" to that rule.
3. Check 7: check.ts checks the RED review, security, and test verdicts on the issue, for the kinds that need them. The chrysalis/code-review commit status enforces the code review gate, as a required status that factory#11 adds. gates.md check 7 changes to match, and factory#11 settles how a waived pull request merges.
4. RED runner: add `test.red_command` to the stack profile and its template, a command that prints Playwright's JSON report. check.ts runs it on the acceptance files and counts a failure as an assertion failure only when Playwright reports an expect() failure.
5. Checks 6 and 8: the range is master...HEAD (origin/master in CI). Check 6 skips merge commits, because only humans make them. Check 8 scans only lines added in the range, and text in backticks is exempt.

### decision from factory-maintainer at 2026-12-31T21:07:34Z

The factory-maintainer asked how a small change with criteria names its acceptance tests, since it has no slice ID and check 5 matches tests by name. It recommended the issue reference, as bugs use, such as `[todo#14 AC-02]`. The human chose that option. The pipeline's small-change step 3 and the test agent's RED steps change to match.

### report from factory-maintainer at 2027-01-01T03:02:56Z

Fixed the five findings in the code review block of 2027-01-01T02:33:58Z on https://github.com/jabarihunt/chrysalis/pull/22#issuecomment-8271224870, in commit 178bc87.

1. Check 7 fails a pass whose commit isn't in HEAD's history. Checks 2 and 4 do the same for the spec and RED commits.
2. Failures name the issue by its reference, never by a GitHub issue URL.
3. Check 11 covers ADRs accepted on master's tip as well as at the split point.
4. The ADR-rename-fix trailer covers only the commit that carries it.
5. Check 8 counts the marker only after a comment opener.

Six new tests cover them. bun test chrysalis/scripts passes 269 tests, the typecheck passes, and check.ts passes. The code review gate runs again on the new head.

### report from factory-maintainer at 2027-01-01T04:29:42Z

Fixed the finding in the code review block of 2027-01-01T03:05:24Z in commit c61bae1. Check 8 now counts a marker after //, /*, or <!-- with no space before the opener, except after the colon or slash of a URL. The code review gate passed on c61bae1 at 2027-01-01T03:55:08Z, on the pull request.
