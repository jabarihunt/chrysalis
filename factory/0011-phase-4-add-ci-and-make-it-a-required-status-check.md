---
kind: factory
title: "Phase 4: Add CI and make it a required status check"
status: blocked
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/11-ci
pr: https://github.com/jabarihunt/chrysalis/pull/24
blocked_by: code-review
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
