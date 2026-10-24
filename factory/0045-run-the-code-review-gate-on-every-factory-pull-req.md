---
kind: factory
title: Run the code review gate on every factory pull request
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

The workflow disagrees on whether factory pull requests get a code review. `chrysalis/workflow/gates.md` lists the code review gate for everything, factory ADR 0027 says the gate reads the factory-maintainer's changes to the factory, and on factory#39 the human said factory-maintainer code reviews follow the same rules as other code reviews. But the factory-maintainer's steps go from `ready-for-pr` straight to the human's merge, `chrysalis/workflow/tracker.md` moves factory issues from `ready-for-pr` to `ready-to-merge` without `code-review`, and ADR 0026 says factory pull requests get no code review.

Make every factory pull request go through the code review gate. The human may waive the gate for one pull request with a `decision` comment on its issue, as on factory#43. Update the factory-maintainer's steps, the factory flow in `chrysalis/workflow/tracker.md`, and the consequence in ADR 0026, and check the pipeline and gates docs for the same gap. Relates to factory#11, whose required status check would then apply to factory pull requests too.

## Comments
