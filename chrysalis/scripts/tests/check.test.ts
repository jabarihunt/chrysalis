// Tests for check.ts. Each check gets a passing case and at least one failing case, in scratch git
// repositories that hold a copy of the factory's agent files, skills, and stack profiles, plus a small
// test stack whose RED command is tests/fake-red-runner.ts. See chrysalis/workflow/gates.md.
import { afterEach, describe, expect, test } from "bun:test";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { writePlan } from "../generate";
import { ADR_DIR, RENAME_FIX_TRAILER, checkAdrs, checkNoAppsInTemplate, checkFrozenSpec, checkFrozenTests, checkGenerated, checkLinks, checkOneArea, checkOneTestPerCriterion, checkRed, checkTodos, checkTrailers, checkVerdicts, formatFailure, readIssue, readRange, redProblem, runChecks } from "../lib/check";
import type { Failure, Work } from "../lib/check";
import { appStack, loadFactory } from "../lib/factory";
import { planFiles } from "../lib/generate";
import { emptyFields } from "../lib/tracker/rules";
import type { Comment, Issue, Kind } from "../lib/tracker/rules";
import { cleanup, sh, tempDir, tracker } from "./helpers";

const REPO = resolve(import.meta.dir, "..", "..", "..");
const RUNNER = resolve(import.meta.dir, "fake-red-runner.ts");
// Built from parts, so this file's own lines don't trip check 8.
const MARK = "TO" + "DO";

afterEach(cleanup);

const TEST_STACK = `name: teststack
write_scopes:
  backend:
    - "apps/<app>/src/server/**"
  frontend:
    - "apps/<app>/src/ui/**"
  database:
    - "apps/<app>/db/**"
commands:
  working_directory: "apps/<app>"
  test: bun test
  secret_scan: gitleaks dir .
  sast: semgrep scan .
security_tools:
  gitleaks: "8.30.1"
  semgrep: "1.190.0"
test:
  files: tests/acceptance/**/*.spec.ts
  red_command: ${JSON.stringify(`"${process.execPath}" "${RUNNER}" <files>`)}
`;

