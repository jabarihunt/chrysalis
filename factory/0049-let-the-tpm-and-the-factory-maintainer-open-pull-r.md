---
kind: factory
title: Let the TPM and the factory-maintainer open pull requests
status: blocked
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/49-agents-open-prs
pr: https://github.com/jabarihunt/chrysalis/pull/18
blocked_by: code-review
blocks: {code-review: 3}
prior_status: none
---

## Factory

Copying a PR body into GitHub is a manual step for the human on every pull request, and the copy has broken twice. Let the TPM, and the factory-maintainer on factory issues, open pull requests with their title and body through the tracker CLI. The human still merges, still starts each code review run, and still says when the factory-maintainer pushes.

- Write ADR 0029, which supersedes ADR 0004. It keeps 0004's guards: only the human merges, the CLI has no command that approves or merges, agents can't run `gh pr create` directly, and agents move to a bot account before any unattended run (Q-09). Note that GitHub shows the human as the author, because agents use the human's account. ADR 0026 stays as written.
- Add `pr-open <ref> --title <title> --body-file <path or ->` to the tracker CLI, for the TPM, or the factory-maintainer on factory issues. It needs a remote, a `branch` field, status `ready-for-pr`, and no `pr` link. It opens the pull request against `master` with `gh pr create`, and links it.
- Add `pr-edit <ref> [--title <title>] [--body-file <path or ->]`, for the same agents, to fix a title or body after a review finding.
- Test both with the stubbed `gh`, as the `pr-verdict` tests do.
- Keep `ready-for-pr`. It now means the branch is pushed, and the TPM opens the pull request next.
- Update `AGENTS.md`, `README.md`, `pipeline.md`, `tracker.md`, `tpm.md`, `factory-maintainer.md`, `documentation.md`, `pr-body.md`, the technical-writing skill, and the upstream-sync skill. The factory-maintainer opens the pull request right after the push the human asks for. Remove the rule from factory#47 that posts a PR body alone on the issue, because the body now lives on the pull request. `pr-body.md` gets a title rule.
- Leave the code review gate, the ruleset, the `gh pr create` denial in `chrysalis/templates/agent.md`, and repositories with no remote as they are.

## Comments

### decision from factory-maintainer at 2026-10-25T05:20:47Z

The human: "I'd like to alter the rules so that PRs may be created by the TMP and Factory Maintainer agents, including the title and body. This removed a tifious step from the process. The code review must still be performed by me. Before you make any changes to do this, can you outline what the changes would be?" The factory-maintainer's outline, as sent:

