---
kind: factory
title: "Q-16: How does Kiro enforce a write allowlist?"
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

Question: How does Kiro enforce a write allowlist? A write that no rule matches prompts the user instead of being denied.

Decide in: Phase 4
Current default: Generate a deny rule that matches every path and excludes the agent's write scope, then test it.

## Comments