function write(root: string, path: string, text: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

async function commit(root: string, message: string, agent: string | null, issue: string | null, extra: string[] = []): Promise<string> {
  await sh(["git", "add", "-A"], root);
  const trailers = [agent ? `Agent: ${agent}` : null, issue ? `Issue: ${issue}` : null, ...extra].filter(Boolean).join("\n");
  await sh(["git", "commit", "--quiet", "--allow-empty", "-F", "-"], root, `${message}\n\n${trailers}\n`);
  return (await sh(["git", "rev-parse", "HEAD"], root)).trim();
}

/** A repository with the factory's sources, current generated files, an ADR, and app "todo", all on master. */
async function factoryRepo(): Promise<string> {
  const root = join(tempDir(), "repo");
  mkdirSync(root);
  await sh(["git", "init", "--quiet", "-b", "master"], root);
  await sh(["git", "config", "user.name", "Test"], root);
  await sh(["git", "config", "user.email", "test@example.com"], root);
  for (const part of ["agents", "skills", "stacks"]) cpSync(join(REPO, "chrysalis", part), join(root, "chrysalis", part), { recursive: true });
  cpSync(join(REPO, "chrysalis", "models.yaml"), join(root, "chrysalis", "models.yaml"));
  write(root, "chrysalis/stacks/teststack/profile.yaml", TEST_STACK);
  write(root, `${ADR_DIR}/0001-first.md`, "---\nstatus: accepted\ndate: 2026-10-01\n---\n\n# 0001. First\n\nSee chrysalis/old/path.md.\n");
  write(root, "apps/todo/app.yaml", "name: todo\nstack: teststack\ntracker:\n  type: local\n");
  writePlan(root, planFiles(loadFactory(root)));
  await commit(root, "Start", "factory-maintainer", "factory#1");
  return root;
}

async function branch(root: string, name: string): Promise<void> {
  await sh(["git", "switch", "--quiet", "-c", name], root);
}

function issue(kind: Kind, fields: Partial<Issue> = {}): Issue {
  const app = fields.app ?? (kind === "factory" ? "factory" : "todo");
  return {
    ...emptyFields(),
    ref: `${app}#7`,
    app,
    number: 7,
    kind,
    title: "Work",
    status: "implementing",
    body: "",
    comments: [],
    location: `backlog/${app}/0007-work.md`,
    ...fields,
  };
}

function work(root: string, i: Issue): Work {
  const factory = loadFactory(root);
  const stack = i.app === "factory" ? null : appStack(root, i.app, factory.stacks);
  return { issue: i, stack, testGlob: stack?.test_files ? `apps/${i.app}/${stack.test_files}` : null };
}

async function range(root: string, name: string | null = null) {
  return readRange(root, "master", name ?? (await sh(["git", "branch", "--show-current"], root)).trim());
}

function verdict(gate: string, result: "pass" | "block", sha: string): Comment {
  return { type: "verdict", agent: gate === "security" ? "security" : gate === "test" ? "test" : "code-review", at: "2026-12-31T00:00:00Z", body: `Gate: ${gate}\nVerdict: ${result}\nCommit: ${sha}\n` };
}

const SPEC_PATH = "apps/todo/docs/features/due/slices/01-set-due.md";
const SPEC = "---\nid: due-01\napp: todo\n---\n\n# 01. Set a due date\n\n## Acceptance criteria\n\n### AC-01. Shows the date\n\n- Then it shows\n\n### AC-02. Saves the date\n\n- Then it saves\n";
const TESTS = "apps/todo/tests/acceptance/due/set-due.spec.ts";
const testFile = (a: string, b: string) => `test('[due-01 AC-01] Shows the date', () => {}); // outcome: ${a}\ntest('[due-01 AC-02] Saves the date', () => {}); // outcome: ${b}\n`;

/** A slice branch with an approved spec commit and a RED commit. */
async function sliceRepo(outcomes: [string, string] = ["assertion", "assertion"]) {
  const root = await factoryRepo();
  await branch(root, "todo/due-01");
  write(root, SPEC_PATH, SPEC);
  const specSha = await commit(root, "Spec", "spec-writer", "todo#7");
  write(root, TESTS, testFile(...outcomes));
  const redSha = await commit(root, "RED", "test", "todo#7");
  const slice = issue("slice", { spec: SPEC_PATH, spec_sha: specSha, red_sha: redSha, branch: "todo/due-01" });
  return { root, specSha, redSha, slice };
}

const ids = (failures: Failure[]) => failures.map((f) => f.check);

describe("output", () => {
  test("one line per failure names the check and the file", () => {
    expect(formatFailure({ check: 6, file: "a/b.ts", message: "it's wrong." })).toBe("check 6 (trailers and write scopes): a/b.ts: it's wrong.");
  });
});

describe("check 1: issue and spec links", () => {
  test("passes for a slice whose branch, spec, and pull request body line up", async () => {
    const { root, slice } = await sliceRepo();
    const body = `Issue: todo#7\nSpec: ${SPEC_PATH}\n`;
    expect(await checkLinks(await range(root), work(root, slice), body)).toEqual([]);
  });

  test("fails without the spec, on another app's branch, and without the body lines", async () => {
    const { root, slice } = await sliceRepo();
    const r = await range(root);
    expect((await checkLinks(r, work(root, { ...slice, spec: null }), null))[0]!.message).toContain("links no spec path");
    expect((await checkLinks(r, work(root, { ...slice, spec: "apps/todo/missing.md" }), null))[0]!.message).toContain("HEAD has no such file");
    const other = await checkLinks({ ...r, branch: "notes/due-01" }, work(root, slice), null);
    expect(other.map((f) => f.message).join(" ")).toContain("belongs to app notes");
    const body = await checkLinks(r, work(root, slice), "Issue: todo#8\n");
    expect(body.map((f) => f.file)).toEqual(["pull request body", "pull request body"]);
  });

  test("a factory branch must carry its issue's number", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/9-thing");
    write(root, "chrysalis/notes.md", "x\n");
    await commit(root, "Note", "factory-maintainer", "factory#9");
    expect(await checkLinks(await range(root), work(root, issue("factory", { ref: "factory#9" })), null)).toEqual([]);
    expect((await checkLinks(await range(root), work(root, issue("factory", { ref: "factory#8" })), null))[0]!.message).toContain("factory/<n>-<slug>");
  });

  test("the full run fails when the issue can't be read, or the commits cite none or two", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/9-thing");
    write(root, "chrysalis/notes.md", "x\n");
    await commit(root, "Note", "factory-maintainer", "factory#9");
    const missing = await runChecks({ root, baseRef: "master", branch: "factory/9-thing", red: false, prBody: null });
    expect(missing.failures.map(formatFailure).join("\n")).toContain("check 1 (issue and spec links): factory#9: can't read the issue. factory#9 isn't on the backlog branch");
    write(root, "chrysalis/more.md", "x\n");
    await commit(root, "More", "factory-maintainer", "factory#10");
    const two = await runChecks({ root, baseRef: "master", branch: "factory/9-thing", red: false, readIssue: async () => issue("factory"), prBody: null });
    expect(two.failures.some((f) => f.check === 1 && f.message.includes("more than one issue"))).toBe(true);
  });
});

