---
kind: factory
title: Let the TPM and the factory-maintainer open pull requests
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/49-agents-open-prs
pr: none
blocked_by: none
blocks: {}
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
