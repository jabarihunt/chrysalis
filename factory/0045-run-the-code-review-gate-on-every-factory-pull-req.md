---
kind: factory
title: Run the code review gate on every factory pull request
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/45-review-factory-prs
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

The workflow disagrees on whether factory pull requests get a code review. `chrysalis/workflow/gates.md` lists the code review gate for everything, factory ADR 0027 says the gate reads the factory-maintainer's changes to the factory, and on factory#39 the human said factory-maintainer code reviews follow the same rules as other code reviews. But the factory-maintainer's steps go from `ready-for-pr` straight to the human's merge, `chrysalis/workflow/tracker.md` moves factory issues from `ready-for-pr` to `ready-to-merge` without `code-review`, and ADR 0026 says factory pull requests get no code review.

Make every factory pull request go through the code review gate. The human may waive the gate for one pull request with a `decision` comment on its issue, as on factory#43. Update the factory-maintainer's steps, the factory flow in `chrysalis/workflow/tracker.md`, and the consequence in ADR 0026, and check the pipeline and gates docs for the same gap. Relates to factory#11, whose required status check would then apply to factory pull requests too.

## Comments

### decision from factory-maintainer at 2026-10-24T21:01:14Z

The human asked: "According to the workflow, should a code review be performed?" The factory-maintainer's recommendation, as sent: "I'd settle it like this: every factory PR gets the code review gate, matching gates.md, ADR 0027, and your factory#39 decision. You can waive it on a given PR, recorded as a decision comment, the way you did for PR #11. The fix would update the factory-maintainer's steps, the factory flow in tracker.md, and ADR 0026's consequence. I'd file it as its own factory issue." The human: "Let's go with your recomendation."