> Here's what the change would touch. Nothing is filed or edited yet. I've read the ADR, the tracker CLI, and the docs, but I haven't drafted any of it.
>
> ## Decision record
>
> - **ADR 0029, "The TPM and the factory-maintainer open pull requests".** It supersedes ADR 0004, and 0004's status becomes "superseded by 0029". It keeps 0004's guards:
>   - Only you merge.
>   - The CLI has no command that approves or merges a PR.
>   - Agents can't run `gh pr create` directly; they go through the CLI, the same way `pr-verdict` works.
>   - Agents move to a bot account before any unattended run (Q-09).
> - **ADR 0026 stays as written.** It says the code review runs "after the human opens the pull request". That ADR is accepted, so ADR 0029 notes that this fact changed instead of editing it. 0026's actual decision, that verdicts go on the PR, still holds.
> - **Security note.** Agents use your GitHub account, so GitHub will show you as the author of every PR they open. The ruleset requires 0 approvals, so your merge stays the only gate on `master`. That part doesn't change.
>
> ## Tracker CLI (`chrysalis/scripts`)
>
> - **`pr-open <ref> --title <title> --body-file -`.** Only the TPM, or the factory-maintainer on factory issues, may run it. It requires:
>   - a remote
>   - a `branch` field on the issue
>   - status `ready-for-pr`
>   - no `pr` link yet
>
>   It runs `gh pr create` against `master` and sets the `pr` link itself.
> - **`pr-edit <ref> [--title] [--body-file]`.** Same permissions. It updates the title or body after a review finding, so you don't have to edit the PR by hand. Both PR #16 and PR #17 needed that.
> - **Tests** use a stubbed `gh`, like the existing `pr-verdict` tests.
>
> ## Workflow docs
>
> - **`AGENTS.md`:** "Humans open and merge pull requests" becomes "humans merge pull requests". The TPM and the factory-maintainer open them through the CLI.
> - **`pipeline.md`:**
>   - The roles table moves "opens pull requests" from you to the TPM.
>   - The diagram's "Human opens the pull request" node changes to the TPM.
>   - Step 12 drops posting the body on the issue.
>   - Step 13 has the TPM push, set `ready-for-pr`, and run `pr-open`. Step 14 drops the separate link step.
>   - The Git rules and the human approvals table lose "opening".
> - **`tracker.md`:** the command table gains the two new commands, and the "no command that opens" sentence changes. The `pr` field row changes from "once the human opens it" to "once the TPM opens it". In the `report` row, I'd remove the PR-body-comment rule from factory#47, because the body lives on the PR now.
> - **`tpm.md`:** `ready-for-pr` leaves the list of statuses waiting on you.
> - **`factory-maintainer.md`:**
>   - Step 6 fills the template, pushes, sets `ready-for-pr`, and opens the PR with `pr-open`.
>   - Step 8 fixes body findings with `pr-edit`.
> - **Smaller wording changes:**
>   - `documentation.md`: the TPM opens the PR with the body.
>   - `pr-body.md`: the header names who opens the PR, and adds a title rule: imperative, sentence case, under 70 characters.
>   - The technical-writing skill: "before opening the pull request" changes to "before reviewing and merging".
>   - The upstream-sync skill: the factory-maintainer opens the PR.
>   - The README intro: you merge the PRs; you don't open them.
> - **Unchanged:**
>   - The code review gate, including "the human starts that run"
>   - The ruleset
>   - The `gh pr create` denial in `agent.md`
>   - Repos with no remote, where no PR exists
>
> ## Status `ready-for-pr`
>
> I'd keep this status and change its meaning to "pushed and ready, and the TPM opens the PR next". `pr-open` would require it, which checks that the gates and the docs step finished first. Dropping the status would mean code and test changes across the status rules, for little gain.
>
> ## Questions before I file it
>
> 1. **What does "the code review must still be performed by me" mean?** I read it as: you keep starting the code review agent's run, as now, and you merge. If you also want to review each PR yourself before merge, that's a different rule, so tell me.
> 2. **Should agents still wait for you to say "push"?** Right now the factory-maintainer pushes only when you ask. I'd recommend pushing and opening the PR without asking. The PR can't merge without you, and the code review still runs. You may still want a checkpoint before anything reaches GitHub, though.
>
> This is one factory issue, with two commits: the CLI change, then the docs and the ADR. I'd do it next, ahead of the stack session. Want me to file it with this scope once you've answered the two questions?

The human: "1. Correct 2. I still prefer to say when to push. However, a PR can be created when pushed." So the human keeps starting each code review run and merges. The factory-maintainer still pushes only when the human asks, and opens the pull request right after that push. The app pipeline's push rule is unchanged.

### report from factory-maintainer at 2026-10-25T05:30:41Z

Committed 69e8e3a and 450ce2d on factory/49-agents-open-prs.

- 69e8e3a, the tracker CLI: `pr-open <ref> --title --body-file` opens the issue's pull request into `master` with `gh pr create` and sets the `pr` field. Only the TPM, or the factory-maintainer for factory issues, may run it. It refuses to run without a remote, unless the issue is `ready-for-pr` with a linked branch and no linked pull request, unless this clone's `origin/<branch>` exists and matches the local branch, and unless the title is one line of 70 characters or fewer and the body has the `Issue: <ref>` line. If linking fails after the pull request opens, the error names the URL to link. `pr-edit <ref> [--title] [--body-file]` changes the title or body with the same checks, only while the issue is `ready-for-pr`, `code-review`, or blocked by the code review gate, and only on an open pull request. Neither approves or merges. The fake gh learned `gh pr create` and `gh pr edit`, and `tracker-pr-open.test.ts` adds 8 tests.
- 450ce2d, the docs: ADR 0029 supersedes ADR 0004, with its fingerprint added. ADR 0004's status line is the only change to it, and ADR 0026 is unchanged. `AGENTS.md`, `README.md`, `pipeline.md` (roles, diagram, steps 12 to 14, statuses, human approvals, Git), `tracker.md` (commands, a new Pull requests section, the `pr` field, the `report` row), `tpm.md`, `factory-maintainer.md` steps 6 and 8, `documentation.md`, `pr-body.md` with the title rule, the technical-writing skill, and the upstream-sync skill now match. The rule from factory#47 that posts a PR body alone on the issue is gone.

