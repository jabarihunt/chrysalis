---
kind: factory
title: Say how each request class fills the PR body template
status: ready-to-merge
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/47-pr-body-by-class
pr: https://github.com/jabarihunt/chrysalis/pull/17
blocked_by: none
blocks: {code-review: 1}
prior_status: none
---

## Factory

`chrysalis/templates/pr-body.md` is written for slices. On factory#46's pull request, the factory-maintainer left out a section it didn't think applied, and the code review blocked on the template. Change the template so each section says how each request class fills it:

- Summary: for a factory change, say what changes for the agents or for the human who runs the factory.
- Spec line: add factory changes to the classes that write "None".
- Acceptance criteria: the table for slices and small changes with criteria; the regression test and the criterion it protects for bugs; "None" for small changes without criteria, docs-only work, and factory changes. For a factory change, add that the code review checks the issue body and its `decision` comments.
- Changes: group a factory change by area: agents, skills, workflow, templates, scripts and tests, ADRs, tool config, and docs.
- Gate verdicts: list only the gates that ran before the pull request opened, by the "Applies to" column in `chrysalis/workflow/gates.md`, and write "None" when none ran. Leave the code review out for every class, because its verdict is on the pull request.
- How to check it, and Risks and follow-ups: no change.

Open: who drafts a factory pull request's body, and where the human copies it from. The factory-maintainer proposed drafting it and posting it on the issue. The human asked why the documentation agent can't do it. Record the answer as a `decision` comment before starting.

Do this after factory#46 merges. Check `chrysalis/agents/documentation.md` step 5, the technical-writing skill's pull request section, and `chrysalis/workflow/pipeline.md` steps 12 and 13 for text that the change makes stale.

## Comments

### decision from factory-maintainer at 2026-10-25T03:53:59Z

The human asked: "Yes, we should add language that dictates how that section should be populated based on factory and non-factory changes. Should any other sections be updated in the same way? What are your recommendations?" The factory-maintainer's proposal, as sent:

> Yes, more sections need the same treatment. Most of them assume a slice. Here's what I'd change in `chrysalis/templates/pr-body.md`, section by section:
>
> - **Header comment.** It says only the documentation agent fills the template in. Add that for a factory change, the factory-maintainer fills it in and posts it on the issue, as the documentation agent does for an app. Then you'd copy the body from the issue instead of from chat. That would have prevented today's cut-off body. Step 6 of `factory-maintainer.md` would need a matching line.
> - **Summary.** "What a user can do" doesn't fit factory work. For a factory change, say what changes for the agents or for you as the person running the factory.
> - **Spec line.** Add factory changes to the list that writes "None".
> - **Acceptance criteria.** Spell out each class:
>   - slices and small changes with criteria: the table
>   - bugs: the regression test and the criterion it protects
>   - small changes without criteria, docs-only work, and factory changes: "None". For factory work, add that the code review checks the issue body and its `decision` comments.
> - **Changes.** "Grouped by layer: database, backend, frontend" is app-only. For a factory change, group by area: agents, skills, workflow, templates, scripts and tests, ADRs, tool config, and docs.
> - **Gate verdicts.** List only the gates that ran before the PR opened, using the "Applies to" column in `gates.md`. Write "None" when none ran, which covers factory changes and docs-only work. Leave the code review out for every class, because its verdict already lives on the PR. The "Code review | Pending" row I added to PR #16 is the kind of row that goes stale.
> - **How to check it, and Risks and follow-ups.** These work for every class. I'd leave them alone.
>
> I'd file this as its own issue, separate from factory#46, and do it right after factory#46 merges. That puts it ahead of the stack session in the agreed order. Want me to file it with this scope?

The human: "Why can't the factory-maintainer call the documentation agent to make the required changes?" and "The other changes look good, we can complete them after factory#46 as recommended". So every item except the header comment is approved, and the header comment item waits on the answer to the question.

### decision from factory-maintainer at 2026-10-25T04:03:15Z

