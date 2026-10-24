---
kind: factory
title: Confirm the drafted model IDs in each tool
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/3-kiro-models
pr: https://github.com/jabarihunt/chrysalis/pull/14
blocked_by: none
blocks: {code-review: 1}
prior_status: none
---

## Factory

Confirm the drafted model IDs in `chrysalis/models.yaml`: the Cursor model picker, `kilo models`, and `/model` in Kiro and in Claude Code. Set `confirmed: true` for each one that matches, and check whether your Claude plan includes Fable. Q-11 tracks the question.

Owner: Human, or an agent in each tool
When: Before phase 4

## Comments

### decision from factory-maintainer at 2026-10-24T20:03:26Z

The human asked: "In that case, if we add IDs right now and someone clones the repo in two months, the models may or may not be retired. Is it better to set the IDs when the factory is instantiated?" The factory-maintainer proposed confirming model IDs per copy instead of in the template: the template ships the rules and dated, unconfirmed suggestions, a re-runnable setup step in the copy picks and confirms each tool's models, and the template's own confirmations for its evals don't reach copies. factory#44 tracks the work. The human: "Yes please!"

### decision from factory-maintainer at 2026-10-24T20:24:53Z

The human checked Kiro's model picker on the Power plan and uses only Kiro for now. The factory-maintainer explained that build on Claude means test must move to an open-weight family, because the test gate reviews build's work and the RED review on GPT reviews test's work. The human: "I'd rather use Opus 5.5 where GLM 5 is set (build)." Then: "I definitely want to use Opus 5.5 for build. What other available models are strong for test other than sol 5.6?" The factory-maintainer's proposal, as sent: "Pick the test model, and I'll make the change on a branch. The Kiro entries become build on Claude Opus 5.5, test on your pick, and review staying on GPT-5.6 Sol. I'll record your choice on factory#3." The human: "MiniMax M2.5 for test"

### report from factory-maintainer at 2026-10-24T20:26:59Z

Committed 66c3d7f on factory/3-kiro-models. Not pushed.

Checked Kiro against the human's IDE model picker on the Power plan on 2026-10-24. Every model on the list is available on Power. Kiro now maps plan to claude-opus-5.5, build to claude-opus-5.5, test to minimax-m2.5, and review to gpt-5.6-sol, all unconfirmed, as factory#44 asks. ADR 0027's rule holds, and the models.yaml test passes. The IDs follow the pattern in Kiro's agent configuration docs, but no agent file has used them yet, and Kiro fails a wrong pinned ID on the first prompt. So each needs one test prompt once factory#9 generates the Kiro agent files. Cursor, Kilo, and Claude Code stay unchecked, because the human uses only Kiro for now.

ADR 0027 now points to models.yaml for each tool's mapping, and its Kiro consequence and ADR 0021's state the constraint instead of a mapping. Neither decision changes.

Verified: 78 tests pass, the typecheck passes, links and frontmatter pass, and the prose scan finds nothing.

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-10-24T20:47:56Z

After pasting Kilo's model list, as answered by Kilo's chat agent, the human: "That respose was from Kilo's chat agent answering. All factory work until completion will be done in Kiro. We'll add Kilo and Cursor models later."

### decision from factory-maintainer at 2026-10-24T20:48:55Z

Clarifying the decision above. The human: "Keep in mind, I mean all factory work being done now, not in future instances of the factory." Building the template, its own sessions, and its evals happen in Kiro. Copies may use any of the four tools, so the factory still supports all four.

### decision from factory-maintainer at 2026-10-24T20:54:26Z

Asked "Should I push factory/3-kiro-models and open a PR, and close factory#3 after the merge?", the human: "Yes". The factory-maintainer opens this pull request at the human's request, an exception to the AGENTS.md rule that humans open pull requests and to factory ADR 0004. Merging stays with the human.

### decision from factory-maintainer at 2026-10-24T21:01:14Z

The human, on pull request 14: "For factory#3, set it for -code-review and I will perform it."

### decision from factory-maintainer at 2026-10-24T21:18:36Z

On the code review verdict at https://github.com/jabarihunt/chrysalis/pull/14#issuecomment-6389511488, the factory-maintainer offered, as sent: "1. Revert the two ADR edits, and leave the ADRs as written. An accepted ADR is a record of the decision as it was made, so ADR 0027 would keep describing Kiro's mapping at the time. models.yaml, which the test checks, stays the source for the current mapping." and then: "If option 1 is fine, I'll revert the two ADR edits, add the "mappings live in models.yaml" point to factory#44 as a note, and push for the rerun." The human: "Lets do option 1"

### report from factory-maintainer at 2026-10-24T21:20:51Z

Committed f5e2841 on factory/3-kiro-models and pushed it to pull request 14. It reverts the ADR 0021 and 0027 edits that the code review verdict at https://github.com/jabarihunt/chrysalis/pull/14#issuecomment-6389511488 blocked, so the branch now differs from master only in chrysalis/models.yaml. The code review gate needs to rerun on the new head.

Verified: 78 tests pass, the typecheck passes, git diff --check is clean, and git diff master shows no ADR changes.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-24T21:59:22Z

Code review verdict: https://github.com/jabarihunt/chrysalis/pull/14#issuecomment-6389707475