Verified: `bun test chrysalis/scripts` passes 88 tests, and the typecheck passes. Every link and anchor in the 12 changed Markdown files resolves, and their frontmatter parses. The prose scan of the diff found nothing. The technical-writing and upstream-sync skills share no run of 12 or more words with their upstream sources at the pinned commits.

Not verified: `pr-open` and `pr-edit` against real GitHub. The tests use the fake gh. The first real run is this issue's own pull request, if the human agrees.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-25T05:33:43Z

## Summary

The TPM, and the factory-maintainer for factory work, now open each pull request with its title and body through `tracker pr-open`. The human still merges, starts each code review run, and says when the factory-maintainer pushes.

```text
chrysalis/
  scripts/tracker.ts                     pr-open and pr-edit commands
  scripts/lib/tracker/rules.ts           who may open or edit, and the checks before gh runs
  scripts/lib/tracker/pr.ts              the gh pr create and gh pr edit calls
  scripts/tests/tracker-pr-open.test.ts  8 tests against the fake gh
  docs/adr/0029-...                      supersedes ADR 0004
  workflow/, agents/, templates/, skills/ say who opens pull requests now
```

Issue: factory#49
Spec: None

## Acceptance criteria

None. The code review checks the issue body and its decision comments.

## Changes

- Agents: `tpm.md` no longer waits on the human at `ready-for-pr`, and fixes title or body findings with `pr-edit`. In `factory-maintainer.md`, step 6 opens the pull request right after the push the human asks for. Step 8 fixes title or body findings with `pr-edit`. `documentation.md` says the TPM opens the pull request with its body.
- Skills: the technical-writing skill says the human reads the body before reviewing and merging. The upstream-sync skill has the factory-maintainer open the pull request.
- Workflow: in `pipeline.md`, the roles, the diagram, and steps 12 to 14 say the TPM opens pull requests. So do the `ready-for-pr` status, the human approvals table, and the Git rules. `tracker.md` lists both commands and adds a Pull requests section. It also drops the factory#47 rule that put the PR body on the issue.
- Templates: `pr-body.md` says who opens the pull request, and asks for a title of 70 characters or fewer, as an imperative sentence.
- Scripts and tests: `pr-open` checks the agent, the issue, the pushed branch, the title, and the body's `Issue:` line before it calls `gh pr create`. Then it links the pull request. `pr-edit` changes the title or body until the code review passes. Neither approves or merges.
- ADRs: ADR 0029 supersedes ADR 0004 and keeps its guards against agent merges. ADR 0004's status line is its only change, and ADR 0026 is unchanged.
- Docs: `AGENTS.md` and the README say the human merges the pull requests that the TPM opens.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
bun run --cwd chrysalis/scripts typecheck
git diff --stat master...factory/49-agents-open-prs
```

The tests report 88 pass and 0 fail. The typecheck prints only `tsc --project .`, with no errors. The diff stat shows 18 files changed, with 406 insertions and 36 deletions.

Before, the human copied each PR body into GitHub and opened the pull request. After, the TPM or the factory-maintainer opens it with `tracker pr-open`. The human opened this one by hand, under the rules on `master`.

## Risks and follow-ups

- Reverting the two commits restores the old rule, including ADR 0004's status line. No data changes.
- Agents use the human's GitHub account, so GitHub shows the human as the author of every pull request they open. The ruleset requires no approvals, so the human's merge stays the only gate on `master`.
- `pr-open` and `pr-edit` have run only against the fake gh. Their first run against GitHub is the next factory change's pull request.
- Agents still need a bot account before any unattended run. Q-09 tracks it.

### report from factory-maintainer at 2026-10-27T02:33:17Z

## Summary

The TPM, and the factory-maintainer for factory work, now open each pull request with its title and body through `tracker pr-open`. The human still merges, starts each code review run, and says when the factory-maintainer pushes.

```text
chrysalis/
  scripts/tracker.ts                     pr-open and pr-edit commands
  scripts/lib/tracker/rules.ts           who may open or edit, and the checks before gh runs
  scripts/lib/tracker/pr.ts              the gh pr create and gh pr edit calls
  scripts/lib/tracker/github.ts          origin read only from github.com, tokens kept out of errors
  scripts/tests/tracker-pr-open.test.ts  11 tests against the fake gh
  docs/adr/0029-...                      supersedes ADR 0004
  workflow/, agents/, templates/, skills/ say who opens pull requests now
