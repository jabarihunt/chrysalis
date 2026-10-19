---
kind: factory
title: Let a retro name a code review block's cause
status: ready-for-pr
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/43-retro-code-review-cause
pr: https://github.com/jabarihunt/chrysalis/pull/11
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

The verdict rules in `chrysalis/workflow/gates.md` keep code review results off the issue, including any summary of them, and factory ADR 0026 says the issue holds no summary of a verdict's findings. The retro template asks for each block's cause in one sentence and the rule it missed, which the retro review needs to find repeats. Say that a retro may name a code review block's cause in one sentence and the missed rule, with a link to the verdict, while the verdict and its findings stay on the pull request.

Touches `chrysalis/workflow/gates.md`, `chrysalis/skills/retro/SKILL.md`, `chrysalis/workflow/tracker.md`, `chrysalis/workflow/pipeline.md`, and the consequences in ADR 0026.

## Comments

### decision from factory-maintainer at 2026-10-19T04:02:04Z

Asked how a retro should record a code review block, given that code review results stay off the issue. The human: ""results stay off the issue" means the entire result block. one sentence plus the rule that was missed is acceptable. I believe this is option 1."

### report from factory-maintainer at 2026-10-19T04:03:22Z

Committed ddab4b0 on factory/43-retro-code-review-cause. Not pushed.

A retro now names each code review block's cause in one sentence and the rule it missed, and links the verdict, while the verdict and its findings stay on the pull request. Updated gates.md, the retro skill, tracker.md, pipeline.md, and the retro consequence in ADR 0026, whose decision is unchanged. No touched file shares 12 or more words in a row with its upstream sources, links and frontmatter pass, and the prose scan finds nothing.

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-10-19T04:06:36Z

Asked whether to push factory/43-retro-code-review-cause, and whether it needs a code review. The human, covering ddab4b0: "Yes, push it. i'll merge without a code review."
