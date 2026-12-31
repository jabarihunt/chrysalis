---
status: accepted
date: 2026-12-31
---

# 0035. The command hook guards against mistakes, not evasion

The command hook that 0032 and 0034 describe stops an agent that writes a denied command, such as `gh pr merge 21` or `git rebase master`, including inside a compound command, a subshell, `sh -c`, or a script a shell reads from a here-string or heredoc. It doesn't stop an agent that sets out to get around it. Git and the shell have many ways to run a command that never appears on the command line: git config keys such as `core.fsmonitor`, environment variables such as `GIT_EXTERNAL_DIFF` and `BASH_ENV`, options such as `git difftool -x`, and a script the agent writes to a file and runs. A hook that reads command text can't close all of them, and each new rule makes allowed commands harder to write.

So a code review judges the hook against this standard. A finding blocks when an agent could reach a denied command by writing it in a form agents use for ordinary work. A route that only an agent trying to get around the rules would take is a note, not a block. Stopping evasion needs enforcement outside the agent's shell: GitHub's branch rules on `master`, `check.ts` on every commit, an agent account that can't merge, which Q-09 asks about, or a sandbox.

## Considered options

- Block whole categories: every `git -c`, every `GIT_*` and `BASH_ENV` assignment, and every shell that reads its program from standard input. This closes more routes but still can't stop a script written to a file, and agents lose ordinary commands.
- Run agent commands in a sandbox. This is the only way to enforce the rules against evasion, and it's a larger change than the generator.

## Consequences

- The hook and its tests cover the forms of each denied command that agents write. Routes such as `git -c core.fsmonitor=...` stay open.
- A prompt injection that tells an agent to get around the hook can still succeed. GitHub's rules stop a push to `master`, and only the agent's account permissions stop a merge.
