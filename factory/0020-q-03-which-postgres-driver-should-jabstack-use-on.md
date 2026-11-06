---
kind: factory
title: "Q-03: Which Postgres driver should JabStack use on Fly.io?"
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

Question: Which Postgres driver should JabStack use on Fly.io?

Decide in: Stack session
Current default: A standard TCP driver with Neon's pooled connection string.

## Comments

### answer from factory-maintainer at 2026-11-06T06:32:11Z

Q-03 asked: Which Postgres driver should JabStack use on Fly.io?

postgres.js over TCP. The app uses Neon's pooled connection string in `DATABASE_URL`, and its direct connection string in `DATABASE_MIGRATION_URL` for migrations. Prepared statements stay on. Each slice gets its own PGlite folder, and Neon is used only for runs against real Postgres. Factory ADR 0031 records the decision. The human approved it on factory#15.
