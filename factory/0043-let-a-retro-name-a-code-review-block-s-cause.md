---
kind: factory
title: Let a retro name a code review block's cause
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

The verdict rules in `chrysalis/workflow/gates.md` keep code review results off the issue, including any summary of them, and factory ADR 0026 says the issue holds no summary of a verdict's findings. The retro template asks for each block's cause in one sentence and the rule it missed, which the retro review needs to find repeats. Say that a retro may name a code review block's cause in one sentence and the missed rule, with a link to the verdict, while the verdict and its findings stay on the pull request.

Touches `chrysalis/workflow/gates.md`, `chrysalis/skills/retro/SKILL.md`, `chrysalis/workflow/tracker.md`, `chrysalis/workflow/pipeline.md`, and the consequences in ADR 0026.

## Comments
