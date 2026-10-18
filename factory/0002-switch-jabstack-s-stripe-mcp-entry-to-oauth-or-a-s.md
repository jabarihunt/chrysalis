---
kind: factory
title: Switch JabStack's Stripe MCP entry to OAuth or a sandbox key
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

If an agent session uses JabStack's Stripe MCP entry, switch it to OAuth or a sandbox Agent API key. Stripe MCP stops accepting full-access secret keys on 2026-10-31. Apps that call Stripe through the SDK aren't affected.

Owner: Human
When: Before 2026-10-31

## Comments

### decision from factory-maintainer at 2026-10-18T05:28:23Z

The human: "There are no agents using JabStack's Stripe MCP". Nothing needs switching before 2026-10-31.
