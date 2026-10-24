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

### decision from factory-maintainer at 2026-10-24T20:03:26Z

The human asked: "In that case, if we add IDs right now and someone clones the repo in two months, the models may or may not be retired. Is it better to set the IDs when the factory is instantiated?" The factory-maintainer proposed confirming model IDs per copy instead of in the template: the template ships the rules and dated, unconfirmed suggestions, a re-runnable setup step in the copy picks and confirms each tool's models, and the template's own confirmations for its evals don't reach copies. factory#44 tracks the work. The human: "Yes please!"

### decision from factory-maintainer at 2026-10-24T20:52:18Z

The factory-maintainer flagged this risk, as sent: "The generator's Cursor, Kilo, and Claude Code output will ship without anyone having run it in those tools. The first copy to use one of them would be the first test." Factory work now happens only in Kiro, and the generator still writes files for all four tools. The human: "I'm OK with the risk you mentioned."
