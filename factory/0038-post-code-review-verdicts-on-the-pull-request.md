---
kind: factory
title: Post code review verdicts on the pull request
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/38-code-review-verdicts-on-pr
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Move the code review gate's verdict from the issue to the pull request, and later add a GitHub rule that blocks a merge until the code review passes. The gate runs after the human opens the pull request, so its verdict can go there. The RED review and the security and test gates run before a pull request exists, so their verdicts stay on the issue.

Touches the Verdicts section of `chrysalis/workflow/gates.md`, step 14 of the feature path in `chrysalis/workflow/pipeline.md`, `chrysalis/agents/code-review.md`, the gate verdict template, the verdict comment type in the tracker guide, and ADRs 0004 and 0025. Agents have no shell group that runs `gh`, and `gh api` and `gh pr review` are denied, so posting likely needs a factory script that calls `gh` itself. The merge rule would be a required status check, which relates to factory#11 and Q-09. Do this before factory#6 writes the code-review skill.

## Comments

### decision from factory-maintainer at 2026-10-18T05:22:30Z

The human: "Code review results should be posted to the PR, not the issue. Eventually we'll make a GitHub rule that prevents merging unless the code review passes."

### decision from factory-maintainer at 2026-10-18T22:02:54Z

The human, covering f788dd5: "Code review verdicts go on the PR whenever a GitHub PR is linked, whatever the tracker, so pr-verdict keeps needing gh." and "Code review results never land on the issue while a PR can exist. The TPM can't set code-review without a PR link, and the issue fallback applies only to a repository with no remote."