```

Issue: factory#49
Spec: None

## Acceptance criteria

None. The code review checks the issue body and its decision comments.

## Changes

- Agents: `tpm.md` no longer waits on the human at `ready-for-pr`, and fixes title or body findings with `pr-edit`. In `factory-maintainer.md`, step 6 opens the pull request right after the push the human asks for. Step 8 fixes title or body findings with `pr-edit`. `documentation.md` says the TPM opens the pull request with its body.
- Skills: the technical-writing skill says the human reads the body before reviewing and merging. The upstream-sync skill has the factory-maintainer open the pull request.
- Workflow: in `pipeline.md`, the roles, the diagram, and steps 12 to 14 say the TPM opens pull requests. So do the `ready-for-pr` status, the human approvals table, and the Git rules, which also name the factory-maintainer. `tracker.md` lists both commands and adds a Pull requests section. It also drops the factory#47 rule that put the PR body on the issue.
- Templates: `pr-body.md` says who opens the pull request, and asks for a title of 70 characters or fewer, as an imperative sentence.
- Scripts and tests: `pr-open` checks the agent, the issue, the pushed branch, the title, and the body's `Issue:` line before it calls `gh pr create`. Then it links the pull request. `pr-edit` changes the title or body until the code review passes. Neither approves or merges. `parseRepoUrl` reads origin only when the URL starts with a GitHub form, and errors show `***` in place of a username or token in the URL.
- ADRs: ADR 0029 supersedes ADR 0004 and keeps its guards against agent merges. ADR 0004's status line is its only change, and ADR 0026 is unchanged.
- Docs: `AGENTS.md` and the README say the human merges the pull requests that the TPM opens.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
bun run --cwd chrysalis/scripts typecheck
git diff --stat master...factory/49-agents-open-prs
```

The tests report 93 pass and 0 fail. The typecheck prints only `tsc --project .`, with no errors. The diff stat shows 21 files changed, with 493 insertions and 41 deletions.

Before, the human copied each PR body into GitHub and opened the pull request. After, the TPM or the factory-maintainer opens it with `tracker pr-open`. The human opened this one by hand, under the rules on `master`.

## Risks and follow-ups

- Reverting the commits restores the old rule, including ADR 0004's status line. No data changes.
- Agents use the human's GitHub account, so GitHub shows the human as the author of every pull request they open. The ruleset requires no approvals, so the human's merge stays the only gate on `master`.
- The GitHub tracker reads origin with the same stricter check when `app.yaml` sets no `tracker.repo`. An origin in another form, such as `http://` or `git://`, now needs `tracker.repo`.
- `pr-open` and `pr-edit` have run only against the fake gh. Their first run against GitHub is the next factory change's pull request.
- Agents still need a bot account before any unattended run. Q-09 tracks it.

### report from factory-maintainer at 2026-10-27T02:49:27Z

