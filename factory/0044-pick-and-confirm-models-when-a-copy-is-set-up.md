---
kind: factory
title: Pick and confirm models when a copy is set up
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

Model IDs are confirmed per copy, not in the template. Availability changes over time as tools retire models, and it differs by person: each plan unlocks different models, and each owner uses only some of the four tools. A model the template confirmed could be retired, or missing from the owner's plan, by the time someone makes a copy.

- The template's `chrysalis/models.yaml` keeps the classes, the family rule from factory ADR 0027, and the test that enforces it. Its IDs become dated suggestions, all `confirmed: false`, and the template never ships a confirmed ID.
- The README's steps for making a copy gain a step to pick the models. In the copy, the factory-maintainer runs the setup. For each tool the owner uses, it reads that tool's current model list, picks a model per class within the family rule, starting from the suggestions, confirms each ID, and records the date. Then it runs the generator. A tool the owner doesn't use needs no IDs, and the generator writes no files for it.
- The setup can be re-run, so a retired model can be swapped for a new one. Decide in this issue whether the factory also warns when a confirmed model nears a published retirement date.
- The template's own confirmations, which its evals need, must not reach copies. That could be a git-ignored local file, or a check that refuses confirmed IDs in the template. factory#9 settles which.
- Record the decision in an ADR.

Touches `chrysalis/models.yaml`, the README, the factory-maintainer's agent file or a skill for the setup, and the generator. Relates to factory#3, factory#9, factory#13, Q-11, and Q-17. Do it with factory#9, because the generator reads the confirmations.

## Comments
