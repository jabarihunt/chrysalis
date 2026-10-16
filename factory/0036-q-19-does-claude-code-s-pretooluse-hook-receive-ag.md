---
kind: factory
title: "Q-19: Does Claude Code's PreToolUse hook receive agent_type on every subagent edit?"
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

Question: Does Claude Code's PreToolUse hook receive agent_type on every subagent edit? The hook needs the subagent's name to enforce write scopes.

Decide in: Phase 4
Current default: Claude Code's subagent docs say hooks receive the subagent's name as `agent_type`. Test it with each edit tool before relying on it.

## Comments