describe("check 2: frozen spec", () => {
  test("passes while the spec matches its approved commit", async () => {
    const { root, slice } = await sliceRepo();
    expect(await checkFrozenSpec(await range(root), work(root, slice))).toEqual([]);
  });

  test("fails when the spec changed, or has no approved commit", async () => {
    const { root, slice } = await sliceRepo();
    write(root, SPEC_PATH, SPEC + "\n### AC-03. More\n");
    await commit(root, "Edit spec", "spec-writer", "todo#7");
    const failures = await checkFrozenSpec(await range(root), work(root, slice));
    expect(failures).toEqual([{ check: 2, file: SPEC_PATH, message: expect.stringContaining("changed after its approved commit") }]);
    expect((await checkFrozenSpec(await range(root), work(root, { ...slice, spec_sha: null })))[0]!.message).toContain("no spec_sha");
  });
});

describe("check 3: RED", () => {
  test("passes when the RED commit holds only acceptance tests and each fails on an assertion", async () => {
    const { root, slice } = await sliceRepo();
    expect(await checkRed(await range(root), work(root, slice))).toEqual([]);
  });

  test("fails a test that errors before an assertion, passes, or times out", async () => {
    for (const outcome of ["error", "passed", "timedOut"]) {
      const { root, slice } = await sliceRepo(["assertion", outcome]);
      const failures = await checkRed(await range(root), work(root, slice));
      expect(failures).toHaveLength(1);
      expect(failures[0]).toMatchObject({ check: 3, file: TESTS });
      expect(failures[0]!.message).toStartWith("[due-01 AC-02]");
    }
  });

  test("fails a RED commit that changes a file outside the acceptance tests", async () => {
    const { root, slice } = await sliceRepo();
    write(root, TESTS, testFile("assertion", "assertion") + "\n");
    write(root, "apps/todo/src/server/x.ts", "export {};\n");
    await commit(root, "RED again", "test", "todo#7");
    const failures = await checkRed(await range(root), work(root, slice));
    expect(failures).toEqual([{ check: 3, file: "apps/todo/src/server/x.ts", message: expect.stringContaining("changes only acceptance test files") }]);
  });

  test("an error message from a test stays out of the output", () => {
    expect(redProblem({ status: "failed", error: { message: "Error: token=sk_test_SECRET was rejected" } })).toBe("threw an error before an assertion failed");
    expect(redProblem({ status: "failed", error: { message: "\x1b[31mexpect(\x1b[39mreceived).toBe(1)" } })).toBeNull();
  });
});

describe("check 4: frozen acceptance tests", () => {
  test("passes while the tests match the RED commit", async () => {
    const { root, slice } = await sliceRepo();
    write(root, "apps/todo/src/server/due.ts", "export const due = 1;\n");
    await commit(root, "Implement", "backend", "todo#7");
    expect(await checkFrozenTests(await range(root), work(root, slice))).toEqual([]);
  });

  test("fails when a test changed after the RED commit, or no RED commit is recorded", async () => {
    const { root, slice } = await sliceRepo();
    write(root, TESTS, testFile("assertion", "passed"));
    await commit(root, "Weaken", "backend", "todo#7");
    expect(await checkFrozenTests(await range(root), work(root, slice))).toEqual([{ check: 4, file: TESTS, message: expect.stringContaining("changed after the RED commit") }]);
    expect((await checkFrozenTests(await range(root), work(root, { ...slice, red_sha: null })))[0]!.message).toContain("no red_sha");
  });
});

