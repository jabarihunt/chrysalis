---
kind: factory
title: Move the todo list and open questions into the tracker
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/1-move-planning-into-tracker
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Move the todo list and the open questions into the factory's tracker, then delete `chrysalis/docs/planning/todo.md` and `open-questions.md`. Each question's issue title starts with its Q-ID, and new questions get no Q-ID. Update the `open-questions.md` paths in ADRs 0004 and 0006, and add a rule to the ADR template that factory ADRs never cite tracker references. The backlog stays local during development.

## Comments
