// The app setup script. The TPM runs it as
// `bun chrysalis/scripts/app-setup.ts --app <app> --description <sentence> [--stack <stack>] [--tracker local|github] [--repo <owner/repo>] [--issue <ref>]`.
// It builds apps/<app>/ from the stack profile's source repository at the commit the profile pins,
// creates the setup issue, and commits the app on the <app>/setup branch. Step 2 of the pipeline's
// app setup and factory ADRs 0030 and 0037 describe it.
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { loadFactory } from "./lib/factory";
import { run } from "./lib/proc";
import { globToRegExp } from "./lib/scopes";
import { TEMPLATE_REPO, isTemplate } from "./lib/template";
import { RESERVED_APP, checkAppName } from "./lib/tracker/rules";
import { checkRequirements, checkTools } from "./lib/versions";
import type { Tool } from "./lib/versions";

const TRACKER = resolve(import.meta.dir, "tracker.ts");

const USAGE = `Usage: bun chrysalis/scripts/app-setup.ts --app <app> --description <sentence> [options]

Builds apps/<app>/ from the stack profile's source at its pinned commit, creates the app's setup
issue, and commits the app on the <app>/setup branch.

  --app <app>            Lowercase letters, numbers, and hyphens. Not "${RESERVED_APP}".
  --description <text>   One sentence on what the app does.
  --stack <stack>        A stack profile under chrysalis/stacks/. Defaults to jabstack.
  --tracker <type>       local or github. Defaults to local.
  --repo <owner/repo>    For github only. The repository that holds the app's issues.
  --issue <ref>          Reuse a setup issue that an earlier run created, as in todo#1.

Output is JSON. Errors print {"error": "..."} on standard error and exit with code 1, or 2 for bad usage.
See chrysalis/workflow/pipeline.md, "App setup".`;

export class SetupError extends Error {}
class UsageError extends Error {}

type Source = {
  repository: string;
  commit: string;
  setup: string[];
  remove: string[];
  removeScripts: string[];
  replaceText: { files: string; replacements: { old: string; new: string }[] }[];
};

type Profile = { requirements: Record<string, string>; source: Source };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Reads the parts of a stack profile app setup uses, and refuses a profile without a pinned source. */
export function readProfile(path: string, where: string): Profile {
  const data = Bun.YAML.parse(readFileSync(path, "utf8"));
  if (!isObject(data) || !isObject(data.source)) throw new SetupError(`${where} has no source section.`);
  const src = data.source;
  if (typeof src.repository !== "string" || !src.repository) throw new SetupError(`${where}: source.repository must name the source's clone URL.`);
  if (typeof src.commit !== "string" || !/^[0-9a-f]{40}$/.test(src.commit)) throw new SetupError(`${where}: source.commit must be a full 40-character commit SHA.`);
  const copy = isObject(src.copy) ? src.copy : {};
  const replaceText = (Array.isArray(copy.replace_text) ? copy.replace_text : []).filter(isObject).map((entry) => ({
    files: String(entry.files ?? ""),
    replacements: (Array.isArray(entry.replacements) ? entry.replacements : []).filter(isObject).map((r) => ({ old: String(r.old ?? ""), new: String(r.new ?? "") })),
  }));
  const requirements: Record<string, string> = {};
  if (isObject(data.requirements)) for (const [tool, wanted] of Object.entries(data.requirements)) requirements[tool] = String(wanted);
  return {
    requirements,
    source: { repository: src.repository, commit: src.commit, setup: strings(src.setup), remove: strings(copy.remove), removeScripts: strings(copy.remove_package_scripts), replaceText },
  };
}

async function git(args: string[], cwd: string): Promise<string> {
  const result = await run(["git", ...args], { cwd });
  if (result.code !== 0) throw new SetupError(`git ${args[0]} failed: ${result.stderr.trim().split("\n")[0]}`);
  return result.stdout;
}

/** Every file under dir, as paths relative to it with / separators. */
function walk(dir: string, prefix = ""): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(dir, prefix), { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...walk(dir, rel));
    else out.push(rel);
  }
  return out;
}

/** Downloads the source at the pinned commit into dir, and leaves no git history behind. */
export async function fetchSource(source: Source, dir: string): Promise<void> {
  await git(["clone", "--quiet", "--no-checkout", source.repository, dir], tmpdir());
  const found = await run(["git", "rev-parse", "--verify", "--quiet", `${source.commit}^{commit}`], { cwd: dir });
  if (found.code !== 0) throw new SetupError(`The source repository has no commit ${source.commit}, the commit the stack profile pins.`);
  await git(["checkout", "--quiet", "--detach", source.commit], dir);
  const head = (await git(["rev-parse", "HEAD"], dir)).trim();
  if (head !== source.commit) throw new SetupError(`The source checked out ${head}, not the pinned commit ${source.commit}.`);
  rmSync(join(dir, ".git"), { recursive: true, force: true });
}

