---
status: accepted
date: <YYYY-MM-DD>
---

<!-- ADR template, adapted from Matt Pocock's ADR format. See THIRD_PARTY_NOTICES.md. App ADRs live at apps/<app>/docs/adr/NNNN-<slug>.md and factory ADRs at chrysalis/docs/adr/NNNN-<slug>.md. Each set has its own numbers. Take the next unused number in the set.

An app ADR may cite a factory ADR, as "factory ADR 0015". A factory ADR never cites an app ADR.

A factory ADR never cites a tracker reference such as factory#7. Factory ADRs ship to every copy of the template, and each copy's tracker numbers its own issues from 1, so the reference would name a different issue there. Describe an open point in words, or cite the ADR that settles it. The question IDs Q-01 to Q-20, from before the tracker existed, are fine to cite.

Write an ADR when a decision is hard to reverse, would surprise a reader without context, and came from a real tradeoff.

status is proposed, accepted, or "superseded by NNNN". Once accepted, an ADR's decision is never edited. The only changes allowed are marking it superseded and updating paths or names after a rename. For factory ADRs, `bun chrysalis/scripts/check.ts` enforces this against `master`, and a commit that fixes a path or a name after a rename carries the trailer `ADR-rename-fix: NNNN`.

Delete the optional sections when they add nothing. Delete these comments. -->

# NNNN. <Short title of the decision>

<One to three short paragraphs. The context, the decision, and why.>

## Considered options

<Optional. Rejected options worth remembering, and why each lost.>

## Consequences

<Optional. Effects a reader wouldn't expect.>
