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

### decision from factory-maintainer at 2026-10-24T20:54:26Z

The human asked: "For factory 12, can we compare against one of the others rather than Clausde Code?" The factory-maintainer's proposal, as sent: "So factory#12 could run the eval's gates twice, both in Kiro: 1. On Kiro's own mapping, where review is GPT-5.6 Sol. 2. On Claude Code's mapping with the fallback: build on Sonnet 5.5, test on Opus 5, and review on Opus 4.8. If the two runs find different things, that answers Q-20 for the models. It can't test Fable itself, which Kiro only offers to Enterprise, or anything about Claude Code's own harness. ADR 0024 gives the evals a comparison across tools, so its wording would need updating when factory#12 is built." Asked whether to record this as the plan for factory#12, the human: "Yes"
