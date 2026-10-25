---
kind: factory
title: Say how each request class fills the PR body template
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

`chrysalis/templates/pr-body.md` is written for slices. On factory#46's pull request, the factory-maintainer left out a section it didn't think applied, and the code review blocked on the template. Change the template so each section says how each request class fills it:

- Summary: for a factory change, say what changes for the agents or for the human who runs the factory.
- Spec line: add factory changes to the classes that write "None".
- Acceptance criteria: the table for slices and small changes with criteria; the regression test and the criterion it protects for bugs; "None" for small changes without criteria, docs-only work, and factory changes. For a factory change, add that the code review checks the issue body and its `decision` comments.
- Changes: group a factory change by area: agents, skills, workflow, templates, scripts and tests, ADRs, tool config, and docs.
- Gate verdicts: list only the gates that ran before the pull request opened, by the "Applies to" column in `chrysalis/workflow/gates.md`, and write "None" when none ran. Leave the code review out for every class, because its verdict is on the pull request.
- How to check it, and Risks and follow-ups: no change.

Open: who drafts a factory pull request's body, and where the human copies it from. The factory-maintainer proposed drafting it and posting it on the issue. The human asked why the documentation agent can't do it. Record the answer as a `decision` comment before starting.

Do this after factory#46 merges. Check `chrysalis/agents/documentation.md` step 5, the technical-writing skill's pull request section, and `chrysalis/workflow/pipeline.md` steps 12 and 13 for text that the change makes stale.

## Comments
