---
kind: factory
title: Post code review verdicts on the pull request
status: ready-for-pr
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/38-code-review-verdicts-on-pr
pr: https://github.com/jabarihunt/chrysalis/pull/8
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

### report from factory-maintainer at 2026-10-18T22:02:54Z

Committed f788dd5 on factory/38-code-review-verdicts-on-pr. Not pushed.

The new pr-verdict command posts the code review verdict as a pull request comment and sets the chrysalis/code-review commit status. With a remote, the CLI refuses code-review until a pull request is linked, and refuses code review verdicts on the issue. pr links must be GitHub pull request URLs. A retry reuses the newest identical verdict comment. chrysalis/scripts has a strict typecheck with typescript 7.0.2 and @types/bun 1.4.3. ADR 0026 records the decision, and the workflow docs, agent files, gate verdict template, README, and ADRs 0004 and 0025 match it.

Verified: 71 tests pass, the typecheck passes and fails on a planted type error, every link and anchor resolves, frontmatter parses, and the unslop scan finds nothing. Not verified: pr-verdict against real GitHub. The tests use the fake gh.

### decision from factory-maintainer at 2026-10-18T22:46:27Z

The human, covering 04ade0a: "The entire code review should be in the PR."

### report from factory-maintainer at 2026-10-18T22:46:27Z

Committed 04ade0a. The gate verdict template now holds the whole code review: Findings split into a spec axis and a standards axis, code smells under Not blocking, and a Checks section for the pull request body, trailers and write scopes, earlier gates, and check.ts. code-review.md, gates.md, and ADR 0026 say the verdict holds the whole review. tracker.md and pr.ts now name the account that comment reuse trusts as the one gh is logged in as. A filled-in template passes pr-verdict's body checks, 71 tests pass, and the typecheck passes.
