---
kind: factory
title: "Phase 4: Write the tool generator, the app setup script, and check.ts"
status: blocked
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/9-tool-generator
pr: https://github.com/jabarihunt/chrysalis/pull/21
blocked_by: code-review
blocks: {code-review: 1}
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

### report from factory-maintainer at 2026-11-12T04:41:42Z

Committed bb8d332 on factory/9-tool-generator. Not pushed.

bun chrysalis/scripts/generate.ts writes each tool's agent files from the agent files, models.yaml, and the stack profiles, and --check reports missing, changed, and stray files. A tool gets agent files only when all four of its classes have a confirmed model or fallback, so the template gets only .kiro/hooks/chrysalis-deny-commands.json and .claude/settings.json. A test fails when the template's models.yaml confirms a model. The command hook parses each shell command and blocks the always-denied list. Claude Code's write hook holds each subagent to its exact scope, with the app read from the branch. ADRs 0032 and 0033 record the design, and answer Q-13, Q-16, and Q-18.

One change from the approved Q-19 behavior: without agent_type, the Claude Code write hook checks only backlog/, instead of blocking edits under apps/. Cursor's docs say it runs the hooks in .claude/settings.json by default and may send no agent name, so blocking apps/ there would stop Cursor's implementers. This needs the human's confirmation.

Verified: 172 tests pass, the typecheck passes, generate.ts --check passes, links, anchors, and YAML pass across the repository, the prose scan finds nothing, and git diff --check is clean. Kiro fired the command hook live in this session and sent the command as tool_input.command, which the hook now reads, along with tool_input.cwd.

Not verified: no denied command was run to watch Kiro block it, no generated agent file has run in any tool because the template can't hold one, and Cursor, Kilo, and Claude Code weren't tested. Q-19 stays open.

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-11-14T02:36:09Z

The factory-maintainer reported one change from the approved Q-19 behavior, as sent: "If the Claude Code write hook blocked edits under apps/ whenever no agent name arrives, it would stop Cursor's implementers from writing app code. So without an agent name, the hook now only blocks edits under backlog/. Named subagents are still held to their exact scope, and check.ts will still catch commits by the TPM or factory-maintainer outside their scopes." Cursor's docs say it runs the hooks in .claude/settings.json by default. This applies to bb8d332 and factory ADR 0032.

The human: "I confirm the Q-19 change"

### report from factory-maintainer at 2026-12-09T01:00:56Z

Pushed e2b68bf on factory/9-tool-generator. It fixes the six findings in the code review on the pull request (https://github.com/jabarihunt/chrysalis/pull/21#issuecomment-7535500021). That review was posted as a plain comment, not with pr-verdict, so the tracker recorded no block and the issue stays at code-review.

- The command hook fails closed. It looks past reserved words such as {, if, and then, reads the commands inside env -S, find -exec, and alias, and blocks a command whose name, or whose git or gh arguments, come from a variable, a substitution, xargs, or an unquoted glob.
- git push must name a remote and a branch, and setting remote push refspecs, push config, or git aliases is denied. The human chose this option.
- Claude Code's write hook checks each edit's real path, and blocks an edit that a symlink sends somewhere else.
- The generator records what it wrote in chrysalis/generated.json, deletes only those files, and refuses to write or delete through a symlink.
- The generator merges its entries into .claude/settings.json and keeps the copy's own. The human chose this option.
- Factory ADR 0034 records the four changes to 0032's design.

Verified: 217 tests pass, including 45 new ones that cover every reproduced bypass. The typecheck passes, generate.ts --check reports current files, and git diff --check is clean. The real hook script blocked each command the review reproduced, and allowed git push origin <branch> and git status.

Not verified: no hook has run inside Claude Code, Cursor, or Kilo, so Q-19 stays open. The link, anchor, and unslop scans weren't run.

Model: Kilo, Claude Opus 5.5.

### report from factory-maintainer at 2026-12-31T06:50:25Z

Pushed 284a165 on factory/9-tool-generator. It fixes the two findings in the code review verdict of 2026-12-31 (https://github.com/jabarihunt/chrysalis/pull/21#issuecomment-8244665223).

- Finding 1: the command hook now parses a here-string or heredoc as commands when a shell reads it, including through a wrapper such as env or sudo. Text sent to any other command stays data, so tracker comments with heredoc bodies still pass. A here-string built from a variable is blocked.
- Finding 2: the hook reads git's --name=value form of --config-env, --git-dir, --work-tree, --namespace, and --super-prefix, so --config-env=alias.x=E is denied like the separate form.
- The human chose to fix only these two findings, not whole categories such as every git -c. Factory ADR 0035 records that the hook guards against mistakes, not evasion, and gates.md points the code review gate to that standard.

Verified: 231 tests pass, including 14 new cases. The typecheck passes, generate.ts --check reports current files, and git diff --check is clean. The real hook script blocked both reproductions from the verdict, and allowed a tracker heredoc that mentions gh api, git push origin factory/9-tool-generator, and git status.

Model: Kilo, Claude Opus 5.5.
