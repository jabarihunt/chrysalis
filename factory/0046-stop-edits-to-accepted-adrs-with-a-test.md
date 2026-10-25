---
kind: factory
title: Stop edits to accepted ADRs with a test
status: blocked
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/46-adr-guard
pr: https://github.com/jabarihunt/chrysalis/pull/16
blocked_by: code-review
blocks: {code-review: 1}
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

### report from factory-maintainer at 2026-10-25T03:13:25Z

Committed 620ac57 on factory/46-adr-guard.

- `chrysalis/scripts/tests/adrs.test.ts` fingerprints each accepted or superseded factory ADR with SHA-256, with its status line blanked. It fails when an ADR's text changes, when an accepted ADR has no fingerprint, when a fingerprint names a missing file, when an accepted ADR goes back to proposed, when a status isn't proposed, accepted, or "superseded by NNNN" naming another ADR, and when a file in the folder isn't named NNNN-<slug>.md. The edit error names the rule, the `git restore --source=master` command, and the new fingerprint for a rename fix.
- `chrysalis/scripts/tests/adr-fingerprints.json` holds 28 fingerprints taken from master's text, so the six earlier edits stay as they are.
- The factory-maintainer's step 3 leaves accepted ADRs out, apart from rename fixes, and says to leave a stale ADR as written and write a new ADR when the change alters its decision. Step 2 says to add a new ADR's fingerprint in the commit that accepts it and to update one in a rename fix. Step 4 now runs `bun test chrysalis/scripts` on every change, because an ADR-only change never touches `chrysalis/scripts/` and would have skipped the test.
- The ADR template comment and the README layout row point to the check.

Verified: `bun test chrysalis/scripts` passes 80 tests, and the typecheck passes. An added line in ADR 0021 failed the test with the restore command. Changing ADR 0021's status to "superseded by 0028" passed. An extra notes.md in the ADR folder failed. All three edits were restored. The prose scan of the diff found nothing, and the change adds no links.

Not covered: app ADRs in `apps/<app>/docs/adr/`. factory#9's `check.ts` covers them when it compares against master. Until `check.ts` exists, a code review runs the test only when its brief's VERIFY lists it.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-25T03:36:39Z

The human replaced the body of PR #16 with a new draft for the finding in the code review verdict (https://github.com/jabarihunt/chrysalis/pull/16#issuecomment-6392949440). No files changed, so the head stays 620ac57. Verified: the body on GitHub matches the draft. Ready for a rerun.

Model: Kiro, Claude Opus 5.5.
