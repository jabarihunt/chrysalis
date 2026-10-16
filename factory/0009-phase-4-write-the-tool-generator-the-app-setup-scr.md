---
kind: factory
title: "Phase 4: Write the tool generator, the app setup script, and check.ts"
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

Write the generator for `.cursor/agents/`, `.kilo/agents/`, `.kiro/agents/`, `.kiro/hooks/`, `.claude/agents/`, and `.claude/settings.json`, the app setup script, and `check.ts`. The app setup script's tests run it end to end in a temporary folder. The generated deny rules cover the whole always-denied list in `chrysalis/templates/agent.md`, which includes `gh api`, not only `gh pr merge`.

Owner: Agent
When: After phase 3

## Comments
