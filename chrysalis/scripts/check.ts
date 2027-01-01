// The factory's automated checks. Run it as `bun chrysalis/scripts/check.ts` on a work branch, or with
// `--red` on a RED commit. CI runs it on every pull request. chrysalis/workflow/gates.md lists the
// checks, and lib/check.ts holds them. It prints one line per failure, naming the check and the file,
// and exits with code 1 on any failure.
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { CheckSetupError, formatFailure, runChecks } from "./lib/check";
import { FactoryError } from "./lib/factory";
import { run } from "./lib/proc";

const USAGE = `Usage: bun chrysalis/scripts/check.ts [--red] [--base <ref>] [--root <dir>]

Runs the automated checks in chrysalis/workflow/gates.md on the commits that HEAD has and the base
branch lacks, and exits with code 1 when any check fails.

  --red         Run only the RED checks, on the RED commit at HEAD.
  --base <ref>  The branch to compare with. Defaults to origin/master in CI and master elsewhere.
  --root <dir>  The repository root. Defaults to this script's repository.`;

async function currentBranch(root: string): Promise<string | null> {
  // GitHub Actions checks out a pull request's merge commit, so it names the branch in GITHUB_HEAD_REF.
  if (process.env.GITHUB_HEAD_REF) return process.env.GITHUB_HEAD_REF;
  const result = await run(["git", "branch", "--show-current"], { cwd: root });
  return result.code === 0 && result.stdout.trim() ? result.stdout.trim() : null;
}

async function main(argv: string[]): Promise<number> {
  let values;
  try {
    values = parseArgs({ args: argv, options: { red: { type: "boolean" }, base: { type: "string" }, root: { type: "string" }, help: { type: "boolean" } }, strict: true }).values;
  } catch (error) {
    console.error(`${(error as Error).message}\n\n${USAGE}`);
    return 2;
  }
  if (values.help) {
    console.log(USAGE);
    return 0;
  }
  const root = resolve(values.root ?? resolve(import.meta.dir, "..", ".."));
  const baseRef = values.base ?? (process.env.CI ? "origin/master" : "master");
  try {
    const { failures, notes } = await runChecks({ root, baseRef, branch: await currentBranch(root), red: values.red === true });
    for (const note of notes) console.log(note);
    if (failures.length) {
      for (const failure of failures) console.error(formatFailure(failure));
      console.error(`${failures.length} ${failures.length === 1 ? "check failure" : "check failures"}.`);
      return 1;
    }
    console.log(values.red ? "The RED checks pass." : "Every check passes.");
    return 0;
  } catch (error) {
    if (error instanceof FactoryError) {
      for (const problem of error.problems) console.error(`check 10 (generated tool files): ${problem}`);
      return 1;
    }
    if (error instanceof CheckSetupError) {
      console.error(`check.ts couldn't start: ${error.message}`);
      return 1;
    }
    throw error;
  }
}

if (import.meta.main) process.exit(await main(Bun.argv.slice(2)));
