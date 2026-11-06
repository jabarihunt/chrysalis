---
kind: factory
title: "Q-04: Should the JabStack repo keep its own agent files for use outside the factory?"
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

Question: Should the JabStack repo keep its own agent files for use outside the factory? The files are ones such as `CLAUDE.md` and `.cursorrules`.

Decide in: Stack session
Current default: Keep them in JabStack. App setup skips them.

## Comments

### answer from factory-maintainer at 2026-11-06T06:32:24Z

Q-04 asked: Should the JabStack repo keep its own agent files for use outside the factory? The files are ones such as `CLAUDE.md` and `.cursorrules`.

Yes. JabStack keeps `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md`, because it's also used on its own. App setup builds each app from JabStack at a commit the stack profile pins, in a temporary folder outside the repository, and leaves those files out of the factory's copy. The stack profile carries what agents need from them. Factory ADR 0030 records the decision. The human approved it on factory#15.