Fixed the findings in the code review verdict (https://github.com/jabarihunt/chrysalis/pull/18#issuecomment-6394055734) in 3210450, and a problem that fix introduced in b7d5a38. The human pushed both, so the head of PR #18 is b7d5a38. The human also replaced the PR body with the one in the previous comment. Verified: the body on GitHub matches that comment.

- 3210450: `parseRepoUrl` reads origin only from a URL that starts with one of git's GitHub forms. `pr-open` refuses a clone that has `origin/<branch>` but no local branch. A title with any control character, carriage returns included, is refused. The body needs `Issue: <ref>` exactly, on a line of its own. The pipeline's Git rule names the factory-maintainer next to the TPM, and the tracker guide lists the checks.
- b7d5a38: the anchored check refused `https://<user or token>@github.com/` origins, which the old check read, and both refusals printed the whole origin URL, token included. It now reads that form, still requiring the host `github.com`, and the `pr-open` and GitHub adapter errors show `***` in place of a username or token.

Verified: `bun test chrysalis/scripts` passes 93 tests, and the typecheck passes. The new tests in each commit failed on the code before it. The prose scan of the diff found nothing. Ready for a rerun.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-28T01:24:57Z

## Summary

The TPM, and the factory-maintainer for factory work, now open each pull request with its title and body through `tracker pr-open`. The human still merges, starts each code review run, and says when the factory-maintainer pushes.

```text
chrysalis/
  scripts/tracker.ts                     pr-open and pr-edit commands
  scripts/lib/tracker/rules.ts           who may open or edit, and the checks before gh runs
  scripts/lib/tracker/pr.ts              the gh pr create and gh pr edit calls
  scripts/lib/tracker/github.ts          origin read only from github.com, its URL kept out of errors
  scripts/tests/tracker-pr-open.test.ts  12 tests against the fake gh
  docs/adr/0029-...                      supersedes ADR 0004
  workflow/, agents/, templates/, skills/ say who opens pull requests now
```

Issue: factory#49
Spec: None

## Acceptance criteria

None. The code review checks the issue body and its decision comments.

## Changes

- Agents: `tpm.md` no longer waits on the human at `ready-for-pr`, and fixes title or body findings with `pr-edit`. In `factory-maintainer.md`, step 6 opens the pull request right after the push the human asks for. Step 8 fixes title or body findings with `pr-edit`. `documentation.md` says the TPM opens the pull request with its body.
- Skills: the technical-writing skill says the human reads the body before reviewing and merging. The upstream-sync skill has the factory-maintainer open the pull request.
- Workflow: in `pipeline.md`, the roles, the diagram, and steps 12 to 14 say the TPM opens pull requests. So do the `ready-for-pr` status, the human approvals table, and the Git rules, which also name the factory-maintainer. `tracker.md` lists both commands and adds a Pull requests section. It also drops the factory#47 rule that put the PR body on the issue.
- Templates: `pr-body.md` says who opens the pull request, and asks for a title of 70 characters or fewer, as an imperative sentence.
- Scripts and tests: `pr-open` checks the agent, the issue, the pushed branch, the title, and the body's `Issue:` line before it calls `gh pr create`. Then it links the pull request. `pr-edit` changes the title or body until the code review passes. Neither approves or merges. `parseRepoUrl` reads origin only when the URL starts with a GitHub form. When origin is refused, the error lists the forms that work and leaves out the URL, which can hold a token.
- ADRs: ADR 0029 supersedes ADR 0004 and keeps its guards against agent merges. ADR 0004's status line is its only change, and ADR 0026 is unchanged.
- Docs: `AGENTS.md` and the README say the human merges the pull requests that the TPM opens.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
bun run --cwd chrysalis/scripts typecheck
git diff --stat master...factory/49-agents-open-prs
```

The tests report 94 pass and 0 fail. The typecheck prints only `tsc --project .`, with no errors. The diff stat shows 22 files changed, with 519 insertions and 42 deletions.

Before, the human copied each PR body into GitHub and opened the pull request. After, the TPM or the factory-maintainer opens it with `tracker pr-open`. The human opened this one by hand, under the rules on `master`.

## Risks and follow-ups

- Reverting the commits restores the old rule, including ADR 0004's status line. No data changes.
- Agents use the human's GitHub account, so GitHub shows the human as the author of every pull request they open. The ruleset requires no approvals, so the human's merge stays the only gate on `master`.
- The GitHub tracker reads origin with the same stricter check when `app.yaml` sets no `tracker.repo`. An origin in another form, such as `http://` or `git://`, now needs `tracker.repo`.
- `pr-open` and `pr-edit` have run only against the fake gh. Their first run against GitHub is the next factory change's pull request.
- Agents still need a bot account before any unattended run. Q-09 tracks it.

### report from factory-maintainer at 2026-10-28T01:33:48Z

Fixed the findings in the second code review verdict (https://github.com/jabarihunt/chrysalis/pull/18#issuecomment-6432574861) in f81fdfb. The human pushed it, so the head of PR #18 is f81fdfb. The human also replaced the PR body with the one in the previous comment. Verified: the body on GitHub matches that comment.

- The title check runs on the title as given, before trimming, and refuses U+0000 to U+001F, U+007F to U+009F, U+2028, and U+2029. Only spaces are trimmed after it.
- The body's `Issue: <ref>` line must match exactly. The check reads the lines before the body is trimmed, so trailing spaces on a last line still fail.
- When `pr-open` or the GitHub adapter refuses origin, the error lists the URL forms that work and leaves out origin's URL. `redactUrl` and its test are gone. The tracker guide's Pull requests section says so, and states the title and body rules as the code checks them.

Verified: `bun test chrysalis/scripts` passes 94 tests, and the typecheck passes. The four new or changed tests fail on b7d5a38's code. Four origins that carry a username or token, including the scp-like `user@host:path` form, run through both `pr-open` and the GitHub adapter, and none prints the secret. The prose scan of the diff found nothing. Ready for a rerun.

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-10-28T02:23:43Z

The code review gate blocked a third time on PR #18 (https://github.com/jabarihunt/chrysalis/pull/18#issuecomment-6458600294), so the factory-maintainer stopped and asked the human how to proceed. Its options, as sent:

> 1. **An edit withdraws the pass (my recommendation).** After `pr-edit` changes the title or body, it sets `chrysalis/code-review` on the head commit to `pending`, with "Title or body changed after the last verdict. Rerun the code review." This follows the existing rule in `gates.md`: a pass holds only while the gate's inputs stay the same, and the code review gate reads the PR body. It closes every path, including the status round-trip, because the status lives on GitHub where you merge. I'd add a test for pass, then edit, then a pending status. I'd also fix the mislabeled test and update the tracker guide, the ADR 0029 wording, and the TPM and factory-maintainer steps to say that an edit needs a rerun. This adds a fourth review.
> 2. **Remove `pr-edit` from this PR.** Keep `pr-open`, which is what you asked for. A title or body finding would again mean you edit the PR by hand. That has happened on three of the last four PRs, but this option has the least code and the lowest chance of another block.
> 3. **Waive the gate for this PR**, as ADR 0028 allows. I don't recommend it. It would merge a known gap, and fixing it later would need the new factory issue you've asked me not to create.

The human: "Option 1". Earlier, the human said not to create a new factory issue for these findings, so the fix stays on factory#49.

### report from factory-maintainer at 2026-10-28T02:27:00Z

## Summary

The TPM, and the factory-maintainer for factory work, now open each pull request with its title and body through `tracker pr-open`. The human still merges, starts each code review run, and says when the factory-maintainer pushes.

```text
chrysalis/
  scripts/tracker.ts                     pr-open and pr-edit commands
  scripts/lib/tracker/rules.ts           who may open or edit, and the checks before gh runs
  scripts/lib/tracker/pr.ts              the gh calls, and the pending status an edit sets
  scripts/lib/tracker/github.ts          origin read only from github.com, its URL kept out of errors
  scripts/tests/tracker-pr-open.test.ts  14 tests against the fake gh
  docs/adr/0029-...                      supersedes ADR 0004
  workflow/, agents/, templates/, skills/ say who opens pull requests now
```

Issue: factory#49
Spec: None

## Acceptance criteria

None. The code review checks the issue body and its decision comments.

## Changes

- Agents: `tpm.md` no longer waits on the human at `ready-for-pr`, and fixes title or body findings with `pr-edit`. In `factory-maintainer.md`, step 6 opens the pull request right after the push the human asks for. Step 8 fixes title or body findings with `pr-edit`. Both files say a code review rerun follows every edit. `documentation.md` says the TPM opens the pull request with its body.
- Skills: the technical-writing skill says the human reads the body before reviewing and merging. The upstream-sync skill has the factory-maintainer open the pull request.
- Workflow: in `pipeline.md`, the roles, the diagram, and steps 12 to 14 say the TPM opens pull requests. So do the `ready-for-pr` status, the human approvals table, and the Git rules, which also name the factory-maintainer. `gates.md` says the code review gate reads the title and body, so an edit withdraws its pass. `tracker.md` lists both commands and adds a Pull requests section. It also drops the factory#47 rule that put the PR body on the issue.
- Templates: `pr-body.md` says who opens the pull request, and asks for a title of 70 characters or fewer, as an imperative sentence.
- Scripts and tests: `pr-open` checks the agent, the issue, the pushed branch, the title, and the body's `Issue:` line before it calls `gh pr create`. Then it links the pull request. Before `pr-edit` changes a title or body, it sets the code review status to `pending`, which withdraws any pass. Neither command approves or merges. `parseRepoUrl` reads origin only when the URL starts with a GitHub form. When origin is refused, the error lists the forms that work and leaves out the URL, which can hold a token.
- ADRs: ADR 0029 supersedes ADR 0004 and keeps its guards against agent merges. ADR 0004's status line is its only change, and ADR 0026 is unchanged.
- Docs: `AGENTS.md` and the README say the human merges the pull requests that the TPM opens.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
bun run --cwd chrysalis/scripts typecheck
git diff --stat master...factory/49-agents-open-prs
```

The tests report 96 pass and 0 fail. The typecheck prints only `tsc --project .`, with no errors. The diff stat shows 23 files changed, with 583 insertions and 44 deletions.

Before, the human copied each PR body into GitHub and opened the pull request. After, the TPM or the factory-maintainer opens it with `tracker pr-open`. The human opened this one by hand, under the rules on `master`.

## Risks and follow-ups

- Reverting the commits restores the old rule, including ADR 0004's status line. No data changes.
- Agents use the human's GitHub account, so GitHub shows the human as the author of every pull request they open. The ruleset requires no approvals, so the human's merge stays the only gate on `master`.
- The GitHub tracker reads origin with the same stricter check when `app.yaml` sets no `tracker.repo`. An origin in another form, such as `http://` or `git://`, now needs `tracker.repo`.
- `pr-open` and `pr-edit` have run only against the fake gh. Their first run against GitHub is the next factory change's pull request.
- Agents still need a bot account before any unattended run. Q-09 tracks it.

### report from factory-maintainer at 2026-10-28T02:41:45Z

Fixed the finding in the third code review verdict (https://github.com/jabarihunt/chrysalis/pull/18#issuecomment-6458600294) in d0377b3, as the human chose in the decision comment above. The human pushed it, so the head of PR #18 is d0377b3. The human also replaced the PR body with the one in the previous comment. Verified: the body on GitHub matches that comment.

- Before `pr-edit` changes a title or body, it sets `chrysalis/code-review` on the head commit to `pending`, with "Title or body changed after the last verdict. Rerun the code review." If that call fails, it changes nothing. Only a new `pr-verdict` pass sets the status back to success. This covers every path to an edit, including moving the issue from `code-review` back to `ready-for-pr`.
- `gates.md` says the code review gate takes the pull request's title and body, and that `pr-edit` withdraws its pass. The tracker guide, `tpm.md`, and steps 8 and 9 of `factory-maintainer.md` say a rerun follows every edit.
- ADR 0029 now says `pr-edit` withdraws any code review pass, in place of "until the code review passes". ADR 0029 is new on this branch and not on master, so the rule against editing accepted ADRs doesn't apply yet. Its fingerprint is updated in the same commit.
- The test that claimed to cover "not after it passes" is renamed to what it checks. New tests cover an edit after a pass, at `code-review` and after a move back to `ready-for-pr`, and a failed status call that leaves the pull request unchanged.

Verified: `bun test chrysalis/scripts` passes 96 tests, and the typecheck passes. The three changed tests fail on f81fdfb's code. Every link in the changed files resolves, and the prose scan of the diff found nothing. Ready for a rerun.

Model: Kiro, Claude Opus 5.5.
