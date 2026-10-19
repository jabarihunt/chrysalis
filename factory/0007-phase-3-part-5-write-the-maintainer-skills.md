---
kind: factory
title: "Phase 3, part 5: Write the maintainer skills"
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/7-maintainer-skills
pr: https://github.com/jabarihunt/chrysalis/pull/10
blocked_by: none
blocks: {code-review: 1}
prior_status: none
---

## Factory

Write the upstream-sync and retro skills that the agent files list. Pin each skill's upstream commit in `chrysalis/UPSTREAM.md`, and update `THIRD_PARTY_NOTICES.md`. During development, read the upstream repositories directly from GitHub, with no local clones.

Owner: Agent
When: After phase 3, part 1, the tracker CLI

## Comments

### report from factory-maintainer at 2026-10-19T03:06:38Z

Committed dd87864 on factory/7-maintainer-skills. Not pushed.

Wrote the retro and upstream-sync skills from mattpocock/skills at 49dd158 and pstack at bc14437, plus a retro template that gives each retro line a Missed field so the factory-maintainer can find repeats. The TPM and factory-maintainer agent files now point at the skills. Every skill an agent file lists exists, each cited source exists at its pin, no skill shares 12 or more words in a row with its sources, the retro template passes the tracker's body checks, links and frontmatter pass, and the 71 script tests pass. cursor/plugins has moved past its pin to 6b78e9f, which a future upstream sync session would review. mattpocock/skills is still at its pin.

### report from factory-maintainer at 2026-10-19T03:29:25Z

Code review verdict: https://github.com/jabarihunt/chrysalis/pull/10#issuecomment-6259011515

### decision from factory-maintainer at 2026-10-19T03:39:00Z

On the code review verdict at https://github.com/jabarihunt/chrysalis/pull/10#issuecomment-6259011515, the factory-maintainer proposed fixing standards findings 5 and 6 this way. For check.ts: until it exists, the code review gate records that it isn't built yet under Checks and doesn't block on it, marked TODO(factory#9). For the models: until phase 4's generated agent files pin each model, the brief states both models, the verdict copies them as attested in the brief, and the factory-maintainer's reports record its model. The human: "I agree with 5 and 6, proceed with the fixes"

### report from factory-maintainer at 2026-10-19T03:43:21Z

Committed 9423d01 on factory/7-maintainer-skills to fix the six findings in the code review verdict at https://github.com/jabarihunt/chrysalis/pull/10#issuecomment-6259011515. The code review gate needs to rerun on the new head.

Verified: no touched file shares 12 or more words in a row with its upstream sources, links, anchors, and frontmatter pass, the prose scan finds nothing, and git ignores chrysalis/.scratch/, which this session used and then deleted.

Model: Kiro, Claude Opus 5.5. This model wrote dd87864 and 9423d01.

### report from factory-maintainer at 2026-10-19T03:56:30Z

Code review verdict: https://github.com/jabarihunt/chrysalis/pull/10#issuecomment-6259259080
