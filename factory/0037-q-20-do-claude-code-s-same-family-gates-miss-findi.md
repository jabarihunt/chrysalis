---
kind: factory
title: "Q-20: Do Claude Code's same-family gates miss findings that the other tools' gates catch?"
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

Question: Do Claude Code's same-family gates miss findings that the other tools' gates catch? See factory ADR 0022, and ADR 0024, which moves this comparison from the pilot to the evals.

Decide in: After the first eval runs
Current default: Run the first eval's gates in Claude Code and in one other tool, and compare the findings. If Claude Code misses findings, hand its gate reviews to another tool's command line.

## Comments
