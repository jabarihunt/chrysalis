---
status: accepted
date: 2026-12-09
---

# 0034. The command hook fails closed, and the generator owns only what it wrote

The code review of the first generator found ways around the limits that 0032 describes, and ways the generator could delete or overwrite files it didn't write. This ADR changes four of 0032's choices.

- The command hook parses shell text, but it can't know a value the shell decides when it runs the command. So when a command name, or a `git` or `gh` argument that decides whether the command is denied, comes from a variable, a command substitution, `xargs`, or an unquoted glob, the hook blocks the command and tells the agent to write it out. It also looks past reserved words such as `{`, `if`, and `then`, and reads the commands inside `env -S`, `find -exec`, and `alias`. A parser can't model every shell feature, so the hook blocks what it can't read instead of allowing it.
- `git push` must name a remote and a branch, as in `git push origin <branch>`. Without them, `remote.<name>.push` and `push.default` decide where the push goes, and either can send it to `master`. The hook also denies setting those keys and git aliases with `git -c` or `git config`.
- Claude Code's write hook checks the real path of each edit. When a symlink makes the real path differ from the path the agent named, the hook blocks the edit and tells the agent to use the real path.
- The generator records the files and settings entries it wrote in `chrysalis/generated.json`, and deletes only files listed there that it no longer generates. It leaves other files in the agent folders alone and reports them. It refuses to write or delete through a symlink. In `.claude/settings.json` it owns only the always-denied `permissions.deny` entries and the `hooks.PreToolUse` entries that run a script in `chrysalis/scripts/hooks/`, and merges them into whatever the copy has.

## Considered options

- Replace the hand-written parser with a full shell parser. The parser would still have to decide what to do with values known only at run time, so failing closed is needed either way. It would also add a dependency to the hooks that run before every command.
- Read the effective push config before allowing a push without a branch. The config can change between the hook and the push, and an agent loses nothing by naming the branch.
- Write the generator's Claude Code settings to `.claude/settings.local.json` and leave `settings.json` to the copy. Claude Code treats the local file as personal and git ignores it, so a fresh clone would lack the deny rules.
- Mark each generated file with a header instead of a manifest. Settings entries can't carry a header, and a header can be copied into a file the generator didn't write.

## Consequences

- Agents write commands with literal names and arguments. A loop or script that builds a `git` or `gh` command from a variable is blocked, even when its value would be allowed.
- A copy's owner can keep their own agents in the tool agent folders and their own entries in `.claude/settings.json`.
- Deleting `chrysalis/generated.json` makes the generator forget what it wrote. It then leaves stale generated files in place, and reports them as files it didn't write.