describe("check 5: one test per criterion", () => {
  test("passes with exactly one test per criterion", async () => {
    const { root, slice } = await sliceRepo();
    const r = await range(root);
    expect(await checkOneTestPerCriterion(r, r.head, work(root, slice))).toEqual([]);
  });

  test("fails a missing test, a duplicate, and a test for a criterion the spec lacks", async () => {
    const { root, slice } = await sliceRepo();
    write(root, TESTS, "test('[due-01 AC-01] A', () => {});\ntest('[due-01 AC-01] B', () => {});\ntest('[due-01 AC-09] C', () => {});\n");
    await commit(root, "Tests", "test", "todo#7");
    const r = await range(root);
    const messages = (await checkOneTestPerCriterion(r, r.head, work(root, slice))).map((f) => f.message);
    expect(messages).toEqual([expect.stringContaining("AC-01 has 2 tests"), expect.stringContaining("AC-02 has no test"), expect.stringContaining("AC-09] names a criterion")]);
  });

  test("a small change names tests with its issue reference, and a bug has exactly one test", async () => {
    const root = await factoryRepo();
    await branch(root, "todo/7-label");
    write(root, TESTS, "test('[todo#7 AC-01] Label', () => {});\n");
    await commit(root, "RED", "test", "todo#7");
    const r = await range(root);
    const small = issue("small-change", { body: "### AC-01. Label\n\n### AC-02. Color\n" });
    expect((await checkOneTestPerCriterion(r, r.head, work(root, small))).map((f) => f.message)).toEqual([expect.stringContaining("AC-02 has no test named [todo#7 AC-02]")]);
    expect(await checkOneTestPerCriterion(r, r.head, work(root, issue("bug")))).toEqual([]);
    expect(await checkOneTestPerCriterion(r, r.head, work(root, issue("bug", { ref: "todo#8" })))).toEqual([expect.objectContaining({ check: 5, message: expect.stringContaining("0 exist") })]);
  });
});

describe("check 6: trailers and write scopes", () => {
  test("passes when each commit has both trailers and stays in its agent's scope", async () => {
    const { root } = await sliceRepo();
    write(root, "apps/todo/src/server/due.ts", "export {};\n");
    await commit(root, "Implement", "backend", "todo#7");
    expect(checkTrailers(await range(root), loadFactory(root), "todo#7")).toEqual([]);
  });

  test("fails a missing trailer, an unknown agent, a file outside the scope, and any file from an empty scope", async () => {
    const root = await factoryRepo();
    await branch(root, "todo/7-x");
    write(root, "apps/todo/src/server/a.ts", "1\n");
    await commit(root, "No agent", null, "todo#7");
    write(root, "apps/todo/src/server/b.ts", "1\n");
    await commit(root, "Unknown", "robot", "todo#7");
    write(root, "apps/todo/src/ui/c.svelte", "1\n");
    const outside = (await commit(root, "Outside", "backend", "todo#7")).slice(0, 7);
    write(root, "apps/todo/src/server/d.ts", "1\n");
    await commit(root, "Gate writes", "security", "todo#7");
    const messages = checkTrailers(await range(root), loadFactory(root), "todo#7").map(formatFailure);
    expect(messages).toEqual([
      expect.stringContaining("has 0 Agent: trailers"),
      expect.stringContaining('names the agent "robot"'),
      `check 6 (trailers and write scopes): apps/todo/src/ui/c.svelte: commit ${outside} by backend changes this file, which is outside its write scope for app todo.`,
      expect.stringContaining("security's write scope is empty"),
    ]);
  });

  test("holds each commit to the app its issue names, and skips merge commits", async () => {
    const root = await factoryRepo();
    await branch(root, "todo/7-x");
    write(root, "apps/notes/src/server/a.ts", "1\n");
    await commit(root, "Wrong app", "backend", "todo#7");
    expect(checkTrailers(await range(root), loadFactory(root), "todo#7")).toHaveLength(1);

    await sh(["git", "switch", "--quiet", "master"], root);
    write(root, "chrysalis/x.md", "1\n");
    await commit(root, "Master moves", "factory-maintainer", "factory#2");
    await sh(["git", "switch", "--quiet", "-c", "todo/8-y", "HEAD~1"], root);
    write(root, "apps/todo/src/server/a.ts", "1\n");
    await commit(root, "Work", "backend", "todo#8");
    await sh(["git", "merge", "--quiet", "--no-edit", "master"], root);
    const r = await range(root);
    expect(r.commits.filter((c) => c.merge)).toHaveLength(1);
    expect(checkTrailers(r, loadFactory(root), "todo#8")).toEqual([]);
  });
});

