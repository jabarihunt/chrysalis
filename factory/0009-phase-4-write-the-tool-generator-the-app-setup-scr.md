---
kind: factory
title: "Phase 4: Write the tool generator, the app setup script, and check.ts"
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/9-tool-generator
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Write the generator for `.cursor/agents/`, `.kilo/agents/`, `.kiro/agents/`, `.kiro/hooks/`, `.claude/agents/`, and `.claude/settings.json`, the app setup script, and `check.ts`. The app setup script's tests run it end to end in a temporary folder. The generated deny rules cover the whole always-denied list in `chrysalis/templates/agent.md`, which includes `gh api`, not only `gh pr merge`.

Owner: Agent
When: After phase 3

## Comments

### decision from factory-maintainer at 2026-10-24T20:03:26Z

The human asked: "In that case, if we add IDs right now and someone clones the repo in two months, the models may or may not be retired. Is it better to set the IDs when the factory is instantiated?" The factory-maintainer proposed confirming model IDs per copy instead of in the template: the template ships the rules and dated, unconfirmed suggestions, a re-runnable setup step in the copy picks and confirms each tool's models, and the template's own confirmations for its evals don't reach copies. factory#44 tracks the work. The human: "Yes please!"

### decision from factory-maintainer at 2026-10-24T20:52:18Z

The factory-maintainer flagged this risk, as sent: "The generator's Cursor, Kilo, and Claude Code output will ship without anyone having run it in those tools. The first copy to use one of them would be the first test." Factory work now happens only in Kiro, and the generator still writes files for all four tools. The human: "I'm OK with the risk you mentioned."

### decision from factory-maintainer at 2026-10-25T02:32:11Z

The human asked: "My words weren't robust, the rules are correct. The problem is we keep breaking them. How can we stop that from happening again? Is the factory#9 check enough?" The factory-maintainer's proposal, as sent: "1. Now, as one small issue: A test in bun test chrysalis/scripts, which my verify step and every code review already run. It would record a fingerprint of each accepted ADR's text, leaving out the status line. It fails when that text changes, with an error that names the rule and what to do instead. New ADRs get a fingerprint when they're added. A rename fix means updating the fingerprint deliberately, which shows up in the diff for the reviewer. Fix step 3 so it leaves accepted ADRs out, and says what to do when one goes stale: leave it, and write a new ADR if the change alters its decision. 2. Later, with factory#9 and factory#11: move the check into check.ts, comparing against master so no fingerprints are needed. factory#11 then makes it a required status check." Asked whether to file this as an issue and do it right after factory#45, the human: "Yes please". factory#46 tracks the first part.

### decision from factory-maintainer at 2026-11-12T03:48:02Z

The factory-maintainer proposed splitting this issue into three pull requests, in this order: the generator stays on factory#9, check.ts gets a new issue because its check 10 runs the generator, and app setup gets a new issue with factory#10 folded in, because factory#10 changes the same script and adds one check.ts check. The human: "The split looks good"

factory#50 tracks check.ts, and factory#51 tracks app setup.

### decision from factory-maintainer at 2026-11-12T03:48:02Z

The factory-maintainer proposed closing the phase 4 questions with their current defaults, recorded in one ADR:
- Q-16, Kiro writes: each agent gets an fs_write deny rule that matches ** and excludes its write scope, plus an allow rule for the scope.
- Q-18, Cursor gate agents: no readonly flag, and check.ts fails any commit by an agent whose write scope is empty.
- Q-19, Claude Code: the PreToolUse hook enforces the scope of the agent that agent_type names. Without agent_type, the session is the TPM or the factory-maintainer, so the hook blocks edits under apps/. An unknown name gets no writes. Q-19 stays open until someone tests it in Claude Code.
- Q-13: Kilo subagents get hidden: true. The other tools have no documented way to hide them.
The human: "The recommendations looks good"

### decision from factory-maintainer at 2026-11-12T04:27:11Z

The human asked whether model IDs can be confirmed automatically. The factory-maintainer answered that Kiro (kiro-cli chat --list-models --format json), Cursor (cursor-agent models), and Kilo (kilo models) list the IDs an account may use, and that Claude Code can be checked with a one-line claude -p --model prompt. It proposed a script, in factory#44's pull request, that confirms each listed ID with the date and prints the family's other IDs for a missing one, while the template still never commits a confirmed ID and the eval runner confirms in its scratch folder.

On write-scope patterns, it recommended that Claude Code's write hook read the app from the checked-out branch and that app's stack from its app.yaml, so it enforces the exact scope, while Kiro and Kilo keep patterns where <app> becomes * and stack:<layer> becomes the union across stack profiles, with check.ts as the exact check in every tool. Kiro can't do better, because a subagent's own hooks don't fire and hook input carries no agent name (https://github.com/kirodotdev/Kiro/issues/12163).

The human: "I agree with both, please proceed."
