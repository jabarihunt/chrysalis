---
status: accepted
date: 2027-01-01
---

# 0038. CI runs the checks, and master requires CI and the code review status

A GitHub Actions workflow, `.github/workflows/checks.yml`, runs on every pull request to `master`. Its `checks` job installs Bun at the minimum version in `chrysalis/scripts/lib/versions.ts`, runs `bun install --frozen-lockfile` in `chrysalis/scripts`, then the tests, the typecheck, and `check.ts`. It fetches the whole history and `origin/backlog`, so `check.ts` can compare with `origin/master` and read local-tracker issues. Each third-party action is pinned to a full commit SHA, with its version in a comment, so a moved tag can't change what runs.

The `protect-master` ruleset requires two statuses before a merge: the `checks` job, and `chrysalis/code-review`, which `pr-verdict` sets. 0026 held back the second one because factory pull requests got no code review, and 0028 held it back because a required status would block a factory pull request whose review the human waived. The tracker CLI's new `pr-waive` command closes that gap. The factory-maintainer records the human's waiver as a `decision` comment whose first line is exactly `Waiver: code-review <full head commit SHA>`, with the human's words below it, then runs `pr-waive` with its timestamp. The command refuses app issues, any other first line, and a SHA that isn't the pull request's head. It quotes the decision on the pull request, and sets `chrysalis/code-review` to `success` on the head commit. The command reads a fixed line instead of the decision's words, because words can't tell a waiver from a refusal: "did not waive" names a waiver too. Naming the SHA keeps a waiver from carrying over to a later commit.

CI installs the minimum Bun rather than the newest, so a script that uses a newer API fails in CI before it fails in a copy. The minimum moves to 1.4.0. Bun 1.2 misreads JSON numbers in `Bun.YAML.parse`, which 18 generator tests catch, and Bun 1.3 refuses the lockfile's version 2 format with `--frozen-lockfile`.

## Considered options

- Require only the `checks` job. The code review gate would rest on the pipeline's rules alone, and GitHub would merge a pull request with a blocked or missing review.
- Require both, and add the repository admin as a bypass actor for waived pull requests. Every merge by the human could then skip both statuses, with no record on the pull request.
- Keep the minimum at 1.2.21 and run CI on a newer Bun. The README would list a version the tests fail on.

## Consequences

- Until agents move to a bot account under Q-09, the human's account sets `chrysalis/code-review`, so the rule can't tell a status that an agent set from one the human set. It still stops a merge that nobody reviewed or waived.
- Copies that import the ruleset get both required statuses. A copy needs Actions enabled for the `checks` job to report.
- The workflow reruns when a pull request's body changes, because check 1 reads the body.
- The live `protect-master` ruleset on the template changes by hand, as the README's import step does for copies.
