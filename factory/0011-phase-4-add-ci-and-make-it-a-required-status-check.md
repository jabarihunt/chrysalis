---
kind: factory
title: "Phase 4: Add CI and make it a required status check"
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/11-ci
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Add a workflow in `.github/workflows/` that runs `bun test` and `check.ts` on every pull request, with third-party actions pinned to commit SHAs. Then make its job a required status check in the live `protect-master` ruleset and in `.github/rulesets/protect-master.json`, so copies get it too.

Owner: Agent, and the human for the live ruleset
When: After `check.ts` exists

## Comments