/** Makes the stack profile's changes to the copy: removals, package scripts, and text replacements. */
export function applyCopyChanges(source: Source, dir: string): void {
  for (const entry of source.remove) {
    const path = join(dir, entry.replace(/\/$/, ""));
    if (!existsSync(path)) throw new SetupError(`The stack profile removes ${entry}, which the source doesn't have at the pinned commit. Update the profile.`);
    rmSync(path, { recursive: true, force: true });
  }
  if (source.removeScripts.length) {
    const path = join(dir, "package.json");
    if (!existsSync(path)) throw new SetupError("The stack profile removes package scripts, and the source has no package.json.");
    const text = readFileSync(path, "utf8");
    const pkg = JSON.parse(text) as { scripts?: Record<string, string> };
    for (const name of source.removeScripts) {
      if (!pkg.scripts || !(name in pkg.scripts)) throw new SetupError(`The stack profile removes the package script ${name}, which package.json doesn't have.`);
      delete pkg.scripts[name];
    }
    const indent = text.match(/^\{\n([ \t]+)"/)?.[1] ?? 2;
    writeFileSync(path, `${JSON.stringify(pkg, null, indent)}\n`);
  }
  const files = walk(dir);
  for (const group of source.replaceText) {
    const re = globToRegExp(group.files);
    const targets = files.filter((f) => re.test(f));
    for (const { old, new: replacement } of group.replacements) {
      let hits = 0;
      for (const file of targets) {
        const text = readFileSync(join(dir, file), "utf8");
        if (!text.includes(old)) continue;
        hits++;
        writeFileSync(join(dir, file), text.replaceAll(old, replacement));
      }
      if (!hits) throw new SetupError(`The stack profile replaces "${old}" in ${group.files}, and no file there has it. Update the profile.`);
    }
  }
}

function appYaml(app: string, description: string, stack: string, commit: string, tracker: string, repo: string | undefined): string {
  return [
    "# App configuration, written by the app setup script. Change it only at the human's request.",
    `name: ${app}`,
    `description: ${JSON.stringify(description)}`,
    `stack: ${stack}`,
    `stack_commit: ${commit}`,
    "tracker:",
    `  type: ${tracker}`,
    ...(repo ? [`  repo: ${repo}`] : []),
    "spec_approval: criteria",
    "",
  ].join("\n");
}

async function trackerCli(root: string, args: string[], input?: string): Promise<Record<string, unknown>> {
  const result = await run([process.execPath, TRACKER, ...args], { cwd: root, input });
  if (result.code !== 0) {
    let message = result.stderr.trim();
    try {
      message = JSON.parse(message).error ?? message;
    } catch {
      // Keep the raw text.
    }
    throw new SetupError(`tracker ${args[0]} failed: ${message}`);
  }
  return JSON.parse(result.stdout) as Record<string, unknown>;
}

export type Options = { root: string; app: string; description: string; stack: string; tracker: "local" | "github"; repo?: string; issue?: string };
export type Result = { app: string; branch: string; issue: string; commit: string; stack: string; stack_commit: string };

/** Checks every refusal before anything changes. Returns the stack profile to build from. */
export async function preflight(opts: Options): Promise<Profile> {
  try {
    checkAppName(opts.app);
  } catch (error) {
    throw new SetupError((error as Error).message);
  }
  if (opts.app === RESERVED_APP) throw new SetupError(`The app name "${RESERVED_APP}" is reserved for the factory's own issues. Pick another name.`);
  if (await isTemplate(opts.root)) {
    throw new SetupError(`origin is the public template, ${TEMPLATE_REPO}, where no app is built. Make your own copy with the README's "Making your own copy" steps, and set up the app there.`);
  }
  const tools: Tool[] = opts.tracker === "github" ? ["bun", "git", "gh"] : ["bun", "git"];
  const problems = await checkTools(tools);
  const factory = loadFactory(opts.root);
  if (!factory.stacks.some((s) => s.name === opts.stack)) throw new SetupError(`No stack profile is named "${opts.stack}". Stacks: ${factory.stacks.map((s) => s.name).join(", ")}.`);
  const where = `chrysalis/stacks/${opts.stack}/profile.yaml`;
  const profile = readProfile(join(opts.root, where), where);
  problems.push(...(await checkRequirements(profile.requirements, where)));
  if (problems.length) throw new SetupError(problems.join(" "));
  if (existsSync(join(opts.root, "apps", opts.app))) throw new SetupError(`apps/${opts.app}/ already exists.`);
  if ((await git(["status", "--porcelain", "--untracked-files=all"], opts.root)).trim()) {
    throw new SetupError("The working tree has uncommitted changes. Commit or remove them, so the setup commit holds only the app.");
  }
  const branch = `${opts.app}/setup`;
  const exists = (await run(["git", "show-ref", "--verify", "--quiet", `refs/heads/${branch}`], { cwd: opts.root })).code === 0;
  if (exists && !opts.issue) throw new SetupError(`The branch ${branch} already exists. Rerun with --issue <ref> to reuse the setup issue an earlier run created.`);
  return profile;
}

export async function setupApp(opts: Options): Promise<Result> {
  const profile = await preflight(opts);
  const { root, app } = opts;
  const branch = `${app}/setup`;
  const work = mkdtempSync(join(tmpdir(), "chrysalis-app-setup-"));
  try {
    const src = join(work, "source");
    await fetchSource(profile.source, src);
    for (const command of profile.source.setup) {
      const result = await run(["sh", "-c", command], { cwd: src });
      if (result.code !== 0) throw new SetupError(`The source's setup command "${command}" exited with code ${result.code}.`);
    }
    applyCopyChanges(profile.source, src);

    const exists = (await run(["git", "show-ref", "--verify", "--quiet", `refs/heads/${branch}`], { cwd: root })).code === 0;
    await git(exists ? ["switch", "--quiet", branch] : ["switch", "--quiet", "-c", branch], root);
    const dest = join(root, "apps", app);
    cpSync(src, dest, { recursive: true, verbatimSymlinks: true });
    writeFileSync(join(dest, "app.yaml"), appYaml(app, opts.description, opts.stack, profile.source.commit, opts.tracker, opts.repo));

    const as = ["--app", app, "--agent", "tpm"];
    let ref = opts.issue;
    if (!ref) {
      const body = `## Setup\n\nApp: ${app}\nStack: ${opts.stack}\nTracker: ${opts.tracker}\n\n${opts.description}\n`;
      ref = String((await trackerCli(root, ["create", ...as, "--kind", "setup", "--title", `Set up ${app}`, "--body-file", "-"], body)).ref);
    }
    const issue = await trackerCli(root, ["show", ref, ...as]);
    if (issue.kind !== "setup") throw new SetupError(`${ref} is a ${issue.kind} issue. --issue names the app's setup issue.`);
    if (issue.branch !== branch) await trackerCli(root, ["link", ref, ...as, "--field", "branch", "--value", branch]);

    const rel = relative(root, dest).split("\\").join("/");
    await git(["add", "--", rel], root);
    const message = `Set up ${app} from ${opts.stack} at ${profile.source.commit.slice(0, 7)}\n\nAgent: tpm\nIssue: ${ref}\n`;
    const commit = await run(["git", "commit", "--quiet", "-F", "-", "--", rel], { cwd: root, input: message });
    if (commit.code !== 0) throw new SetupError(`The setup commit failed: ${commit.stderr.trim().split("\n")[0]} ${ref} exists. Fix the problem, remove apps/${app}/, and rerun with --issue ${ref}.`);
    const sha = (await git(["rev-parse", "HEAD"], root)).trim();
    return { app, branch, issue: ref, commit: sha, stack: opts.stack, stack_commit: profile.source.commit };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

async function main(argv: string[]): Promise<Result | undefined> {
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: {
        app: { type: "string" },
        description: { type: "string" },
        stack: { type: "string" },
        tracker: { type: "string" },
        repo: { type: "string" },
        issue: { type: "string" },
        help: { type: "boolean" },
      },
      strict: true,
    }).values as Record<string, string | boolean | undefined>;
  } catch (error) {
    throw new UsageError((error as Error).message);
  }
  if (values.help) {
    console.log(USAGE);
    return undefined;
  }
  for (const name of ["app", "description"]) if (typeof values[name] !== "string" || !(values[name] as string).trim()) throw new UsageError(`app-setup needs --${name}.`);
  const tracker = (values.tracker ?? "local") as string;
  if (tracker !== "local" && tracker !== "github") throw new UsageError(`--tracker takes local or github. Got "${tracker}".`);
  if (values.repo && tracker !== "github") throw new UsageError("--repo is for --tracker github only.");
  if (values.repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(values.repo as string)) throw new UsageError(`--repo must look like owner/repo.`);
  const description = (values.description as string).trim();
  if (description.includes("\n")) throw new UsageError("--description must be one line.");
  const top = await run(["git", "rev-parse", "--show-toplevel"]);
  if (top.code !== 0) throw new SetupError("Run app setup inside the factory's git repository.");
  return setupApp({
    root: top.stdout.trim(),
    app: values.app as string,
    description,
    stack: (values.stack as string | undefined) ?? "jabstack",
    tracker,
    repo: values.repo as string | undefined,
    issue: values.issue as string | undefined,
  });
}

if (import.meta.main) {
  try {
    const result = await main(Bun.argv.slice(2));
    if (result !== undefined) console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    const usage = error instanceof UsageError;
    const message = usage ? `${(error as Error).message} Run with --help for usage.` : error instanceof SetupError ? error.message : `Unexpected error: ${(error as Error).stack ?? error}`;
    console.error(JSON.stringify({ error: message }));
    process.exit(usage ? 2 : 1);
  }
}
