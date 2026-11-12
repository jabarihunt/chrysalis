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

### decision from factory-maintainer at 2026-10-24T21:20:50Z

From factory#3's code review: accepted ADRs may change only by a superseded marker or a path or name fix after a rename, so ADRs 0021 and 0027 keep naming the template's Kiro mapping from when each was written. This issue's ADR should state that each tool's mapping lives in chrysalis/models.yaml, not in ADRs, and that mappings named in earlier ADRs, such as 0027's, were the template's suggestions at the time. The human approved this plan on factory#3: "Lets do option 1"

### decision from factory-maintainer at 2026-11-12T04:27:14Z

Settled on factory#9: the template never commits a confirmed ID, and a test in bun test chrysalis/scripts fails when the template's chrysalis/models.yaml has one. The generator writes a tool's agent files only when all four classes are confirmed for that tool. The eval runner (factory#12) keeps the template's own confirmations in a git-ignored file and generates in its scratch folder.

This issue's pull request adds a script that confirms IDs from each tool's own list: kiro-cli chat --list-models --format json, cursor-agent models, and kilo models. Claude Code has no list command, so the script sends a one-line claude -p --model prompt per model. It sets confirmed: true with the date for each listed ID, and prints the family's other IDs for a missing one, for the owner to pick. The human, on factory#9: "I agree with both, please proceed."