This settles the open item on who drafts a factory pull request's body. Asked why the documentation agent can't do it, the factory-maintainer explained why it isn't set up that way and recommended, as sent:

> **My recommendation:** the factory-maintainer keeps drafting factory PR bodies, adds the technical-writing skill to its skill list, and posts each body on the issue for you to copy. If you'd rather use the documentation agent, that needs three changes:
> - its description and steps would allow a PR-body-only run for factory changes
> - the factory-maintainer's step 6 would brief it
> - the factory-maintainer would post the body from its report on the issue
>
> Its write scope wouldn't need to change, because the body goes in the report, not in a file.

The human: "Let's go with your recommendation." So factory#47 also adds the technical-writing skill to `chrysalis/agents/factory-maintainer.md`, has step 6 post the body on the issue before the human opens the pull request, and updates the template's header comment to match.

### report from factory-maintainer at 2026-10-25T04:42:25Z

Committed 2e7653b on factory/47-pr-body-by-class.

- `chrysalis/templates/pr-body.md`: the header comment says the documentation agent fills the body in for app work and the factory-maintainer for a factory change, and that the human copies it from the issue. Summary, Spec, Acceptance criteria, Changes, and Gate verdicts each say how each request class fills them, as the first decision comment lists. Gate verdicts leave out the code review for every class. How to check it, and Risks and follow-ups, are unchanged.
- `chrysalis/agents/factory-maintainer.md`: the technical-writing skill is in its skill list. Step 6 fills the template and posts the body alone in a `report` comment on the issue before the push. The rule on writing for people now names pull request bodies and the skill.
- `chrysalis/skills/technical-writing/SKILL.md`: the description, the readers, and the summary rule cover the factory-maintainer and factory changes. The `changes` line names the factory-maintainer.

Verified: `bun test chrysalis/scripts` passes 80 tests. The frontmatter of the agent file and the skill parses, and every skill path in the agent file exists. The new link to the PR body template resolves. The prose scan of the diff found nothing. The skill shares no run of 12 or more words with either upstream source at its pinned commit.

Checked and left alone: `chrysalis/agents/documentation.md` step 5, and `chrysalis/workflow/pipeline.md` steps 12 and 13. None goes stale. Found while checking them: the pipeline and the template say the documentation agent posts an app PR body on the issue, but the documentation agent's file says the TPM does. That conflict was there before this change, so I filed it as factory#48.

The PR body follows in the next comment.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-25T04:42:36Z

## Summary

The PR body template now says how each request class fills each section, so a factory pull request no longer has to guess which sections apply. The factory-maintainer drafts factory PR bodies with the technical-writing skill, and posts each one on the issue for the human to copy.

```text
chrysalis/
  agents/factory-maintainer.md       technical-writing skill, step 6 posts the body, writing rule
  skills/technical-writing/SKILL.md  readers and summary rule cover factory changes
  templates/pr-body.md               each section says how each request class fills it
```

Issue: factory#47
Spec: None

## Acceptance criteria

None. The code review checks the issue body and its decision comments.

## Changes