describe("check 7: gate verdicts", () => {
  test("passes when each earlier gate's latest verdict is a pass that still holds", async () => {
    const { root, slice, redSha } = await sliceRepo();
    write(root, "apps/todo/src/server/due.ts", "export {};\n");
    const impl = await commit(root, "Implement", "backend", "todo#7");
    write(root, "apps/todo/README.md", "Docs\n");
    await commit(root, "Docs", "documentation", "todo#7");
    const passed = { ...slice, comments: [verdict("red-review", "pass", redSha), verdict("security", "pass", impl), verdict("test", "pass", impl)] };
    expect(await checkVerdicts(await range(root), work(root, passed), loadFactory(root))).toEqual([]);
  });

  test("fails a missing verdict, a block, and a pass that a later commit invalidated", async () => {
    const { root, slice, redSha } = await sliceRepo();
    const impl = await commit(root, "Implement", "backend", "todo#7");
    write(root, "apps/todo/src/server/due.ts", "export {};\n");
    await commit(root, "Fix", "backend", "todo#7");
    const comments = [verdict("red-review", "pass", redSha), verdict("security", "pass", impl), verdict("test", "pass", impl), verdict("test", "block", impl)];
    const messages = (await checkVerdicts(await range(root), work(root, { ...slice, comments }), loadFactory(root))).map((f) => `${f.file}: ${f.message}`);
    expect(messages).toEqual([expect.stringContaining("apps/todo/src/server/due.ts: this file changed after the security pass"), expect.stringContaining("latest test verdict is a block")]);
    const none = await checkVerdicts(await range(root), work(root, slice), loadFactory(root));
    expect(none.map((f) => f.message)).toEqual(["todo#7 has no red-review verdict.", "todo#7 has no security verdict.", "todo#7 has no test verdict."]);
  });

  test("fails a pass on a commit outside HEAD's history, even when the gate's inputs match", async () => {
    const { root, slice, redSha } = await sliceRepo();
    const impl = await commit(root, "Implement", "backend", "todo#7");
    await sh(["git", "switch", "--quiet", "-c", "todo/due-01-other", redSha], root);
    write(root, "apps/todo/README.md", "Elsewhere\n");
    const elsewhere = await commit(root, "Elsewhere", "documentation", "todo#7");
    await sh(["git", "switch", "--quiet", "todo/due-01"], root);
    const comments = [verdict("red-review", "pass", elsewhere), verdict("security", "pass", impl), verdict("test", "pass", impl)];
    const failures = await checkVerdicts(await range(root), work(root, { ...slice, comments }), loadFactory(root));
    expect(failures).toEqual([{ check: 7, file: "todo#7", message: expect.stringContaining("isn't in HEAD's history") }]);
  });

  test("names the issue by its reference, never by a GitHub tracker's URL", async () => {
    const { root, slice } = await sliceRepo();
    const url = "https://github.com/acme/app/issues/7";
    const failures = [
      ...(await checkVerdicts(await range(root), work(root, { ...slice, location: url }), loadFactory(root))),
      ...(await checkFrozenTests(await range(root), work(root, { ...slice, location: url, red_sha: null }))),
    ];
    expect(failures.length).toBe(4);
    expect(failures.map(formatFailure).join("\n")).not.toContain("github.com");
    expect(failures.every((f) => f.file === "todo#7")).toBe(true);
  });

  test("factory issues and docs issues need no earlier gate", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    await commit(root, "x", "factory-maintainer", "factory#7");
    expect(await checkVerdicts(await range(root), work(root, issue("factory")), loadFactory(root))).toEqual([]);
    expect(await checkVerdicts(await range(root), work(root, issue("docs")), loadFactory(root))).toEqual([]);
  });
});

