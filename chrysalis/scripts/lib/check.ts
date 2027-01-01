// The automated checks that check.ts runs. chrysalis/workflow/gates.md lists them, and factory ADRs
// 0017 and 0036 say why a script enforces them. Each check returns one failure per problem, naming the
// file it found the problem in. No failure carries a secret: the checks print paths, refs, SHAs, and
// test names, never a remote URL, a command's output, or an error message from a test.
import { posix } from "node:path";
import { checkPlan } from "../generate";
import { loadApp } from "../tracker";
import { appStack, loadFactory } from "./factory";
import type { Factory, StackProfile } from "./factory";
import { planFiles } from "./generate";
import { run } from "./proc";
import { exactScope, globToRegExp, inScope } from "./scopes";
import type { Scope } from "./scopes";
import { isTemplate } from "./template";
import { GitHubAdapter } from "./tracker/github";
import { parseIssueFile } from "./tracker/local";
import { RESERVED_APP, parseVerdict } from "./tracker/rules";
import type { Gate, Issue, Kind } from "./tracker/rules";

export const CHECKS = {
  1: "issue and spec links",
  2: "frozen spec",
  3: "RED",
  4: "frozen acceptance tests",
  5: "one test per criterion",
  6: "trailers and write scopes",
  7: "gate verdicts",
  8: "issue citations in markers",
  9: "one area per pull request",
  10: "generated tool files",
  11: "accepted ADRs",
  12: "no apps in the template",
} as const;
export type CheckId = keyof typeof CHECKS;

export type Failure = { check: CheckId; file: string; message: string };

/** One line per failure, naming the check and the file. */
export function formatFailure(f: Failure): string {
  return `check ${f.check} (${CHECKS[f.check]}): ${f.file}: ${f.message}`;
}

/** Stops the run before any check can start, such as when the base branch is missing. */
export class CheckSetupError extends Error {}

export const ADR_DIR = "chrysalis/docs/adr";
export const RENAME_FIX_TRAILER = "ADR-rename-fix";
const ADR_FILE = /^\d{4}-[a-z0-9-]+\.md$/;
const STATUS_LINE = /^status:.*$/m;
const REF = /^([a-z0-9]+(?:-[a-z0-9]+)*)#([1-9][0-9]*)$/;
const CRITERION_HEADING = /^###\s+(AC-\d+)\b/gm;
// Spelled in parts, so this file's own added lines don't trip check 8.
const MARKER = "TO" + "DO";
// A marker counts when a comment opener comes before it on the line: //, #, /*, *, <!--, or --.
// //, /*, and <!-- may follow any character except the colon of a URL such as https://. #, *, and --
// must start the line or follow whitespace, so a#b, a*b, and --flag don't count as comments.
const COMMENT_MARKER = new RegExp(`(?:(?:^|[^:/])(?:\\/\\/+|\\/\\*+|<!--)|(?:^|\\s)(?:#+|\\*|--))\\s*(?:\\S.*?\\s)?${MARKER}\\b(?!\\([a-z0-9]+(?:-[a-z0-9]+)*#[1-9][0-9]*\\))`);

// ---- git ----

async function git(root: string, args: string[]): Promise<string> {
  const result = await run(["git", ...args], { cwd: root });
  if (result.code !== 0) throw new CheckSetupError(`git ${args[0]} failed: ${result.stderr.trim().split("\n")[0]}`);
  return result.stdout;
}

async function gitOk(root: string, args: string[]): Promise<boolean> {
  return (await run(["git", ...args], { cwd: root })).code === 0;
}