- Templates: in `chrysalis/templates/pr-body.md`, the header comment names who fills the body in for app work and for a factory change, and says the human copies it from the issue. The Summary, Spec, Acceptance criteria, Changes, and Gate verdicts sections each say what slices, small changes, bugs, docs-only work, and factory changes put there. Gate verdicts leave out the code review, whose verdict is on the pull request.
- Agents: `chrysalis/agents/factory-maintainer.md` lists the technical-writing skill. Step 6 fills the template and posts the body alone in a `report` comment on the issue before the push. The rule on writing for people names pull request bodies.
- Skills: `chrysalis/skills/technical-writing/SKILL.md` names the factory-maintainer as a reader, and its summary rule covers factory changes.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
git diff master...factory/47-pr-body-by-class
```

Before, the Summary asked what a user can do, and Acceptance criteria and Gate verdicts held only the app tables. After, each of those sections says what a factory change writes. This body came from the new step 6, posted on factory#47.

## Risks and follow-ups

- Easy to undo: three Markdown files change, and no script or data does.
- Not fixed here: the pipeline and the template say the documentation agent posts an app PR body on the issue, and the documentation agent's file says the TPM does. factory#48 tracks it.

### decision from factory-maintainer at 2026-10-25T04:49:19Z

The human, about factory#48: "What changes are required for factory#48? We should do them in 47 if they are minor." They're minor, and the tracker CLI settles the owner: only the TPM, or the factory-maintainer on factory issues, may post `report` comments. So factory#47 also does factory#48: the documentation agent returns the body in its report, the TPM posts it alone in a `report` comment, and the human copies it from there. Commit f632114.

### report from factory-maintainer at 2026-10-25T04:49:28Z

Committed f632114 on factory/47-pr-body-by-class, which does factory#48. This replaces the PR body posted earlier, which said factory#48 wasn't fixed.

- `chrysalis/workflow/pipeline.md` step 12: the documentation agent returns the PR body in its report, and the TPM posts it alone in a `report` comment. Step 13: the TPM points the human to that comment, and the human copies the body from there.
- `chrysalis/templates/pr-body.md`: the header comment says the TPM posts an app PR body, and the factory-maintainer posts a factory one.
- `chrysalis/workflow/tracker.md`: the `report` row says a PR body goes alone in a comment of its own.
- `chrysalis/agents/documentation.md`: the Report section says the TPM posts the body alone, and the human copies it from there.

Verified: `bun test chrysalis/scripts` passes 80 tests. Every link and anchor in the six changed files resolves, and the frontmatter parses. The prose scan of the diff found nothing. A search for "PR body" and "pull request body" in `chrysalis/`, `README.md`, and `AGENTS.md` finds no other text about who posts the body.

The updated PR body follows in the next comment.

Model: Kiro, Claude Opus 5.5.

### report from factory-maintainer at 2026-10-25T04:49:38Z

## Summary

The PR body template now says how each request class fills each section, so a factory pull request no longer has to guess which sections apply. The factory-maintainer drafts factory PR bodies with the technical-writing skill. Every PR body, app or factory, now goes alone in a comment on the issue, and the human copies it from there.

```text
chrysalis/
  agents/documentation.md            the TPM posts the body alone, the human copies it
  agents/factory-maintainer.md       technical-writing skill, step 6 posts the body, writing rule
  skills/technical-writing/SKILL.md  readers and summary rule cover factory changes
  templates/pr-body.md               each section says how each request class fills it
  workflow/pipeline.md               steps 12 and 13: the TPM posts the body, the human copies it
  workflow/tracker.md                a PR body gets a report comment of its own
```

Issue: factory#47, which also does factory#48
Spec: None

## Acceptance criteria

None. The code review checks the bodies of factory#47 and factory#48 and their decision comments.

## Changes

- Templates: in `chrysalis/templates/pr-body.md`, the header comment says who fills the body in and who posts it, for app work and for a factory change, and that the human copies it from the issue. The Summary, Spec, Acceptance criteria, Changes, and Gate verdicts sections each say what slices, small changes, bugs, docs-only work, and factory changes put there. Gate verdicts leave out the code review, whose verdict is on the pull request.
- Agents: `chrysalis/agents/factory-maintainer.md` lists the technical-writing skill. Step 6 fills the template and posts the body alone in a `report` comment on the issue before the push. The rule on writing for people names pull request bodies. `chrysalis/agents/documentation.md` says the TPM posts the body alone.
- Skills: `chrysalis/skills/technical-writing/SKILL.md` names the factory-maintainer as a reader, and its summary rule covers factory changes.
- Workflow: in `chrysalis/workflow/pipeline.md`, step 12 has the documentation agent return the body and the TPM post it, and step 13 has the human copy it from the issue. Before, step 12 said the documentation agent posts it, which the tracker CLI refuses, because only the TPM posts `report` comments. In `chrysalis/workflow/tracker.md`, the `report` row says a PR body gets a comment of its own.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
git diff master...factory/47-pr-body-by-class
```