describe("check 8: markers cite an issue", () => {
  test("passes a cited marker, one in backticks, and an uncited one the range didn't add", async () => {
    const root = await factoryRepo();
    write(root, "chrysalis/old.ts", `// ${MARK}: old\n`);
    await commit(root, "Old", "factory-maintainer", "factory#1");
    await branch(root, "factory/7-x");
    write(root, "chrysalis/new.ts", `// ${MARK}(factory#7): later\nconst s = "every \`${MARK}\` comment";\n`);
    await commit(root, "New", "factory-maintainer", "factory#7");
    expect(await checkTodos(await range(root))).toEqual([]);
  });

  test("passes the marker as a string value, a word in code, or part of a URL", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    write(root, "chrysalis/new.ts", `const state = "${MARK}";\nif (task.${MARK}) run();\nconst url = "https://example.com/${MARK}";\nrun --flag-${MARK};\n`);
    await commit(root, "New", "factory-maintainer", "factory#7");
    expect(await checkTodos(await range(root))).toEqual([]);
  });

  test("fails an uncited marker in each comment style, with or without a space before the opener, and one next to a cited marker", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    const lines = [`x(); // ${MARK}: a`, `# ${MARK} b`, `/* ${MARK} c */`, ` * later ${MARK} d`, `<!-- ${MARK} e -->`, `-- ${MARK} f`, `// ${MARK}(factory#7) and ${MARK} g`, `call();// ${MARK}: h`, `x;/* ${MARK} i */`, `<p>a</p><!-- ${MARK} j -->`];
    write(root, "chrysalis/new.txt", lines.join("\n") + "\n");
    await commit(root, "New", "factory-maintainer", "factory#7");
    expect((await checkTodos(await range(root))).map((f) => f.file)).toEqual(lines.map((_, i) => `chrysalis/new.txt:${i + 1}`));
  });

  test("fails an added marker without an issue, with its line number", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    write(root, "chrysalis/new.ts", `const a = 1;\n// ${MARK}: fix this\n`);
    await commit(root, "New", "factory-maintainer", "factory#7");
    expect(await checkTodos(await range(root))).toEqual([{ check: 8, file: "chrysalis/new.ts:2", message: expect.stringContaining("cites no issue") }]);
  });
});

describe("check 9: one area per pull request", () => {
  test("passes a change to one app, and a change to the factory", async () => {
    const root = await factoryRepo();
    await branch(root, "todo/7-x");
    write(root, "apps/todo/src/server/a.ts", "1\n");
    await commit(root, "App", "backend", "todo#7");
    expect(checkOneArea(await range(root))).toEqual([]);
  });

  test("fails a change to two apps, or to an app and the factory", async () => {
    const root = await factoryRepo();
    await branch(root, "todo/7-x");
    write(root, "apps/todo/src/server/a.ts", "1\n");
    write(root, "apps/notes/src/server/a.ts", "1\n");
    write(root, "chrysalis/x.md", "1\n");
    await commit(root, "Mixed", "backend", "todo#7");
    expect(checkOneArea(await range(root)).map((f) => f.file)).toEqual(["apps/todo/src/server/a.ts", "chrysalis/x.md"]);
  });
});

describe("check 10: generated tool files", () => {
  test("passes when the generated files match their sources", async () => {
    const root = await factoryRepo();
    expect(checkGenerated(root, loadFactory(root))).toEqual([]);
  });

  test("fails when a generated file is stale", async () => {
    const root = await factoryRepo();
    write(root, ".kiro/hooks/chrysalis-deny-commands.json", "{}\n");
    expect(checkGenerated(root, loadFactory(root))).toEqual([{ check: 10, file: ".kiro/hooks/chrysalis-deny-commands.json", message: expect.stringContaining("differs from what the generator writes") }]);
  });
});

