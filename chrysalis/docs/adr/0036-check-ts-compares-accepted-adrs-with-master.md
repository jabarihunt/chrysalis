---
status: accepted
date: 2026-12-31
---

# 0036. check.ts compares accepted ADRs with master

`check.ts` keeps accepted factory ADRs as they were accepted. It compares each ADR that `master` has as accepted or superseded with the same file at `HEAD`, and fails when anything but the status line changed, when the status goes back to proposed, or when the file is gone. CI compares with `origin/master`. A commit that fixes a path or a name in an accepted ADR after a rename carries the trailer `ADR-rename-fix: NNNN`, and the check lets that ADR change in that commit. The check also fails an ADR file named outside the `NNNN-<slug>.md` pattern, and a status other than proposed, accepted, or "superseded by NNNN" naming another ADR.

Before this decision, a test in `bun test chrysalis/scripts` compared each accepted ADR with a fingerprint stored in the repository. A change to the ADR and to its fingerprint could land in the same commit, so the test caught a slip but not a deliberate edit, and every accepted ADR needed a fingerprint added by hand. `master` already holds the accepted text, and only a human merges into it, so comparing with `master` needs no stored copy. The trailer puts a rename fix in the commit history, where the code review sees it.

## Considered options

- Keep the fingerprint test. It needs a hand-written fingerprint for every new ADR, and an edit that updates the fingerprint passes.
- Move the check into CI only. Agents would learn about a broken ADR only after a push.

## Consequences

- `chrysalis/scripts/tests/adr-fingerprints.json` and its test are gone. Accepting an ADR needs no extra step.
- A branch can edit an ADR that it also adds, until it merges. After the merge, `master` holds the text the check compares with.
- An ADR accepted on a branch and edited on a second branch before the first merges isn't caught on the second branch. The code review gate reads the change.
