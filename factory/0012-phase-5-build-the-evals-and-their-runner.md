---
kind: factory
title: "Phase 5: Build the evals and their runner"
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

Build `evals/`, with a sample product and canned requests, and a runner that tests a factory change against them. The runner never calls app setup and never writes to the template's `apps/`. It runs the agents in a scratch workspace outside the template's folder, with the factory files and the sample product at `apps/<sample>/`, so every agent keeps its normal write scope. The first run takes one feature through every agent and gate, with canned answers for the human's approvals, and runs the gates in Claude Code and in one other tool for Q-20.

Owner: Agent
When: After phase 4

## Comments
