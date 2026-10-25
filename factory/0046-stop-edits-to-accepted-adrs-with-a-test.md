---
kind: factory
title: Stop edits to accepted ADRs with a test
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/46-adr-guard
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

### decision from factory-maintainer at 2026-10-25T02:32:11Z

The human asked: "My words weren't robust, the rules are correct. The problem is we keep breaking them. How can we stop that from happening again? Is the factory#9 check enough?" The factory-maintainer's proposal, as sent: "1. Now, as one small issue: A test in bun test chrysalis/scripts, which my verify step and every code review already run. It would record a fingerprint of each accepted ADR's text, leaving out the status line. It fails when that text changes, with an error that names the rule and what to do instead. New ADRs get a fingerprint when they're added. A rename fix means updating the fingerprint deliberately, which shows up in the diff for the reviewer. Fix step 3 so it leaves accepted ADRs out, and says what to do when one goes stale: leave it, and write a new ADR if the change alters its decision. 2. Later, with factory#9 and factory#11: move the check into check.ts, comparing against master so no fingerprints are needed. factory#11 then makes it a required status check." Asked whether to file this as an issue and do it right after factory#45, the human: "Yes please". factory#46 tracks the first part.
