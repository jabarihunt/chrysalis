---
kind: factory
title: "Phase 3, part 2: Write the spec-side skills"
status: ready-for-pr
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/4-spec-side-skills
pr: https://github.com/jabarihunt/chrysalis/pull/5
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Write the spec-writing, slicing, domain-modeling, interviewing, briefing, writing-for-agents, and technical-writing skills that the agent files list. Pin each skill's upstream commit in `chrysalis/UPSTREAM.md`, and update `THIRD_PARTY_NOTICES.md`. During development, read the upstream repositories directly from GitHub, with no local clones.

Owner: Agent
When: After phase 3, part 1, the tracker CLI

## Comments

### report from factory-maintainer at 2026-10-18T06:21:02Z

Wrote the seven spec-side skills in 589f438 on factory/4-spec-side-skills, and added chrysalis/UPSTREAM.md with pins for mattpocock/skills at 49dd158 and cursor/plugins at bc14437. Each skill cites its upstream files and commit, every cited file exists at its pin, and no skill shares 12 or more words in a row with its sources. Links, frontmatter, and the prose scan pass, and the 53 script tests still pass. Two older adaptations, in code-review.md, test.md, and gates.md, still need checking against the pins. UPSTREAM.md lists them. Waiting for the human to ask for a push.
