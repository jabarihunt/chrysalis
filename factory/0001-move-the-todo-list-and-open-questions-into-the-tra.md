---
kind: factory
title: Move the todo list and open questions into the tracker
status: ready-for-pr
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/1-move-planning-into-tracker
pr: https://github.com/jabarihunt/chrysalis/pull/4
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Move the todo list and the open questions into the factory's tracker, then delete `chrysalis/docs/planning/todo.md` and `open-questions.md`. Each question's issue title starts with its Q-ID, and new questions get no Q-ID. Update the `open-questions.md` paths in ADRs 0004 and 0006, and add a rule to the ADR template that factory ADRs never cite tracker references. The backlog stays local during development.

## Comments

### report from factory-maintainer at 2026-10-16T15:52:12Z

Moved 16 todo items to factory#2 to factory#17, with the phase 3 skills split into four issues, and 20 questions to factory#18 to factory#37, titled by Q-ID. The six answered questions are closed with answer comments that name their ADRs. Deleted todo.md and open-questions.md, and updated the README, ADRs 0004 and 0006, the ADR and work issue templates, the tracker guide, and the maintainer's steps. Committed in 116bc37 on factory/1-move-planning-into-tracker. The backlog stays local. Links, prose, and all 53 tests pass. Waiting for the human to ask for a push.

### decision from factory-maintainer at 2026-10-18T05:22:30Z

The human: "We will skip the code review for this PR." The human merged pull request #4 as 0f5747f.