describe("check 11: accepted ADRs", () => {
  test("passes a new ADR, a status change to superseded, and a rename fix with its trailer", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    write(root, `${ADR_DIR}/0002-second.md`, "---\nstatus: accepted\ndate: 2026-12-31\n---\n\n# 0002. Second\n");
    const first = readFileSync(join(root, ADR_DIR, "0001-first.md"), "utf8");
    write(root, `${ADR_DIR}/0001-first.md`, first.replace("status: accepted", "status: superseded by 0002"));
    await commit(root, "Supersede", "factory-maintainer", "factory#7");
    write(root, `${ADR_DIR}/0001-first.md`, first.replace("status: accepted", "status: superseded by 0002").replace("old/path", "new/path"));
    await commit(root, "Rename", "factory-maintainer", "factory#7", [`${RENAME_FIX_TRAILER}: 0001`]);
    expect(await checkAdrs(await range(root))).toEqual([]);
  });

  test("fails an edit without the trailer, a deletion, a step back to proposed, and a bad name or status", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    write(root, `${ADR_DIR}/0001-first.md`, "---\nstatus: proposed\ndate: 2026-10-01\n---\n\n# 0001. First\n\nAn edited decision.\n");
    write(root, `${ADR_DIR}/0003-bad.md`, "---\nstatus: superseded by 0009\n---\n");
    write(root, `${ADR_DIR}/notes.md`, "x\n");
    await commit(root, "Edit", "factory-maintainer", "factory#7");
    const messages = (await checkAdrs(await range(root))).map(formatFailure);
    expect(messages).toEqual([
      expect.stringContaining("0003-bad.md: status"),
      expect.stringContaining("notes.md: ADR files are named"),
      expect.stringContaining("0001-first.md: the ADR was accepted where this branch split from master, so it can't go back"),
      expect.stringContaining("changes the ADR after it was accepted, without the trailer"),
    ]);
    rmSync(join(root, ADR_DIR, "0001-first.md"));
    await commit(root, "Delete", "factory-maintainer", "factory#7");
    expect((await checkAdrs(await range(root))).some((f) => f.message.includes("never deleted"))).toBe(true);
  });

  test("the trailer covers only its own commit, so a later edit without it fails", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    const path = join(root, ADR_DIR, "0001-first.md");
    write(root, `${ADR_DIR}/0001-first.md`, readFileSync(path, "utf8").replace("old/path", "new/path"));
    await commit(root, "Rename", "factory-maintainer", "factory#7", [`${RENAME_FIX_TRAILER}: 0001`]);
    write(root, `${ADR_DIR}/0001-first.md`, readFileSync(path, "utf8") + "\nA new paragraph.\n");
    const edit = (await commit(root, "Edit", "factory-maintainer", "factory#7")).slice(0, 7);
    expect((await checkAdrs(await range(root))).map((f) => f.message)).toEqual([expect.stringContaining(`commit ${edit} changes the ADR`)]);
  });

  test("covers an ADR that master accepted after the branch split", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    write(root, "chrysalis/notes.md", "x\n");
    await commit(root, "Work", "factory-maintainer", "factory#7");
    await sh(["git", "switch", "--quiet", "master"], root);
    write(root, `${ADR_DIR}/0002-second.md`, "---\nstatus: accepted\ndate: 2026-12-31\n---\n\n# 0002. Second\n\nThe decision.\n");
    await commit(root, "Accept 0002", "factory-maintainer", "factory#2");
    await sh(["git", "switch", "--quiet", "factory/7-x"], root);
    expect(await checkAdrs(await range(root))).toEqual([]);
    write(root, `${ADR_DIR}/0002-second.md`, "---\nstatus: accepted\ndate: 2026-12-31\n---\n\n# 0002. Second\n\nAnother decision.\n");
    await commit(root, "Stale copy", "factory-maintainer", "factory#7");
    expect((await checkAdrs(await range(root))).map(formatFailure)).toEqual([expect.stringContaining("0002-second.md: HEAD's copy differs from the one master accepted")]);
  });

  test("the trailer covers only the ADR it names", async () => {
    const root = await factoryRepo();
    await branch(root, "factory/7-x");
    write(root, `${ADR_DIR}/0001-first.md`, readFileSync(join(root, ADR_DIR, "0001-first.md"), "utf8").replace("old/path", "new/path"));
    await commit(root, "Rename", "factory-maintainer", "factory#7", [`${RENAME_FIX_TRAILER}: 0002`]);
    expect(await checkAdrs(await range(root))).toHaveLength(1);
  });
});