Before, the Summary asked what a user can do, and Acceptance criteria and Gate verdicts held only the app tables. After, each of those sections says what a factory change writes. To see who may post a `report` comment, read `COMMENT_TYPES` in `chrysalis/scripts/lib/tracker/rules.ts`. This body came from the new step 6, posted on factory#47.

## Risks and follow-ups

- Easy to undo: six Markdown files change, and no script or data does.
- factory#48 closes when this merges.

### report from factory-maintainer at 2026-10-25T05:04:33Z

## Summary

The PR body template now says how each request class fills each section, and the factory-maintainer drafts factory PR bodies with the technical-writing skill. Every PR body, app or factory, now goes alone in a comment on the issue for the human to copy.

```text
chrysalis/
  agents/documentation.md            the TPM posts the body alone, the human copies it
  agents/factory-maintainer.md       technical-writing skill, step 6 posts the body, writing rule
  skills/technical-writing/SKILL.md  readers and summary rule cover factory changes
  templates/pr-body.md               each section says how each request class fills it
  workflow/pipeline.md               steps 12 and 13: the TPM posts the body, the human copies it
  workflow/tracker.md                a PR body gets a report comment of its own
```

Issue: factory#47, which also does factory#48
Spec: None

## Acceptance criteria

None. The code review checks the bodies of factory#47 and factory#48 and their decision comments.

## Changes

- Agents: `chrysalis/agents/factory-maintainer.md` lists the technical-writing skill. Its step 6 fills the template and posts the body alone in a `report` comment before the push. Its rule on writing for people now names pull request bodies. `chrysalis/agents/documentation.md` says the TPM posts the body alone.
- Skills: `chrysalis/skills/technical-writing/SKILL.md` names the factory-maintainer as a reader, and its summary rule covers factory changes.
- Workflow: in `chrysalis/workflow/pipeline.md`, step 12 has the documentation agent return the body, and the TPM post it. Step 13 has the human copy it from the issue. Before, step 12 had the documentation agent post it, which the tracker CLI refuses. Only the TPM may post `report` comments. In `chrysalis/workflow/tracker.md`, the `report` row says a PR body gets a comment of its own.
- Templates: in `chrysalis/templates/pr-body.md`, the header comment says who fills the body in and who posts it, for app and factory work. It also says the human copies the body from the issue. Summary, Spec, Acceptance criteria, Changes, and Gate verdicts each say what each request class puts there. Gate verdicts leave out the code review, whose verdict is on the pull request.

## Gate verdicts

None.

## How to check it

```sh
bun test chrysalis/scripts
git diff --stat master...factory/47-pr-body-by-class
```

The tests report 80 pass and 0 fail. The diff stat shows 6 files changed, with 19 insertions and 14 deletions, all under `chrysalis/`.

Before, the Summary asked what a user can do, and Acceptance criteria and Gate verdicts held only the app tables. After, each of those sections says what a factory change writes. In `chrysalis/scripts/lib/tracker/rules.ts`, `COMMENT_TYPES` maps `report` to `manager`, which is the TPM, or the factory-maintainer on factory issues. This body came from the new step 6, posted on factory#47.

## Risks and follow-ups

- The change is easy to undo. Six Markdown files change, and no script or data does.
- It changes the docs step for the TPM and the documentation agent, and what the code review expects of every PR body.
- factory#48 closes when this merges.

### report from factory-maintainer at 2026-10-25T05:06:37Z

The human replaced the body of PR #17 with the body posted in the previous comment, for the findings in the code review verdict (https://github.com/jabarihunt/chrysalis/pull/17#issuecomment-6393683238). No files changed, so the head stays f632114. Verified: the body on GitHub matches that comment. Ready for a rerun.

Model: Kiro, Claude Opus 5.5.
