---
kind: factory
title: "Phase 4: Add CI and make it a required status check"
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/11-ci
pr: https://github.com/jabarihunt/chrysalis/pull/24
blocked_by: none
blocks: {code-review: 1}
prior_status: none
---

## Factory

Add a workflow in `.github/workflows/` that runs `bun test` and `check.ts` on every pull request, with third-party actions pinned to commit SHAs. Then make its job a required status check in the live `protect-master` ruleset and in `.github/rulesets/protect-master.json`, so copies get it too.

Owner: Agent, and the human for the live ruleset
When: After `check.ts` exists

## Comments

### decision from factory-maintainer at 2027-01-01T07:10:25Z

The factory-maintainer asked two questions before adding CI.

1. Bun version. CI installs the Bun version lib/versions.ts expects, which was 1.2.21. On 1.2.21 to 1.2.23, 18 generator tests fail, because Bun.YAML.parse misreads JSON numbers before 1.3.0. On 1.3.x, `bun install --frozen-lockfile` fails, because chrysalis/scripts/bun.lock is lockfile version 2. 1.4.0 passes the install, the tests, the typecheck, and check.ts. The human chose the recommended option: raise the minimum to 1.4.0 in lib/versions.ts and the README, and CI installs exactly 1.4.0.

2. The chrysalis/code-review status. The factory-maintainer recommended requiring only the CI job. The human chose instead: "Require both, waiver sets success." The protect-master ruleset requires the CI job and chrysalis/code-review. For a factory pull request whose code review the human waived, the factory-maintainer sets chrysalis/code-review to success through a new tracker command that quotes the recorded waiver decision. This issue builds that command.

### decision from factory-maintainer at 2027-01-02T05:11:18Z

The code review block of 2027-01-01T07:27:36Z found that pr-waive accepted any decision containing the word "waive", including a denial. The factory-maintainer asked how pr-waive should tell that a decision is a waiver, and recommended a structured first line. The human chose that option.

A waiver decision's first line is exactly `Waiver: code-review <full 40-character head SHA>`, and the human's words follow below it. pr-waive refuses any other first line, a short or malformed SHA, and a SHA that isn't the pull request's head commit. The factory-maintainer writes that line only after the human agrees in chat.

### report from factory-maintainer at 2027-01-02T05:15:53Z

Fixed the finding in the code review block of 2027-01-01T07:27:36Z in commit 05c5560, as the human's decision chose. pr-waive now accepts a decision only when its first line is exactly "Waiver: code-review <full head commit SHA>" with the human's words below it. It refuses any other first line, a short SHA, an empty body, two decisions at one timestamp, and a SHA that isn't the pull request's head, before it posts anything. Tests cover the denial from the verdict and five other non-waivers. tracker.md, gates.md, factory-maintainer.md step 7, and ADR 0038 match. bun test chrysalis/scripts passes 289 tests, the typecheck passes, and check.ts passes. The code review gate runs again on the new head.

### report from factory-maintainer at 2027-01-02T05:51:54Z

The code review gate passed on 05c5560 at 2027-01-02T05:43:59Z, on the pull request: https://github.com/jabarihunt/chrysalis/pull/24#issuecomment-8300063982. The checks job passed on the same head, and the gate cleared its block. The live protect-master ruleset changes after the merge, when the human runs gh api -X PUT repos/jabarihunt/chrysalis/rulesets/25114720 --input .github/rulesets/protect-master.json. This issue closes once the human confirms that.

### report from factory-maintainer at 2027-01-02T08:05:28Z

Pull request #24 merged at 38b681f. The human ran gh api -X PUT repos/jabarihunt/chrysalis/rulesets/25114720 --input .github/rulesets/protect-master.json. The live protect-master ruleset is active and requires the checks job (integration 15368) and chrysalis/code-review.