describe("check 12: no apps in the template", () => {
  test("passes apps in a copy, and a template without apps", async () => {
    const root = await factoryRepo();
    await sh(["git", "remote", "add", "origin", "git@github.com:acme/factory.git"], root);
    expect(await checkNoAppsInTemplate(await range(root))).toEqual([]);
    const template = await factoryRepo();
    await sh(["git", "rm", "--quiet", "-r", "apps"], template);
    await commit(template, "Remove apps", "factory-maintainer", "factory#1");
    await sh(["git", "remote", "add", "origin", "https://github.com/jabarihunt/chrysalis.git"], template);
    expect(await checkNoAppsInTemplate(await range(template))).toEqual([]);
  });

  test("fails when the template has apps/", async () => {
    const root = await factoryRepo();
    await sh(["git", "remote", "add", "origin", "https://github.com/JabariHunt/chrysalis.git"], root);
    expect(await checkNoAppsInTemplate(await range(root))).toEqual([{ check: 12, file: "apps/", message: expect.stringContaining("public template") }]);
  });
});

describe("the whole run", () => {
  test("reads a factory issue from the backlog branch and passes a clean factory change", async () => {
    const root = await factoryRepo();
    const created = await tracker(root, ["create", "--app", "factory", "--agent", "factory-maintainer", "--kind", "factory", "--title", "Change", "--body-file", "-"], { input: "## Factory\n\nThe change.\n" });
    expect(created.error).toBeNull();
    expect((await readIssue(root, "factory#1")).kind).toBe("factory");
    await branch(root, "factory/1-change");
    write(root, "chrysalis/notes.md", "A note.\n");
    await commit(root, "Note", "factory-maintainer", "factory#1");
    const outcome = await runChecks({ root, baseRef: "master", branch: "factory/1-change", red: false, prBody: "Issue: factory#1\n" });
    expect(outcome.failures.map(formatFailure)).toEqual([]);
  });

  test("the CLI prints one line per failure, keeps origin's URL out, and exits with code 1", async () => {
    const root = await factoryRepo();
    await sh(["git", "remote", "add", "origin", "https://x-access-token:SECRET@github.com/acme/app.git"], root);
    await branch(root, "factory/1-change");
    write(root, "chrysalis/notes.md", `// ${MARK}: later\n`);
    await commit(root, "Note", "factory-maintainer", "factory#1");
    const proc = Bun.spawn([process.execPath, resolve(import.meta.dir, "..", "check.ts"), "--root", root, "--base", "master"], { cwd: root, stdout: "pipe", stderr: "pipe", env: { ...process.env, CI: "", GITHUB_HEAD_REF: "", GITHUB_EVENT_PATH: "" } });
    const [stdout, stderr, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
    expect(code).toBe(1);
    const lines = stderr.trim().split("\n");
    expect(lines[0]).toStartWith("check 1 (issue and spec links): factory#1: can't read the issue.");
    expect(lines[1]).toBe(`check 8 (issue citations in markers): chrysalis/notes.md:1: this line adds a ${MARK} that cites no issue. Write it as ${MARK}(<app>#<n>).`);
    expect(lines[2]).toBe("2 check failures.");
    expect(stdout + stderr).not.toContain("SECRET");
  });

  test("--red runs only the RED checks on the commit at HEAD", async () => {
    const { root, slice } = await sliceRepo(["assertion", "error"]);
    const outcome = await runChecks({ root, baseRef: "master", branch: "todo/due-01", red: true, readIssue: async () => slice });
    expect(ids(outcome.failures)).toEqual([3]);
  });
});
