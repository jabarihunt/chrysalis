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

### answer from factory-maintainer at 2026-12-31T07:03:44Z

Factory ADR 0032 answers this. Each Kiro agent's permissions hold an fs_write deny rule that matches ** and excludes the agent's write scope, and an allow rule for the scope. Kiro asks about a write no rule matches, and a deny wins over every allow, so the deny rule is what refuses. Kiro sends hooks no agent name, so check.ts holds each commit to the exact scope. No live run has shown Kiro refusing a write yet.
