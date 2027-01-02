---
kind: factory
title: Tell gate agents to clear their own block when they pass
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/52-gates-clear-blocks
pr: https://github.com/jabarihunt/chrysalis/pull/25
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

A gate agent that passes on a rerun, while its own block stands, must clear the block by setting the status its gate runs in, as chrysalis/workflow/tracker.md "Status rules" and pipeline.md say. The agent files only say what to do on a block. On factory#11, the code review gate passed on the pull request, but the issue stayed `blocked` until the human asked the session to run the set command. The same gap is in all four gate steps: the RED review and the code review gate in chrysalis/agents/code-review.md, the security gate in security.md, and the test gate in test.md.

Add a "On a pass while your own block stands" step to each, naming the exact status from the tracker's table. Also list the step in the gate verdict template's instructions, so the verdict and the status change go together. ADRs touched: none. The rule exists, only the agent steps miss it.

## Comments

### report from factory-maintainer at 2027-01-02T08:03:17Z

The code review gate passed on 082b9cd at 2027-01-02T07:55:47Z, on the pull request: https://github.com/jabarihunt/chrysalis/pull/25#issuecomment-8302213921. The checks job passed on the same head.
