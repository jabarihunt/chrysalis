---
kind: factory
title: Review factory-maintainer work under the same model rules as other work
status: done
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/39-review-model-rules
pr: https://github.com/jabarihunt/chrysalis/pull/12
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

ADR 0022 says a gate runs on a different model from the work it reviews, and on a different family wherever the tool offers one. `chrysalis/models.yaml` lets the plan class share a model with any class, and in Cursor, Kilo, and Kiro the plan and review classes are both Claude. The factory-maintainer is a plan-class agent, so the code review of its work would always be same-family. Make factory-maintainer reviews follow the same rules as every other review.

Touches ADR 0022, `chrysalis/models.yaml`, and `chrysalis/agents/code-review.md`. Relates to Q-11 and Q-20. Do this before factory#9 writes the generator, which reads `models.yaml`.

## Comments

### decision from factory-maintainer at 2026-10-18T05:22:30Z

The human: "The factory-maintainer code reviews should follow the same rules as non factory-maintainer code reviews"

### decision from factory-maintainer at 2026-10-20T14:33:25Z

Asked how to separate the review class from the plan class. Option 1: swap the test and review families, so review moves to GPT-5.6 Sol and test moves to Claude in Cursor, Kilo, and Kiro, build keeps its model, and Claude Code's review fallback moves to a model no other class uses. The human: "Let's go with 1"

### report from factory-maintainer at 2026-10-20T14:58:28Z

Committed 27060f1 on factory/39-review-model-rules. Not pushed.

Swapped the test and review families in models.yaml: review is GPT-5.6 Sol and test is Claude Opus 5.5 in Cursor, Kilo, and Kiro, and Claude Code's review fallback is claude-opus-4-8. ADR 0027 supersedes ADR 0022 with the rule for every class. A new test in chrysalis/scripts/tests/models.test.ts fails when the mapping breaks the rule. It fails on the old mapping from master, with "review and plan are both claude". code-review.md, gates.md, factory-maintainer.md, and the README point at ADR 0027.

Verified: 75 tests pass, the typecheck passes, models.yaml parses, links and frontmatter pass, no touched file with upstream sources shares 12 or more words in a row with them, and the prose scan finds nothing. Not verified: the model IDs, which stay unconfirmed until factory#3.

Model: Kiro, Claude Opus 5.5.

### retro from factory-maintainer at 2026-10-20T15:51:51Z

Issue: factory#39, merged in https://github.com/jabarihunt/chrysalis/pull/12

## What blocked

None

## What the human corrected

None

## What an agent got wrong

None
