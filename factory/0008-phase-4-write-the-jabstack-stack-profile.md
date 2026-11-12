---
kind: factory
title: "Phase 4: Write the JabStack stack profile"
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/8-jabstack-stack-profile
pr: https://github.com/jabarihunt/chrysalis/pull/20
blocked_by: none
blocks: {code-review: 1}
prior_status: none
---

## Factory

Write the JabStack stack profile in `chrysalis/stacks/jabstack/`. It defines the `stack:database`, `stack:backend`, and `stack:frontend` write-scope patterns and the `stack` command group.

Owner: Agent
When: After phase 3

## Comments

### report from factory-maintainer at 2026-11-06T17:47:30Z

Implemented the JabStack stack profile in commit fd5e5543cf4ef4cbda69c46b3ebdc96159461a19. The profile pins JabStack at 518d0e118c7b790a5b8fc0917e9926fc6207c82e, defines the database, backend, and frontend write scopes, and defines install, run, test, typecheck, lint, build, audit, and migration commands. It also records source setup and copy changes, database isolation, versions, Playwright settings, and linked agent instructions. Added stack-profile templates and updated the generic test guidance, document map, README, planning note, and upstream notice.

Verification:
- `bun test chrysalis/scripts`: 96 passed, 0 failed.
- Parsed all four repository YAML files with `Bun.YAML.parse`.
- Checked the profile contract for all three required scopes, every required command, and a full 40-character source commit.
- Checked every local link in the changed Markdown files.
- `git diff --check` passed.
- The unslop scan found no prose violation. Its only match was the literal Svelte directive `use:enhance`.

I did not run `check.ts`, generated-tool checks, or evals because those scripts do not exist yet. This change does not touch `chrysalis/scripts/`, so its typecheck does not apply. No product decision is needed.

Tool: Kiro
Model: GPT 5.6 Sol

### report from factory-maintainer at 2026-11-12T03:26:28Z

https://github.com/jabarihunt/chrysalis/pull/20#issuecomment-6813446269
