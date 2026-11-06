---
kind: factory
title: Work through jabstack-changes.md
status: blocked
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/15-jabstack-session
pr: https://github.com/jabarihunt/chrysalis/pull/19
blocked_by: code-review
blocks: {code-review: 2}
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

### decision from factory-maintainer at 2026-11-06T05:29:53Z

The factory-maintainer proposed that app setup download JabStack into a temporary folder, apply the stack profile's changes there, and copy the result into `apps/<app>/`, so JabStack itself stays unchanged. Asked whether that means when a new project starts, it explained, as sent:

> - **Pinned:** the stack profile names one JabStack commit, and every new project starts from that commit. To pick up your later JabStack changes, the factory-maintainer moves the pin in a factory PR. That PR is reviewed like any other factory change, and it shows the JabStack diff, including what changed in `AGENTS.md` that the stack profile needs to pick up.
> - **Latest:** each new project starts from whatever is on JabStack's `master` that day. Your JabStack changes reach new projects right away. But nothing in the factory checks them first, so a JabStack change can break setup or drift from the stack profile without anyone noticing.
>
> Either way, existing projects never change on their own.
>
> I recommend pinned, because a JabStack change then reaches the factory only through a reviewed PR. Which do you want?

The human: "Pinned". So the stack profile pins a JabStack commit, and moving the pin is a factory change.

### report from factory-maintainer at 2026-11-06T05:34:25Z

Committed 1372e18 on factory/15-jabstack-session.

- ADR 0030: app setup builds each app from its stack's source repository at a commit the stack profile pins. It works in a temporary folder outside the repository, runs the source's own setup, makes the profile's changes, and copies the result into `apps/<app>/`. The source never changes. It answers Q-04: JabStack keeps its agent files, and the factory's copy leaves them out.
- ADR 0031: the JabStack profile's default host is Neon. The app uses postgres.js over TCP, with the pooled string in `DATABASE_URL`, the direct string in `DATABASE_MIGRATION_URL`, and prepared statements on. Each slice gets its own PGlite folder, and Neon is used only for runs against real Postgres. It answers Q-03.
- `chrysalis/workflow/pipeline.md`, app setup step 2, follows ADR 0030. `chrysalis/templates/app.yaml` gains `stack_commit`.
- `chrysalis/docs/planning/jabstack-changes.md` records what JabStack did up to commit 518d0e1, what the factory decided, and what's still open: Neon's read-only MCP server for development, `exact = true` in the copy's `bunfig.toml`, and JabStack's missing Stripe webhook route. The Stripe date is now November 30, 2026.
- Moved to later work: the stack profile itself, including Playwright details now named in `test.md` and two skills, and the app setup script that applies ADR 0030.

Verified: `bun test chrysalis/scripts` passes 96 tests, including the fingerprints of ADRs 0030 and 0031. Every link and anchor in the changed files resolves, and `app.yaml` parses. The prose scan found nothing, and the ADRs and planning notes cite no tracker references. ADR 0004's rule against editing accepted ADRs isn't touched: no existing ADR changed.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-11-06T05:34:37Z

Correction to the report above: the rule against editing accepted ADRs isn't ADR 0004's. It's in `chrysalis/templates/adr.md` and step 2 of `chrysalis/agents/factory-maintainer.md`, and `bun test chrysalis/scripts` enforces it. No existing ADR changed in 1372e18.

Model: Kiro, Claude Opus 5.5.

### decision from factory-maintainer at 2026-11-06T06:14:34Z

The code review found that ADR 0031 records three choices no decision comment showed the human approving (https://github.com/jabarihunt/chrysalis/pull/19#issuecomment-6678362272). When it explained Q-03, the factory-maintainer recommended them, as sent:

> **Recommendation:** postgres.js. Use Neon's pooled connection string for the app, the direct string for migrations, prepared statements on, and PGlite for slices and local work. JabStack already does all of this, so the factory only records it.

The human's reply then was "postgres.js". The human now says: "I approve using Neon's pooled connection string in DATABASE_URL, its direct connection string in DATABASE_MIGRATION_URL, and keeping prepared statements enabled."

So ADR 0031 records only what the human decided, and its text stays as committed in 1372e18.

### report from factory-maintainer at 2026-11-06T06:15:12Z

Fixed both findings in the code review verdict (https://github.com/jabarihunt/chrysalis/pull/19#issuecomment-6678362272). No files changed, so the head stays 1372e18.

- Spec axis: the human approved the pooled string in `DATABASE_URL`, the direct string in `DATABASE_MIGRATION_URL`, and prepared statements on. The decision comment above records it, so ADR 0031 stays as committed.
- Standards axis: `tracker pr-edit` replaced the PR body. The Risks line now says reverting the commit undoes the change, with no "easy". The edit set `chrysalis/code-review` on 1372e18 to `pending`.

Verified: the body on GitHub has the new line, and the commit's newest `chrysalis/code-review` status is `pending`. No other line in the PR body or the changed files uses "easy", "simply", "just", or "quickly". Ready for a rerun.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-11-06T06:25:28Z

Fixed the finding in the second code review verdict (https://github.com/jabarihunt/chrysalis/pull/19#issuecomment-6678576442). No files changed, so the head stays 1372e18.

`tracker pr-edit` replaced the PR body. The Risks section now says that after merge ADRs 0030 and 0031 are accepted and never edited or deleted, so reversing either takes a new ADR that supersedes it, as factory-maintainer step 2 says. It names what that change would also update: app setup step 2 in `pipeline.md`, the `stack_commit` field in `app.yaml`, and, once they exist, the stack profile and the app setup script. The edit set `chrysalis/code-review` on 1372e18 to `pending` again.

Verified: the Risks section on GitHub has the new text, and the newest `chrysalis/code-review` status on 1372e18 is `pending`. Ready for a rerun. This was block 2 of 3.

Model: Kiro, Claude Opus 5.5.
