---
kind: factory
title: "Phase 3, part 3: Write the build-side skills"
status: ready-for-pr
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/5-build-side-skills
pr: https://github.com/jabarihunt/chrysalis/pull/6
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Write the implement-slice, tdd, engineering-principles, diagnosing-bugs, and blast-radius skills that the agent files list. Pin each skill's upstream commit in `chrysalis/UPSTREAM.md`, and update `THIRD_PARTY_NOTICES.md`. During development, read the upstream repositories directly from GitHub, with no local clones.

Owner: Agent
When: After phase 3, part 1, the tracker CLI

## Comments

### report from factory-maintainer at 2026-10-18T06:40:26Z

Wrote the five build-side skills in 024c63f on factory/5-build-side-skills, from mattpocock/skills at 49dd158 and pstack at bc14437, the commits UPSTREAM.md already pins. Each skill cites its upstream files, every cited file exists at its pin, and no skill shares 12 or more words in a row with its sources. Links, frontmatter, and the prose scan pass, and the 53 script tests still pass. engineering-principles treats a breach as a judgment call unless the stack profile or the ARD makes it a rule. Six skills remain, for factory#6 and factory#7. Waiting for the human to ask for a push.
