---
kind: factory
title: Review factory-maintainer work under the same model rules as other work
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

ADR 0022 says a gate runs on a different model from the work it reviews, and on a different family wherever the tool offers one. `chrysalis/models.yaml` lets the plan class share a model with any class, and in Cursor, Kilo, and Kiro the plan and review classes are both Claude. The factory-maintainer is a plan-class agent, so the code review of its work would always be same-family. Make factory-maintainer reviews follow the same rules as every other review.

Touches ADR 0022, `chrysalis/models.yaml`, and `chrysalis/agents/code-review.md`. Relates to Q-11 and Q-20. Do this before factory#9 writes the generator, which reads `models.yaml`.

## Comments