async function revParse(root: string, ref: string): Promise<string | null> {
  const result = await run(["git", "rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { cwd: root });
  return result.code === 0 ? result.stdout.trim() : null;
}

/** Whether a commit is in HEAD's history, so a pass or an approval on it can cover HEAD. */
async function isAncestor(root: string, commit: string, head: string): Promise<boolean> {
  return gitOk(root, ["merge-base", "--is-ancestor", commit, head]);
}

/** A file's text at a commit, or null when it doesn't exist there. */
async function showFile(root: string, commit: string, path: string): Promise<string | null> {
  const result = await run(["git", "show", `${commit}:${path}`], { cwd: root });
  return result.code === 0 ? result.stdout : null;
}

async function listFiles(root: string, commit: string, dir: string): Promise<string[]> {
  const out = await git(root, ["ls-tree", "-r", "-z", "--name-only", commit, "--", dir]);
  return out.split("\0").filter(Boolean);
}

/** Files that differ between two commits, with renames split into a delete and an add. */
async function changedFiles(root: string, from: string, to: string): Promise<string[]> {
  const out = await git(root, ["diff", "--name-only", "-z", "--no-renames", from, to]);
  return out.split("\0").filter(Boolean);
}

// ---- The range under check ----

export type Commit = { sha: string; merge: boolean; agents: string[]; issues: string[]; renameFixes: string[]; files: string[] };

export type Range = { root: string; baseRef: string; base: string; baseTip: string; head: string; branch: string | null; commits: Commit[]; files: string[] };

function trailerValues(text: string): string[] {
  return text
    .split("\x1e")
    .map((v) => v.trim())
    .filter(Boolean);
}

/** The commits on HEAD that the base branch doesn't have, oldest first. */
export async function readRange(root: string, baseRef: string, branch: string | null): Promise<Range> {
  const baseTip = await revParse(root, baseRef);
  if (!baseTip) throw new CheckSetupError(`the base branch ${baseRef} doesn't exist here. Fetch it, or name another with --base.`);
  const head = await revParse(root, "HEAD");
  if (!head) throw new CheckSetupError("HEAD has no commit.");
  const base = (await git(root, ["merge-base", baseTip, head])).trim();
  const keys = ["Agent", "Issue", RENAME_FIX_TRAILER];
  const format = ["%H", "%P", ...keys.map((k) => `%(trailers:key=${k},valueonly,separator=%x1e)`)].join("%x1f") + "%x1d";
  const log = await git(root, ["log", "--reverse", `--format=${format}`, `${base}..${head}`]);
  const commits: Commit[] = [];
  for (const record of log.split("\x1d").map((r) => r.replace(/^\n/, "")).filter(Boolean)) {
    const [sha = "", parents = "", agent = "", issue = "", fixes = ""] = record.split("\x1f");
    const merge = parents.trim().split(" ").filter(Boolean).length > 1;
    const files = merge ? [] : (await git(root, ["diff-tree", "-r", "-z", "--no-commit-id", "--name-only", "--no-renames", "--root", sha])).split("\0").filter(Boolean);
    commits.push({ sha, merge, agents: trailerValues(agent), issues: trailerValues(issue), renameFixes: trailerValues(fixes), files });
  }
  return { root, baseRef, base, baseTip, head, branch, commits, files: await changedFiles(root, base, head) };
}

// ---- Issues ----

const BACKLOG_REFS = ["refs/heads/backlog", "refs/remotes/origin/backlog"];

/** Reads a local-tracker issue from the backlog branch, then from origin's, as the tracker guide says. */
async function readLocalIssue(root: string, app: string, number: number): Promise<Issue | null> {
  for (const ref of BACKLOG_REFS) {
    if (!(await revParse(root, ref))) continue;
    const files = (await listFiles(root, ref, `${app}/`)).filter((path) => Number(posix.basename(path).split("-")[0]) === number);
    if (files.length !== 1) continue;
    const text = await showFile(root, ref, files[0]!);
    if (text === null) continue;
    const data = parseIssueFile(text, `backlog/${files[0]}`);
    return { ...data, ref: `${app}#${number}`, app, number, location: `backlog/${files[0]}` };
  }
  return null;
}

export type IssueReader = (root: string, ref: string) => Promise<Issue>;

/** Reads an issue from its app's tracker. Throws with a message for check 1 when it can't. */
export const readIssue: IssueReader = async (root, ref) => {
  const match = ref.match(REF);
  if (!match) throw new Error(`"${ref}" isn't an issue reference such as todo#12.`);
  const app = match[1]!;
  const number = Number(match[2]);
  const config = app === RESERVED_APP ? { type: "local" as const } : await loadApp(root, app);
  if (config.type === "github") {
    const issue = await (await GitHubAdapter.open(root, app, config.repo)).get(number);
    if (!issue) throw new Error(`${ref} doesn't exist in the app's GitHub tracker.`);
    return issue;
  }
  const issue = await readLocalIssue(root, app, number);
  if (!issue) {
    throw new Error(`${ref} isn't on the backlog branch or origin/backlog. The TPM, or the factory-maintainer for factory work, pushes backlog with git push origin backlog before pr-open.`);
  }
  return issue;
};

// ---- What each issue kind needs ----

const GATED_KINDS: Kind[] = ["setup", "slice", "small-change", "bug"];

export function bodyCriteria(body: string): string[] {
  return [...body.matchAll(CRITERION_HEADING)].map((m) => m[1]!);
}

/** Slices, bugs, and small changes with criteria go through RED. */
export function needsRed(issue: Issue): boolean {
  return issue.kind === "slice" || issue.kind === "bug" || (issue.kind === "small-change" && bodyCriteria(issue.body).length > 0);
}

/** The gates before the code review gate that the issue's kind passes through, in order. */
export function earlierGates(issue: Issue): Gate[] {
  const gates: Gate[] = [];
  if (needsRed(issue)) gates.push("red-review");
  if (GATED_KINDS.includes(issue.kind)) gates.push("security", "test");
  return gates;
}

/** Everything the checks need to know about the issue the branch belongs to. */
export type Work = {
  issue: Issue;
  /** The app's stack profile, or null for factory issues and apps whose stack can't be read. */
  stack: StackProfile | null;
  /** The acceptance test glob from the repository root, or null without a stack. */
  testGlob: string | null;
};

function workFor(factory: Factory, root: string, issue: Issue): Work {
  if (issue.app === RESERVED_APP) return { issue, stack: null, testGlob: null };
  const stack = appStack(root, issue.app, factory.stacks);
  const testGlob = stack?.test_files ? `apps/${issue.app}/${stack.test_files}` : null;
  return { issue, stack, testGlob };
}

function matches(glob: string): (path: string) => boolean {
  const re = globToRegExp(glob);
  return (path) => re.test(path);
}

// ---- Check 1: issue and spec links ----

/** Reads the pull request body from the GitHub Actions event file, when CI runs on a pull request. */
async function prBody(): Promise<string | null> {
  const path = process.env.GITHUB_EVENT_PATH;
  if (!path) return null;
  try {
    const event = JSON.parse(await Bun.file(path).text());
    const body = event?.pull_request?.body;
    return typeof body === "string" ? body : event?.pull_request ? "" : null;
  } catch {
    return null;
  }
}

/** The one issue the branch's commits name, or a failure. */
export function branchIssue(range: Range): { ref: string | null; failures: Failure[] } {
  const refs = new Set(range.commits.filter((c) => !c.merge).flatMap((c) => c.issues));
  if (refs.size === 1) return { ref: [...refs][0]!, failures: [] };
  const file = range.branch ?? "HEAD";
  if (refs.size === 0) return { ref: null, failures: [{ check: 1, file, message: "no commit in the range has an Issue: trailer, so the branch cites no issue." }] };
  return { ref: null, failures: [{ check: 1, file, message: `the commits name more than one issue (${[...refs].sort().join(", ")}). A branch holds one issue's work.` }] };
}

export async function checkLinks(range: Range, work: Work, body: string | null): Promise<Failure[]> {
  const out: Failure[] = [];
  const { issue } = work;
  const branch = range.branch;
  if (branch && branch !== "master") {
    const factory = branch.match(/^factory\/(\d+)-/);
    if (branch.startsWith(`${RESERVED_APP}/`) && (!factory || `${RESERVED_APP}#${factory[1]}` !== issue.ref)) {
      out.push({ check: 1, file: branch, message: `a factory branch is named factory/<n>-<slug> after its issue, and this one's commits cite ${issue.ref}.` });
    } else if (!branch.startsWith(`${RESERVED_APP}/`) && branch.split("/")[0] !== issue.app) {
      out.push({ check: 1, file: branch, message: `the branch belongs to app ${branch.split("/")[0]}, but its commits cite ${issue.ref}.` });
    }
    if (issue.branch && issue.branch !== branch) out.push({ check: 1, file: branch, message: `${issue.ref} links the branch ${issue.branch}, not this one.` });
  }
  if (issue.kind === "slice") {
    if (!issue.spec) out.push({ check: 1, file: issue.ref, message: `${issue.ref} is a slice and links no spec path.` });
    else if ((await showFile(range.root, range.head, issue.spec)) === null) out.push({ check: 1, file: issue.spec, message: `${issue.ref} links this spec, but HEAD has no such file.` });
  }
  if (body !== null) {
    const lines = body.replace(/\r\n/g, "\n").split("\n");
    if (!lines.includes(`Issue: ${issue.ref}`)) out.push({ check: 1, file: "pull request body", message: `it has no line "Issue: ${issue.ref}".` });
    if (issue.kind === "slice" && issue.spec && !lines.includes(`Spec: ${issue.spec}`)) {
      out.push({ check: 1, file: "pull request body", message: `it has no line "Spec: ${issue.spec}".` });
    }
  }
  return out;
}

// ---- Check 2: frozen spec ----

export async function checkFrozenSpec(range: Range, work: Work): Promise<Failure[]> {
  const { issue } = work;
  if (issue.kind !== "slice" || !issue.spec) return [];
  if (!issue.spec_sha) return [{ check: 2, file: issue.spec, message: `${issue.ref} has no spec_sha, so the spec has no approved commit.` }];
  if (!(await revParse(range.root, issue.spec_sha))) return [{ check: 2, file: issue.spec, message: `the approved commit ${issue.spec_sha} isn't in this repository.` }];
  if (!(await isAncestor(range.root, issue.spec_sha, range.head))) return [{ check: 2, file: issue.spec, message: `the approved commit ${issue.spec_sha.slice(0, 7)} isn't in HEAD's history.` }];
  if (await gitOk(range.root, ["diff", "--quiet", issue.spec_sha, range.head, "--", issue.spec])) return [];
  return [{ check: 2, file: issue.spec, message: `the spec changed after its approved commit ${issue.spec_sha}. A change needs a new spec check and approval.` }];
}

// ---- Check 5: one test per criterion ----

function escapeRe(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type Criteria = { prefix: string; ids: string[] | null; file: string };

/** The test name prefix and criterion IDs. ids is null for a bug, whose one test may name any criterion. */
export async function readCriteria(range: Range, commit: string, work: Work): Promise<Criteria | Failure> {
  const { issue } = work;
  if (issue.kind === "bug") return { prefix: issue.ref, ids: null, file: issue.ref };
  if (issue.kind === "small-change") return { prefix: issue.ref, ids: bodyCriteria(issue.body), file: issue.ref };
  const text = issue.spec ? await showFile(range.root, commit, issue.spec) : null;
  if (text === null) return { check: 5, file: issue.spec ?? issue.ref, message: "the spec can't be read, so its criteria can't be matched to tests." };
  const id = text.match(/^---\n[\s\S]*?^id:\s*(\S+)\s*$/m)?.[1];
  if (!id) return { check: 5, file: issue.spec!, message: "the spec's frontmatter has no id, the slice ID that starts each test name." };
  return { prefix: id, ids: bodyCriteria(text), file: issue.spec! };
}

export type TestName = { criterion: string; file: string; title: string };

/** Every acceptance test at the commit whose name starts with [<prefix> <criterion>]. */
export async function findTests(range: Range, commit: string, work: Work, prefix: string): Promise<TestName[]> {
  if (!work.testGlob) return [];
  const isTest = matches(work.testGlob);
  const files = (await listFiles(range.root, commit, `apps/${work.issue.app}/`)).filter(isTest);
  const pattern = new RegExp(`\\[${escapeRe(prefix)} ([^\\]\\s]+)\\]([^'"\`\\n]*)`, "g");
  const out: TestName[] = [];
  for (const file of files) {
    const text = (await showFile(range.root, commit, file)) ?? "";
    for (const m of text.matchAll(pattern)) out.push({ criterion: m[1]!, file, title: `[${prefix} ${m[1]}]${m[2] ?? ""}`.trim() });
  }
  return out;
}

export async function checkOneTestPerCriterion(range: Range, commit: string, work: Work): Promise<Failure[]> {
  if (!needsRed(work.issue)) return [];
  if (!work.testGlob) return [{ check: 5, file: `apps/${work.issue.app}/app.yaml`, message: "the app's stack profile sets no test.files, so its acceptance tests can't be found." }];
  const criteria = await readCriteria(range, commit, work);
  if ("check" in criteria) return [criteria];
  const tests = await findTests(range, commit, work, criteria.prefix);
  if (criteria.ids === null) {
    if (tests.length === 1) return [];
    return [{ check: 5, file: tests[0]?.file ?? work.testGlob, message: `a bug has exactly one regression test named [${criteria.prefix} <criterion id>], and ${tests.length} exist.` }];
  }
  const out: Failure[] = [];
  if (!criteria.ids.length) out.push({ check: 5, file: criteria.file, message: "it lists no criteria as ### AC-NN headings." });
  for (const id of criteria.ids) {
    const found = tests.filter((t) => t.criterion === id);
    if (found.length === 0) out.push({ check: 5, file: criteria.file, message: `${id} has no test named [${criteria.prefix} ${id}].` });
    if (found.length > 1) out.push({ check: 5, file: found[1]!.file, message: `${id} has ${found.length} tests named [${criteria.prefix} ${id}]. Each criterion has exactly one.` });
  }
  for (const test of tests) {
    if (!criteria.ids.includes(test.criterion)) out.push({ check: 5, file: test.file, message: `the test [${criteria.prefix} ${test.criterion}] names a criterion that ${criteria.file} doesn't list.` });
  }
  return out;
}

// ---- Check 3: RED ----

type Report = { suites?: ReportSuite[]; errors?: unknown[] };
type ReportSuite = { suites?: ReportSuite[]; specs?: { title: string; tests?: { results?: { status?: string; error?: { message?: string }; errors?: { message?: string }[] }[] }[] }[] };

function reportSpecs(suites: ReportSuite[] = []): NonNullable<ReportSuite["specs"]> {
  return suites.flatMap((s) => [...(s.specs ?? []), ...reportSpecs(s.suites)]);
}

const ANSI = /\x1b\[[0-9;]*m/g;

/** Why a test result doesn't count as failing on an assertion, or null when it does. */
export function redProblem(result: { status?: string; error?: { message?: string }; errors?: { message?: string }[] } | undefined): string | null {
  if (!result) return "didn't run";
  if (result.status === "passed") return "passes, so it doesn't show that the behavior is missing";
  if (result.status === "timedOut") return "timed out before an assertion failed. Assert that the element is visible before acting on it";
  if (result.status === "skipped") return "was skipped";
  if (result.status !== "failed") return `ended as ${result.status ?? "unknown"}`;
  const message = (result.error?.message ?? result.errors?.[0]?.message ?? "").replace(ANSI, "");
  return /^\s*(?:Error:\s*)?expect\(/.test(message) ? null : "threw an error before an assertion failed";
}

function shellQuote(text: string): string {
  return `'${text.replaceAll("'", `'\\''`)}'`;
}

/** check.ts --red: the RED commit changes only acceptance tests, and each criterion's test fails on an assertion. */
export async function checkRed(range: Range, work: Work): Promise<Failure[]> {
  const out: Failure[] = [];
  const { issue, stack, testGlob } = work;
  if (!needsRed(issue)) return [{ check: 3, file: issue.ref, message: `${issue.ref} is a ${issue.kind} issue without criteria, so it has no RED commit.` }];
  if (!stack || !testGlob) return [{ check: 3, file: `apps/${issue.app}/app.yaml`, message: "the app's stack profile can't be read, or sets no test.files." }];
  const isTest = matches(testGlob);
  const files = (await git(range.root, ["diff-tree", "-r", "-z", "--no-commit-id", "--name-only", "--no-renames", "--root", range.head])).split("\0").filter(Boolean);
  for (const file of files) if (!isTest(file)) out.push({ check: 3, file, message: "the RED commit changes this file, and a RED commit changes only acceptance test files." });
  out.push(...(await checkOneTestPerCriterion(range, range.head, work)));
  if (!stack.red_command) return [...out, { check: 3, file: `chrysalis/stacks/${stack.name}/profile.yaml`, message: "the profile sets no test.red_command, so check.ts can't run the tests." }];
  const criteria = await readCriteria(range, range.head, work);
  if ("check" in criteria) return out;
  const tests = await findTests(range, range.head, work, criteria.prefix);
  if (!tests.length) return out;
  const appDir = `apps/${issue.app}`;
  const testFiles = [...new Set(tests.map((t) => posix.relative(appDir, t.file)))];
  const command = stack.red_command.replace("<files>", testFiles.map(shellQuote).join(" "));
  const result = await run(["sh", "-c", command], { cwd: `${range.root}/${appDir}` });
  let report: Report;
  try {
    report = JSON.parse(result.stdout) as Report;
  } catch {
    return [...out, { check: 3, file: `chrysalis/stacks/${stack.name}/profile.yaml`, message: `test.red_command exited with code ${result.code} and printed no JSON report.` }];
  }
  if (report.errors?.length) out.push({ check: 3, file: testFiles.map((f) => `${appDir}/${f}`).join(", "), message: "the runner reported an error outside any test, such as a syntax error or a missing fixture." });
  const specs = reportSpecs(report.suites);
  for (const test of tests) {
    const tag = `[${criteria.prefix} ${test.criterion}]`;
    const spec = specs.find((s) => s.title.startsWith(tag));
    const results = spec?.tests?.flatMap((t) => t.results ?? []) ?? [];
    const problem = redProblem(results[results.length - 1]);
    if (problem) out.push({ check: 3, file: test.file, message: `${tag} ${problem}.` });
  }
  return out;
}

// ---- Check 4: frozen acceptance tests ----

export async function checkFrozenTests(range: Range, work: Work): Promise<Failure[]> {
  const { issue, testGlob } = work;
  if (!needsRed(issue) || !testGlob) return [];
  if (!issue.red_sha) return [{ check: 4, file: issue.ref, message: `${issue.ref} has no red_sha. The TPM records it when the RED review passes.` }];
  if (!(await revParse(range.root, issue.red_sha))) return [{ check: 4, file: issue.ref, message: `the RED commit ${issue.red_sha} isn't in this repository.` }];
  if (!(await isAncestor(range.root, issue.red_sha, range.head))) return [{ check: 4, file: issue.ref, message: `the RED commit ${issue.red_sha.slice(0, 7)} isn't in HEAD's history.` }];
  const isTest = matches(testGlob);
  return (await changedFiles(range.root, issue.red_sha, range.head))
    .filter(isTest)
    .map((file) => ({ check: 4 as const, file, message: `this acceptance test changed after the RED commit ${issue.red_sha}.` }));
}

// ---- The setup commit ----

/**
 * The app setup script's commit, which factory ADR 0037 lets through checks 6 and 8: the first commit
 * on <app>/setup, by the TPM, citing the app's setup issue, changing only files under apps/<app>/, with
 * an app.yaml whose stack_commit is the commit its stack profile pins. Returns its SHA, or null.
 */
export async function setupCommit(range: Range, factory: Factory, issue: Issue | null): Promise<string | null> {
  const first = range.commits[0];
  if (!first || first.merge || !issue || issue.kind !== "setup" || issue.app === RESERVED_APP) return null;
  const app = issue.app;
  if (range.branch !== `${app}/setup`) return null;
  if (first.agents.length !== 1 || first.agents[0] !== "tpm" || first.issues.length !== 1 || first.issues[0] !== issue.ref) return null;
  if (!first.files.length || !first.files.every((f) => f.startsWith(`apps/${app}/`))) return null;
  const yaml = await showFile(range.root, first.sha, `apps/${app}/app.yaml`);
  if (yaml === null) return null;
  let data: { stack?: unknown; stack_commit?: unknown };
  try {
    data = (Bun.YAML.parse(yaml) ?? {}) as typeof data;
  } catch {
    return null;
  }
  const stack = factory.stacks.find((s) => s.name === data.stack);
  if (!stack?.source_commit || data.stack_commit !== stack.source_commit) return null;
  return first.sha;
}

// ---- Check 6: trailers and write scopes ----

export function checkTrailers(range: Range, factory: Factory, issueRef: string | null, setupSha: string | null = null): Failure[] {
  const out: Failure[] = [];
  const app = issueRef?.match(REF)?.[1] ?? null;
  const scopeApp = app === RESERVED_APP ? null : app;
  const stack = scopeApp ? appStack(range.root, scopeApp, factory.stacks) : null;
  for (const commit of range.commits) {
    if (commit.merge) continue;
    const short = commit.sha.slice(0, 7);
    if (commit.agents.length !== 1) out.push({ check: 6, file: short, message: `commit ${short} has ${commit.agents.length} Agent: trailers. Each commit has exactly one.` });
    if (commit.issues.length !== 1) out.push({ check: 6, file: short, message: `commit ${short} has ${commit.issues.length} Issue: trailers. Each commit has exactly one.` });
    if (commit.agents.length !== 1 || commit.sha === setupSha) continue;
    const agent = factory.agents.find((a) => a.name === commit.agents[0]);
    if (!agent) {
      out.push({ check: 6, file: short, message: `commit ${short} names the agent "${commit.agents[0]}", which chrysalis/agents/ doesn't define.` });
      continue;
    }
    const scope: Scope = exactScope(agent.write_scope, scopeApp, stack);
    for (const file of commit.files) {
      if (inScope(file, scope)) continue;
      const message = agent.write_scope.length
        ? `commit ${short} by ${agent.name} changes this file, which is outside its write scope${scopeApp ? ` for app ${scopeApp}` : ""}.`
        : `commit ${short} by ${agent.name} changes this file, but ${agent.name}'s write scope is empty, so it commits no files.`;
      out.push({ check: 6, file, message });
    }
  }
  return out;
}

// ---- Check 7: gate verdicts ----

/** The files whose change after a pass invalidates it, as the verdict rules in gates.md define. */
function gateInputs(gate: Gate, work: Work, factory: Factory): (path: string) => boolean {
  const { issue, testGlob } = work;
  if (gate === "red-review") {
    const isTest = testGlob ? matches(testGlob) : () => false;
    return (path) => path === issue.spec || isTest(path);
  }
  const docs = factory.agents.find((a) => a.name === "documentation");
  const docScope = docs ? exactScope(docs.write_scope, issue.app, work.stack) : { globs: [], rootFiles: false };
  return (path) => !inScope(path, docScope);
}

export async function checkVerdicts(range: Range, work: Work, factory: Factory): Promise<Failure[]> {
  const out: Failure[] = [];
  const { issue } = work;
  for (const gate of earlierGates(issue)) {
    const verdicts = issue.comments.flatMap((c) => {
      if (c.type !== "verdict") return [];
      try {
        const v = parseVerdict(c.body);
        return v.gate === gate ? [v] : [];
      } catch {
        return [];
      }
    });
    const latest = verdicts[verdicts.length - 1];
    if (!latest) {
      out.push({ check: 7, file: issue.ref, message: `${issue.ref} has no ${gate} verdict.` });
      continue;
    }
    if (latest.verdict !== "pass") {
      out.push({ check: 7, file: issue.ref, message: `the latest ${gate} verdict is a block, on ${latest.commit}.` });
      continue;
    }
    if (!(await revParse(range.root, latest.commit))) {
      out.push({ check: 7, file: issue.ref, message: `the ${gate} pass names ${latest.commit}, which isn't in this repository.` });
      continue;
    }
    if (!(await isAncestor(range.root, latest.commit, range.head))) {
      out.push({ check: 7, file: issue.ref, message: `the ${gate} pass names ${latest.commit.slice(0, 7)}, which isn't in HEAD's history, so it never covered this branch.` });
      continue;
    }
    const isInput = gateInputs(gate, work, factory);
    const changed = (await changedFiles(range.root, latest.commit, range.head)).filter(isInput);
    if (changed.length) out.push({ check: 7, file: changed[0]!, message: `this file changed after the ${gate} pass on ${latest.commit.slice(0, 7)}, so the gate runs again.` });
  }
  return out;
}

// ---- Check 8: markers cite an issue ----

/** Lines the range adds with an uncited marker in a comment. Text in backticks doesn't count. */
export async function checkTodos(range: Range, setupSha: string | null = null): Promise<Failure[]> {
  // The setup commit copies the stack's source as it is, so the scan starts after it.
  const diff = await git(range.root, ["diff", "-U0", "--no-color", "--no-ext-diff", setupSha ?? range.base, range.head]);
  const out: Failure[] = [];
  let file = "";
  let line = 0;
  for (const text of diff.split("\n")) {
    if (text.startsWith("+++ ")) {
      file = text.startsWith("+++ b/") ? text.slice(6) : "";
      continue;
    }
    const hunk = text.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
    if (hunk) {
      line = Number(hunk[1]);
      continue;
    }
    if (!text.startsWith("+") || !file) continue;
    const code = text.slice(1).replace(/`[^`]*`/g, "");
    if (COMMENT_MARKER.test(code)) out.push({ check: 8, file: `${file}:${line}`, message: `this line adds a ${MARKER} that cites no issue. Write it as ${MARKER}(<app>#<n>).` });
    line++;
  }
  return out;
}

// ---- Check 9: one area ----

export function areaOf(path: string): string {
  const parts = path.split("/");
  return parts[0] === "apps" && parts.length > 2 ? `app ${parts[1]}` : "the factory";
}

export function checkOneArea(range: Range): Failure[] {
  const seen = new Map<string, string>();
  for (const file of range.files) if (!seen.has(areaOf(file))) seen.set(areaOf(file), file);
  if (seen.size <= 1) return [];
  const [first, ...rest] = [...seen.entries()];
  return rest.map(([area, file]) => ({ check: 9 as const, file, message: `the change touches ${first![0]} and ${area}. A pull request changes either the factory or one app.` }));
}

// ---- Check 10: generated tool files ----

export function checkGenerated(root: string, factory: Factory): Failure[] {
  return checkPlan(root, planFiles(factory)).map((problem) => {
    const file = problem.split(" ")[0]!;
    return { check: 10, file, message: `${problem.slice(file.length).trim()} Run bun chrysalis/scripts/generate.ts and commit what it writes.` };
  });
}

// ---- Check 11: accepted ADRs ----

function adrStatus(text: string): string {
  return text.replace(/\r\n/g, "\n").match(STATUS_LINE)?.[0].slice("status:".length).trim() ?? "";
}

function withoutStatus(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(STATUS_LINE, "status:");
}

/**
 * Accepted ADRs keep their text. The check covers every ADR that the base branch's tip, or the commit
 * the branch split from, has as accepted or superseded. Each commit on the branch may change only
 * such an ADR's status line, from accepted to "superseded by NNNN", unless that commit carries an
 * ADR-rename-fix trailer with the ADR's number. The branch's own commits are what a merge applies, so
 * an ADR the base branch changed after the split fails only when the branch changes it too. Every
 * ADR at HEAD is named NNNN-<slug>.md and has a valid status.
 */
export async function checkAdrs(range: Range): Promise<Failure[]> {
  const out: Failure[] = [];
  const headFiles = await listFiles(range.root, range.head, `${ADR_DIR}/`);
  const numbers = new Set(headFiles.map((path) => posix.basename(path).slice(0, 4)));
  const statusProblem = (name: string, status: string) => {
    const superseded = status.match(/^superseded by (\d{4})$/);
    if (status === "proposed" || status === "accepted") return null;
    if (superseded && superseded[1] !== name.slice(0, 4) && numbers.has(superseded[1]!)) return null;
    return `status "${status}" must be proposed, accepted, or "superseded by NNNN" naming another ADR.`;
  };
  for (const path of headFiles) {
    const name = posix.basename(path);
    if (!ADR_FILE.test(name) || posix.dirname(path) !== ADR_DIR) {
      out.push({ check: 11, file: path, message: "ADR files are named NNNN-<slug>.md, directly in the ADR folder." });
      continue;
    }
    const problem = statusProblem(name, adrStatus((await showFile(range.root, range.head, path)) ?? ""));
    if (problem) out.push({ check: 11, file: path, message: problem });
  }

  const frozen = (text: string | null) => text !== null && (adrStatus(text) === "accepted" || adrStatus(text).startsWith("superseded by"));
  const paths = new Set([...(await listFiles(range.root, range.base, `${ADR_DIR}/`)), ...(await listFiles(range.root, range.baseTip, `${ADR_DIR}/`))]);
  for (const path of [...paths].sort()) {
    const name = posix.basename(path);
    if (!ADR_FILE.test(name)) continue;
    const atSplit = await showFile(range.root, range.base, path);
    const atTip = await showFile(range.root, range.baseTip, path);
    if (!frozen(atSplit) && !frozen(atTip)) continue;
    const after = await showFile(range.root, range.head, path);
    // The text the branch started from. An ADR the base branch added after the split has none, so HEAD
    // must match the tip's copy, or leave the file out and let the merge bring it in.
    const before = frozen(atSplit) ? atSplit! : atTip!;
    const where = frozen(atSplit) ? `where this branch split from ${range.baseRef}` : `on ${range.baseRef}`;
    const was = adrStatus(before);
    if (after === null) {
      if (frozen(atSplit)) out.push({ check: 11, file: path, message: `the ADR was ${was} ${where}, and ADRs are never deleted. Restore it.` });
      continue;
    }
    const now = adrStatus(after);
    if (was.startsWith("superseded by") && now !== was) out.push({ check: 11, file: path, message: `the status was "${was}" ${where}, and a superseded ADR's status doesn't change.` });
    if (was === "accepted" && now !== "accepted" && !now.startsWith("superseded by")) out.push({ check: 11, file: path, message: `the ADR was accepted ${where}, so it can't go back to "${now}". Write a new ADR instead.` });
    const number = name.slice(0, 4);
    const fix = `Restore it with git restore --source=${range.baseRef} -- ${path}, and write a new ADR when the change alters its decision. For a path or name fixed after a rename, put the trailer "${RENAME_FIX_TRAILER}: ${number}" on the commit that changes it, and change nothing else in that commit.`;
    if (!frozen(atSplit)) {
      if (withoutStatus(after) !== withoutStatus(before)) out.push({ check: 11, file: path, message: `HEAD's copy differs from the one ${range.baseRef} accepted. ${fix}` });
      continue;
    }
    for (const commit of range.commits) {
      if (commit.merge || !commit.files.includes(path) || commit.renameFixes.includes(number)) continue;
      const parent = await showFile(range.root, `${commit.sha}^`, path);
      const mine = await showFile(range.root, commit.sha, path);
      if (parent !== null && mine !== null && withoutStatus(parent) === withoutStatus(mine)) continue;
      out.push({ check: 11, file: path, message: `commit ${commit.sha.slice(0, 7)} changes the ADR after it was accepted, without the trailer "${RENAME_FIX_TRAILER}: ${number}". ${fix}` });
    }
  }
  return out;
}

// ---- Check 12: no apps in the template ----

/** The public template holds no apps, as factory ADR 0024 says. */
export async function checkNoAppsInTemplate(range: Range): Promise<Failure[]> {
  if (!(await isTemplate(range.root))) return [];
  const files = await listFiles(range.root, range.head, "apps/");
  return files.length ? [{ check: 12, file: "apps/", message: "this repository is the public template, which holds no apps. Build apps in a copy, as the README says." }] : [];
}

// ---- Running the checks ----

export type Options = { root: string; baseRef: string; branch: string | null; red: boolean; readIssue?: IssueReader; prBody?: string | null };
export type Outcome = { failures: Failure[]; notes: string[] };

async function resolveWork(range: Range, factory: Factory, opts: Options, ref: string): Promise<{ work: Work | null; failures: Failure[] }> {
  try {
    const issue = await (opts.readIssue ?? readIssue)(range.root, ref);
    return { work: workFor(factory, range.root, issue), failures: [] };
  } catch (error) {
    return { work: null, failures: [{ check: 1, file: ref, message: `can't read the issue. ${(error as Error).message}` }] };
  }
}

/** Runs every check, or only the RED checks with opts.red, and returns every failure. */
export async function runChecks(opts: Options): Promise<Outcome> {
  const factory = loadFactory(opts.root);
  const notes: string[] = [];
  if (opts.red) {
    const range = await readRange(opts.root, opts.baseRef, opts.branch);
    const head = range.commits[range.commits.length - 1];
    const ref = head && !head.merge && head.issues.length === 1 ? head.issues[0]! : null;
    if (!ref) return { failures: [{ check: 1, file: "HEAD", message: "the RED commit needs exactly one Issue: trailer." }], notes };
    const { work, failures } = await resolveWork(range, factory, opts, ref);
    if (!work) return { failures, notes };
    notes.push(`Ran the RED checks on ${range.head.slice(0, 7)} for ${ref}.`);
    return { failures: await checkRed(range, work), notes };
  }

  const range = await readRange(opts.root, opts.baseRef, opts.branch);
  const failures: Failure[] = [];
  failures.push(...(await checkAdrs(range)), ...(await checkNoAppsInTemplate(range)));
  const areas = new Set(range.files.map(areaOf));
  if (!range.commits.length || areas.has("the factory")) failures.push(...checkGenerated(opts.root, factory));
  else notes.push("Skipped check 10, because the change doesn't touch the factory.");
  if (!range.commits.length) {
    notes.push(`HEAD has no commits that ${opts.baseRef} lacks, so only checks 10, 11, and 12 ran.`);
    return { failures, notes };
  }
  const { ref, failures: linkFailures } = branchIssue(range);
  failures.push(...linkFailures);
  const resolved = ref ? await resolveWork(range, factory, opts, ref) : { work: null, failures: [] };
  failures.push(...resolved.failures);
  const work = resolved.work;
  const setupSha = await setupCommit(range, factory, work?.issue ?? null);
  if (setupSha) notes.push(`Treated ${setupSha.slice(0, 7)} as the app setup commit, so checks 6 and 8 skip it.`);
  failures.push(...checkOneArea(range), ...(await checkTodos(range, setupSha)), ...checkTrailers(range, factory, ref, setupSha));
  if (ref) {
    if (work) {
      const body = opts.prBody === undefined ? await prBody() : opts.prBody;
      failures.push(
        ...(await checkLinks(range, work, body)),
        ...(await checkFrozenSpec(range, work)),
        ...(await checkFrozenTests(range, work)),
        ...(await checkOneTestPerCriterion(range, range.head, work)),
        ...(await checkVerdicts(range, work, factory)),
      );
    } else {
      notes.push("Skipped checks 2, 4, 5, and 7, because the issue can't be read.");
    }
  }
  notes.push(`Checked ${range.commits.length} commits in ${opts.baseRef}...HEAD.`);
  return { failures: failures.sort((a, b) => a.check - b.check), notes };
}
