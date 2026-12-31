---
kind: factory
title: "Q-13: Can each tool hide subagents from the user's menu?"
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

Question: Can each tool hide subagents from the user's menu?

Decide in: Check in phase 4
Current default: Kilo can, with `hidden: true`. Kiro's docs describe no way to. Cursor and Claude Code are unknown.

## Comments

### answer from factory-maintainer at 2026-12-31T07:03:44Z

Factory ADR 0032 answers this. Kilo hides each subagent from its @ menu with hidden: true, and the generator writes it. Cursor, Kiro, and Claude Code document no way to hide a subagent.
