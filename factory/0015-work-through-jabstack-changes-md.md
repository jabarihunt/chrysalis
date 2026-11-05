---
kind: factory
title: Work through jabstack-changes.md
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

Work through `chrysalis/docs/planning/jabstack-changes.md`.

Owner: Human and an agent
When: Stack session

## Comments

### decision from factory-maintainer at 2026-11-05T05:09:06Z

The factory-maintainer reviewed JabStack at 0aa40ee against `chrysalis/docs/planning/jabstack-changes.md`, read-only, and asked, as sent:

> 1. **Default host.** Should Neon stay the factory's default host while JabStack stays host-neutral? I'd recommend yes: the stack profile picks Neon, and JabStack keeps working anywhere.
> 2. **Q-03.** Should I record postgres.js as the answer in an ADR?
> 3. **Q-04.** Should I record that JabStack keeps `AGENTS.md` and `CLAUDE.md` and app setup skips them?
> 4. **Stripe MCP.** Fix it in JabStack before November 30, in the factory's generated config, or both? I'd do both, since people use JabStack outside the factory too.
> 5. **Item 5.** Keep a Neon branch per slice, or give each slice its own PGlite folder and use Neon only to test against real Postgres?
> 6. **Acceptance tests.** Which convention wins, the factory's or JabStack's?

The human:

> 1. The factory shouldn't be explicitly tied to jabstack.  Jabstack is the default tech stack, but the factory should be flexible enough to use whatever tech stack the user defines.  That said, yes, Neon should be the default
> 2. Can you expand on this question?
> 3. jabstack will be used outside of the factory, so those files need to remain in jabstack.  However, when the factory uses jabstack, can we bypass the AGENTS and CLAUSE files in the stack, or are they required?
> 4. The fix for this has been posted, can you review?  Treat that folder / repo as read only!
> 5. give each slice its own PGlite folder and use Neon only to test against real Postgres
> 6. The factory.  jabstack is a scaffold.  In a real project, the factory can alter jabstack files.  Right now we are working on the scaffold repo for both.

Decided: 1, 5, 6, and the first half of 3 (JabStack keeps its agent files). Open: 2 and the second half of 3, which the factory-maintainer answers next. 4 is a review of JabStack commit b3ee7c7. The human also said to treat the JabStack directory as read-only.

### decision from factory-maintainer at 2026-11-05T05:23:59Z

After reviewing JabStack's Stripe MCP fix at b3ee7c7, the factory-maintainer asked, as sent:

> 1. **Q-03:** do you approve postgres.js as answered above?
> 2. **App setup list:** do you approve the remove, replace, and keep list in section 3?
> 3. **Stripe findings:** do you want to fix them in JabStack yourself, or should I list them for factory#16 to file as JabStack issues?

The human:

> 1. postgres.js
> 2. JabStack need to stand alone as it will be used woutside of this factory, so in those cases the items in the remove list will be needed.  Instead, can we setup rules in the factory that pull the jabstack repo and make those changes within our own apps / repo?
> 3. I'll work on the jabstack changes

Decided: Q-03 is answered with postgres.js. The human fixes the Stripe findings in JabStack. JabStack keeps every file on the remove list, and the factory makes those changes only to its own copy of JabStack. The factory-maintainer answers how those rules would work next.
