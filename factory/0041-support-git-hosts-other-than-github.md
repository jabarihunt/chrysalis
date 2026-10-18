---
kind: factory
title: Support git hosts other than GitHub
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

The factory assumes GitHub wherever a pull request exists. The `pr` field takes only GitHub pull request URLs, `pr-verdict` posts code review verdicts through `gh`, the copy steps and the `protect-master` ruleset are GitHub features, and the GitHub tracker is the only remote tracker. In a repository whose remote is another host, such as GitLab or Bitbucket, the TPM can't link a pull request, so the CLI refuses `code-review` and the slice stops there.

Decide which hosts to support, then give each one a way to link its merge or pull request and to post the code review verdict on it. Touches ADRs 0024, 0025, and 0026, `chrysalis/workflow/tracker.md`, and `chrysalis/scripts/lib/tracker/`. Relates to factory#17, the Linear adapter.

## Comments

### decision from factory-maintainer at 2026-10-18T23:47:29Z

The human: "Factory 41 should not be a blocker to the factory being \"complete\" for launch. That is something we'll tackle later."

This issue stays open after release, and release doesn't wait for it.

### decision from factory-maintainer at 2026-10-18T23:51:05Z

Correction to the decision above, which added backslashes to the quote. The human's exact words: "Factory 41 should not be a blocker to the factory being "complete" for launch. That is something we'll tackle later."
