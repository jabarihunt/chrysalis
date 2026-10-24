---
kind: factory
title: Confirm the drafted model IDs in each tool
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

Confirm the drafted model IDs in `chrysalis/models.yaml`: the Cursor model picker, `kilo models`, and `/model` in Kiro and in Claude Code. Set `confirmed: true` for each one that matches, and check whether your Claude plan includes Fable. Q-11 tracks the question.

Owner: Human, or an agent in each tool
When: Before phase 4

## Comments

### decision from factory-maintainer at 2026-10-24T20:03:26Z

The human asked: "In that case, if we add IDs right now and someone clones the repo in two months, the models may or may not be retired. Is it better to set the IDs when the factory is instantiated?" The factory-maintainer proposed confirming model IDs per copy instead of in the template: the template ships the rules and dated, unconfirmed suggestions, a re-runnable setup step in the copy picks and confirms each tool's models, and the template's own confirmations for its evals don't reach copies. factory#44 tracks the work. The human: "Yes please!"
