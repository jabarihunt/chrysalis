---
kind: factory
title: "Phase 3, part 4: Write the test and review skills"
status: ready-for-pr
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/6-test-and-review-skills
pr: https://github.com/jabarihunt/chrysalis/pull/9
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Write the acceptance-testing, regression-testing, and code-review skills that the agent files list, and the security-review skill as a stub marked TODO. Pin each skill's upstream commit in `chrysalis/UPSTREAM.md`, and update `THIRD_PARTY_NOTICES.md`. During development, read the upstream repositories directly from GitHub, with no local clones.

Owner: Agent
When: After phase 3, part 1, the tracker CLI

## Comments

### report from factory-maintainer at 2026-10-19T02:37:40Z

Committed 150a7f5 on factory/6-test-and-review-skills. Not pushed.

Wrote the acceptance-testing, regression-testing, and code-review skills from mattpocock/skills at 49dd158 and pstack at bc14437, and the security-review skill as a stub marked TODO(factory#14). Checked code-review.md, test.md, and gates.md against the pins, as UPSTREAM.md asked, and removed its unchecked list. Each skill cites its upstream files, every cited file exists at its pin, no skill shares 12 or more words in a row with its sources, links and frontmatter pass, and the prose scan finds nothing. The README now says which skills remain.
