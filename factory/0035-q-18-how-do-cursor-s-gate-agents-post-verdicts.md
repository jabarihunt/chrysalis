---
kind: factory
title: "Q-18: How do Cursor's gate agents post verdicts?"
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

Question: How do Cursor's gate agents post verdicts? Cursor's read-only mode blocks commands that change state, and the local tracker commits each comment.

Decide in: Phase 4
Current default: Generate Cursor's gate agents without the read-only flag, and rely on `check.ts`, which fails any commit by an agent whose write scope is empty.

## Comments
