---
kind: factory
title: Run the code review gate on every factory pull request
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/45-review-factory-prs
pr: https://github.com/jabarihunt/chrysalis/pull/15
blocked_by: none
blocks: {code-review: 1}
prior_status: none
---

## Factory

The workflow disagrees on whether factory pull requests get a code review. `chrysalis/workflow/gates.md` lists the code review gate for everything, factory ADR 0027 says the gate reads the factory-maintainer's changes to the factory, and on factory#39 the human said factory-maintainer code reviews follow the same rules as other code reviews. But the factory-maintainer's steps go from `ready-for-pr` straight to the human's merge, `chrysalis/workflow/tracker.md` moves factory issues from `ready-for-pr` to `ready-to-merge` without `code-review`, and ADR 0026 says factory pull requests get no code review.

Make every factory pull request go through the code review gate. The human may waive the gate for one pull request with a `decision` comment on its issue, as on factory#43. Update the factory-maintainer's steps, the factory flow in `chrysalis/workflow/tracker.md`, and the consequence in ADR 0026, and check the pipeline and gates docs for the same gap. Relates to factory#11, whose required status check would then apply to factory pull requests too.

## Comments

### decision from factory-maintainer at 2026-10-24T21:01:14Z

The human asked: "According to the workflow, should a code review be performed?" The factory-maintainer's recommendation, as sent: "I'd settle it like this: every factory PR gets the code review gate, matching gates.md, ADR 0027, and your factory#39 decision. You can waive it on a given PR, recorded as a decision comment, the way you did for PR #11. The fix would update the factory-maintainer's steps, the factory flow in tracker.md, and ADR 0026's consequence. I'd file it as its own factory issue." The human: "Let's go with your recomendation."

### report from factory-maintainer at 2026-10-25T01:40:05Z

Committed a0d4775 on factory/45-review-factory-prs. Not pushed.

Every factory pull request now goes through the code review gate, and the human may waive it for one pull request with a decision comment. The factory-maintainer's steps 6 to 9 cover linking the pull request, briefing the code review agent, fixing findings on a block, and setting ready-to-merge after a pass or a waiver. gates.md and tracker.md's factory flow match, and the code-review skill names a factory change's spec, the issue and its decision comments, and its standards. ADR 0028 records the decision. The issue asked for an edit to ADR 0026's consequence, but the ADR template allows only a superseded marker and path or name fixes in an accepted ADR, the rule factory#3's review enforced, so ADR 0028 states that 0026's reason no longer holds.

Verified: links, anchors, and frontmatter pass, ADR 0028 cites no tracker reference, the code-review skill and gates.md share no run of 12 or more words with their upstream sources, and the prose scan finds nothing. No script changed.

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-10-25T02:56:30Z

The human proposed their own wording for the factory-maintainer's steps 6 to 9 and asked whether a4abe1c matches it. The factory-maintainer compared the two and offered, as sent: "If you want them merged, your step 6 wait and step 9 guard would strengthen mine. I'd keep the third-block stop and the MODEL line from mine." The human's step 6 wait reads "Continue only after the pull request exists.", and their step 9 reads "Set `ready-to-merge` only after a code review pass or a recorded waiver. The human merges. After confirming the merge, close the issue as `done`." The human: "Ok, those changes sound good. Please add them."

### report from factory-maintainer at 2026-10-25T02:58:27Z

Pushed a4abe1c and 53de1d6 to pull request 15. a4abe1c fixes the two findings in the code review verdict at https://github.com/jabarihunt/chrysalis/pull/15#issuecomment-6392576657. Step 7 now checks for a waiver before setting code-review, and steps 7 and 8 end on the verdict, going to step 8 on a block and step 9 on a pass. 53de1d6 adds the human's wording: step 6 waits for the pull request, and step 9 sets ready-to-merge only after a pass or a recorded waiver. The code review gate needs to rerun on head 53de1d6.

Verified: frontmatter and links in the agent file pass, and the prose scan finds nothing. No script changed.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-25T03:04:23Z

Code review verdict: https://github.com/jabarihunt/chrysalis/pull/15#issuecomment-6392740237
