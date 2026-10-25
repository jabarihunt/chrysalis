---
kind: factory
title: Stop edits to accepted ADRs with a test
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

The rule for accepted ADRs is in `chrysalis/templates/adr.md`, `chrysalis/workflow/documents.md`, and step 2 of `chrysalis/agents/factory-maintainer.md`: the decision is never edited, and the only changes are marking an ADR superseded and fixing paths or names after a rename. The factory-maintainer still edited accepted ADRs' content in six commits on master, and the human approved most of them. The cause is step 3 of the same agent file, "Update every file that refers to what changed", which reaches stale ADRs and wins over step 2. Only the code review on factory#3 caught it.

- Add a test to `bun test chrysalis/scripts` that records a fingerprint of each accepted ADR's text without its status line, and fails when the text changes. Its error names the rule and says to write a new ADR instead. A new ADR gets its fingerprint when it's added, and a rename fix updates the fingerprint on purpose, so the change shows in the diff.
- Change step 3 of the factory-maintainer's agent file to leave accepted ADRs out, and say what to do when one goes stale: leave it, and write a new ADR when the change alters its decision.
- The fingerprints start from today's text, so the six earlier edits stay as they are.

Do this after factory#45 merges, so the fingerprints include ADR 0028. Later, factory#9 moves the check into `check.ts`, comparing against master instead of fingerprints, and factory#11 makes it a required status check.

## Comments
