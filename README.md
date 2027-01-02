# Chrysalis

Chrysalis is an agentic software factory. You make a request to a TPM agent. The TPM breaks it into slices and runs each slice through spec, implementation, and gate agents. Every slice gets a spec and failing tests before any feature code is written. You approve the scope and the acceptance criteria, and you merge the pull requests that the TPM opens.

Chrysalis is a draft. Phase 1 wrote the workflow and templates, phase 2 wrote the agent files and model classes, and phase 3 built the tracker CLI and every skill. Phase 4 now has the JabStack stack profile, the tool generator, the check script, the app setup script, and CI. The evals come next, tracked as factory issues in the local tracker.

## Requirements

- Bun 1.4 or later, for the factory's scripts.
- git 2.42 or later.
- gh 2.94 or later, logged in, for apps that use the GitHub tracker, and for GitHub pull requests whatever the tracker. The tracker CLI opens pull requests and posts code review verdicts on them through `gh`.

- The security scanners at the versions in the app's stack profile under `security_tools`, on the machine that runs the security agent. For JabStack, that's gitleaks and Semgrep, as [factory ADR 0039](chrysalis/docs/adr/0039-the-security-gate-uses-asvs-level-1-and-pinned-scanners.md) describes.

The tracker CLI checks the first three versions when it starts.

## How it works

[The pipeline](chrysalis/workflow/pipeline.md) has the full flow, with a diagram, the request classes, the statuses, and the escalation rules. [The gates](chrysalis/workflow/gates.md) say what each check requires before work moves on.

## Making your own copy

This repository is a template, never a working project. It holds the factory and no apps, and app setup refuses to run in it. To build apps, make your own copy, which can be private.

Your copy is a snapshot. It has no link back to this repository. You change its factory through your own `factory:` sessions, and changes made here later don't reach it.

1. On this repository's GitHub page, choose Use this template, then Create a new repository. Leave Include all branches unticked, so your copy gets only `master` and none of this repository's factory issues. Or run:

   ```sh
   gh repo create <your-repo> --private --template jabarihunt/chrysalis --clone
   ```

2. Protect `master`. In your copy's settings, open Rulesets, choose New ruleset, then Import a ruleset, and pick `.github/rulesets/protect-master.json`. Or run this from your copy's folder:

   ```sh
   gh api -X POST repos/<you>/<your-repo>/rulesets --input .github/rulesets/protect-master.json
   ```

   A private repository needs GitHub Pro or Team for rulesets. The ruleset requires the `checks` job from `.github/workflows/checks.yml` and the `chrysalis/code-review` status before a merge.

Build apps in a copy, not a fork. A fork of a public repository stays public, so apps built in one are public too.

## Starting a session

Open the repository in Cursor, Kilo, Kiro, or Claude Code. Each one loads [AGENTS.md](AGENTS.md), which decides the agent's role. Claude Code loads it through [CLAUDE.md](CLAUDE.md).

- To build or change an app, describe what you want. The agent works as the TPM.
- To change the factory itself, start your first message with `factory:`. The agent works as the factory-maintainer.

A tool lists the agents in its menus once your copy confirms that tool's models in `chrysalis/models.yaml` and you run `bun chrysalis/scripts/generate.ts`. The template confirms no models, because tools retire models and each plan offers different ones. Until your copy confirms them, the TPM starts each agent with a brief that names its file.

Whatever the models, Kiro and Claude Code block the commands no agent may run, such as `gh pr merge`, `gh api`, and `git push` to `master`. Claude Code also blocks each agent's edits outside its write scope. The generator merges its rules into your `.claude/settings.json` and keeps your own entries. It deletes only the files that `chrysalis/generated.json` says it wrote.

## Layout

| Path | Holds |
|---|---|
| `AGENTS.md` | The entry point for every agent session |
| `CLAUDE.md` | An import of `AGENTS.md`, so Claude Code loads it reliably |
| `LICENSE` | The MIT license |
| `.github/rulesets/` | The `master` ruleset for each copy to import |
| `.github/workflows/` | The `checks` workflow, which runs the tests, the typecheck, and `check.ts` on every pull request |
| `.cursor/`, `.kilo/`, `.kiro/`, `.claude/` | Tool config that `bun chrysalis/scripts/generate.ts` writes. Don't edit it by hand. The template has only the Kiro command hook and the Claude Code settings. |
| `apps/` | One folder per app, created by app setup. The template has none. |
| `chrysalis/agents/` | One file per agent, with its role, write scope, skills, and model class |
| `chrysalis/models.yaml` | The model each model class uses in each tool |
| `chrysalis/stacks/` | Stack source pins, app-copy changes, layer write scopes, commands, and agent instructions |
| `chrysalis/scripts/` | The tracker CLI, the tool generator and the hooks it sets up, and the factory's tests. The tests check that `chrysalis/models.yaml` follows factory ADR 0027 and that the generated tool config is current. `bun chrysalis/scripts/check.ts` runs the automated checks in `chrysalis/workflow/gates.md`. Run the tests with `bun test chrysalis/scripts`. For the typecheck, run `bun install --cwd chrysalis/scripts` once, then `bun run --cwd chrysalis/scripts typecheck`. |
| `chrysalis/workflow/` | The pipeline, gates, document map, and tracker rules |
| `chrysalis/templates/` | Templates for specs, issues, briefs, verdicts, and retros |
| `chrysalis/skills/` | Skills the agents read |
| `chrysalis/UPSTREAM.md` | The upstream commits the skills and templates were checked against |
| `chrysalis/docs/adr/` | Decisions about the factory, and why they were made |
| `chrysalis/docs/planning/` | The initial outline and the JabStack change notes, deleted at release |

## License and credits

Chrysalis uses the MIT license. See [LICENSE](LICENSE).

Some skills and templates adapt material from [Matt Pocock's skills](https://github.com/mattpocock/skills) and [pstack](https://github.com/cursor/plugins/tree/main/pstack). Both are MIT licensed. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists each adapted file.
