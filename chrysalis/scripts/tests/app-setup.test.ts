// End-to-end tests for app-setup.ts. Each test builds a factory repository and a small source
// repository in a temp folder, points a test stack profile at that source, and runs the script as the
// TPM does. No test reaches the real JabStack repository. See factory ADRs 0030 and 0037.
import { afterEach, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { checkTodos, checkTrailers, formatFailure, readRange, runChecks, setupCommit } from "../lib/check";
import { loadFactory } from "../lib/factory";
import { cleanup, sh, tempDir } from "./helpers";

const REPO = resolve(import.meta.dir, "..", "..", "..");
const SCRIPT = resolve(import.meta.dir, "..", "app-setup.ts");
const MARK = "TO" + "DO";

afterEach(cleanup);

function write(root: string, path: string, text: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

async function gitRepo(dir: string): Promise<void> {
  mkdirSync(dir, { recursive: true });
  await sh(["git", "init", "--quiet", "-b", "main"], dir);
  await sh(["git", "config", "user.name", "Test"], dir);
  await sh(["git", "config", "user.email", "test@example.com"], dir);
}

async function commitAll(dir: string, message: string): Promise<string> {
  await sh(["git", "add", "-A"], dir);
  await sh(["git", "commit", "--quiet", "-m", message], dir);
  return (await sh(["git", "rev-parse", "HEAD"], dir)).trim();
}

/** A source repository with two commits. The first is the one the profile pins. */
async function sourceRepo(base: string): Promise<{ dir: string; pinned: string; later: string }> {
  const dir = join(base, "source");
  await gitRepo(dir);
  write(dir, "package.json", JSON.stringify({ name: "src", scripts: { dev: "vite dev", "mcp:setup": "bun x" } }, null, 2) + "\n");
  write(dir, "AGENTS.md", "Source agent rules\n");
  write(dir, ".github/workflows/ci.yml", "on: push\n");
  write(dir, "src/app.ts", `// ${MARK}: from the source\nexport const app = 1;\n`);
  write(dir, "tests/acceptance/home.spec.ts", "test('AC-01: home loads', () => {});\n");
  const pinned = await commitAll(dir, "Pinned");
  write(dir, "src/later.ts", "export const later = 1;\n");
  const later = await commitAll(dir, "Later");
  return { dir, pinned, later };
}

function profile(source: string, commit: string, requirements = 'bun: ">=1.0.0"'): string {
  return `version: 1
name: teststack
requirements:
  ${requirements}
source:
  repository: ${JSON.stringify(source)}
  commit: ${commit}
  setup:
    - echo ran > setup-ran.txt
  copy:
    remove:
      - AGENTS.md
      - .github/
    remove_package_scripts:
      - mcp:setup
    replace_text:
      - files: tests/acceptance/**/*.spec.ts
        replacements:
          - old: "test('AC-01:"
            new: "test('[setup AC-01]"
write_scopes:
  backend:
    - "apps/<app>/src/**"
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
`;
}

/** A factory repository on master, with a test stack pointing at the source repository. */
async function factoryRepo(opts: { requirements?: string; commit?: "pinned" | "missing" } = {}) {
  const base = tempDir();
  const source = await sourceRepo(base);
  const root = join(base, "factory");
  await gitRepo(root);
  await sh(["git", "branch", "-m", "master"], root).catch(() => {});
  for (const part of ["agents", "skills", "stacks"]) cpSync(join(REPO, "chrysalis", part), join(root, "chrysalis", part), { recursive: true });
  cpSync(join(REPO, "chrysalis", "models.yaml"), join(root, "chrysalis", "models.yaml"));
  cpSync(join(REPO, ".gitignore"), join(root, ".gitignore"));
  const commit = opts.commit === "missing" ? "ab".repeat(20) : source.pinned;
  write(root, "chrysalis/stacks/teststack/profile.yaml", profile(source.dir, commit, opts.requirements));
  await commitAll(root, "Start\n\nAgent: factory-maintainer\nIssue: factory#1");
  await sh(["git", "switch", "--quiet", "-c", "master"], root).catch(() => {});
  return { root, source };
}

async function setup(root: string, args: string[] = []) {
  const proc = Bun.spawn([process.execPath, SCRIPT, "--app", "todo", "--description", "Tracks tasks.", "--stack", "teststack", ...args], { cwd: root, stdout: "pipe", stderr: "pipe" });
  const [stdout, stderr, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
  const error = stderr.trim() ? (JSON.parse(stderr.trim()) as { error: string }).error : null;
  return { code, json: stdout.trim() ? JSON.parse(stdout) : null, error };
}

describe("refusals", () => {
  test("refuses when origin is the public template, in any of git's URL forms, and changes nothing", async () => {
    for (const url of ["https://github.com/jabarihunt/chrysalis.git", "git@github.com:JabariHunt/Chrysalis.git"]) {
      const { root } = await factoryRepo();
      await sh(["git", "remote", "add", "origin", url], root);
      const result = await setup(root);
      expect(result.code).toBe(1);
      expect(result.error).toContain("origin is the public template, jabarihunt/chrysalis");
      expect(existsSync(join(root, "apps"))).toBe(false);
      expect(existsSync(join(root, "backlog"))).toBe(false);
      expect((await sh(["git", "branch", "--list"], root)).trim()).toBe("* master");
    }
  });

  test("refuses the reserved name factory, and names that aren't lowercase words", async () => {
    const { root } = await factoryRepo();
    const reserved = Bun.spawnSync([process.execPath, SCRIPT, "--app", "factory", "--description", "x", "--stack", "teststack"], { cwd: root });
    expect(reserved.exitCode).toBe(1);
    expect(reserved.stderr.toString()).toContain('The app name \\"factory\\" is reserved');
    const bad = Bun.spawnSync([process.execPath, SCRIPT, "--app", "To Do", "--description", "x", "--stack", "teststack"], { cwd: root });
    expect(bad.stderr.toString()).toContain("lowercase letters, numbers, and hyphens");
    expect(existsSync(join(root, "apps"))).toBe(false);
  });

  test("refuses a tool older than the stack profile requires", async () => {
    const { root } = await factoryRepo({ requirements: 'bun: ">=99.0.0"' });
    const result = await setup(root);
    expect(result.code).toBe(1);
    expect(result.error).toBe(`bun 99.0.0 or later is required by chrysalis/stacks/teststack/profile.yaml. Found ${Bun.version}.`);
    expect(existsSync(join(root, "apps"))).toBe(false);
  });

  test("refuses a missing tool, an unreadable requirement, and uncommitted changes", async () => {
    const missing = await factoryRepo({ requirements: 'no-such-tool-xyz: ">=1.0.0"' });
    expect((await setup(missing.root)).error).toContain("no-such-tool-xyz 1.0.0 or later is required by chrysalis/stacks/teststack/profile.yaml, and no-such-tool-xyz wasn't found.");
    const loose = await factoryRepo({ requirements: 'bun: "1.x"' });
    expect((await setup(loose.root)).error).toContain('requirements.bun must look like ">=1.2.3"');
    const dirty = await factoryRepo();
    write(dirty.root, "notes.txt", "x\n");
    expect((await setup(dirty.root)).error).toContain("uncommitted changes");
  });

  test("refuses a pin the source doesn't have", async () => {
    const { root } = await factoryRepo({ commit: "missing" });
    const result = await setup(root);
    expect(result.error).toBe(`The source repository has no commit ${"ab".repeat(20)}, the commit the stack profile pins.`);
    expect(existsSync(join(root, "apps"))).toBe(false);
  });
});

describe("a successful setup", () => {
  test("builds the app from the pinned commit, not the source's latest, and makes the profile's changes", async () => {
    const { root, source } = await factoryRepo();
    const result = await setup(root);
    expect(result.error).toBeNull();
    expect(result.json).toEqual({ app: "todo", branch: "todo/setup", issue: "todo#1", commit: expect.any(String), stack: "teststack", stack_commit: source.pinned });

    const app = join(root, "apps", "todo");
    expect(existsSync(join(app, "src", "app.ts"))).toBe(true);
    expect(existsSync(join(app, "src", "later.ts"))).toBe(false);
    expect(existsSync(join(app, "AGENTS.md"))).toBe(false);
    expect(existsSync(join(app, ".github"))).toBe(false);
    expect(existsSync(join(app, ".git"))).toBe(false);
    expect(readFileSync(join(app, "setup-ran.txt"), "utf8")).toBe("ran\n");
    expect(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).scripts).toEqual({ dev: "vite dev" });
    expect(readFileSync(join(app, "tests/acceptance/home.spec.ts"), "utf8")).toBe("test('[setup AC-01] home loads', () => {});\n");
    const yaml = Bun.YAML.parse(readFileSync(join(app, "app.yaml"), "utf8"));
    expect(yaml).toEqual({ name: "todo", description: "Tracks tasks.", stack: "teststack", stack_commit: source.pinned, tracker: { type: "local" }, spec_approval: "criteria" });
  });

  test("creates the setup issue first, links the branch, and commits with its trailers", async () => {
    const { root } = await factoryRepo();
    const result = await setup(root);
    expect((await sh(["git", "branch", "--show-current"], root)).trim()).toBe("todo/setup");
    const trailers = await sh(["git", "log", "-1", "--format=%(trailers:key=Agent,valueonly,separator=)|%(trailers:key=Issue,valueonly,separator=)"], root);
    expect(trailers.trim()).toBe("tpm|todo#1");
    expect((await sh(["git", "show", "--name-only", "--format=", "HEAD"], root)).split("\n").filter(Boolean).every((f) => f.startsWith("apps/todo/"))).toBe(true);
    const issue = readFileSync(join(root, "backlog", "todo", "0001-set-up-todo.md"), "utf8");
    expect(issue).toContain("kind: setup");
    expect(issue).toContain("status: approved");
    expect(issue).toContain("branch: todo/setup");
    expect(issue).toContain("## Setup\n\nApp: todo\nStack: teststack\nTracker: local");
    expect(result.json.commit).toBe((await sh(["git", "rev-parse", "HEAD"], root)).trim());
  });

  test("check.ts accepts the setup commit in checks 6 and 8, and no other tpm commit", async () => {
    const { root } = await factoryRepo();
    await setup(root);
    const outcome = await runChecks({ root, baseRef: "master", branch: "todo/setup", red: false, prBody: null });
    const lines = outcome.failures.map(formatFailure);
    expect(lines.filter((l) => /^check (1|6|8|9|12) /.test(l))).toEqual([]);
    expect(outcome.notes.join("\n")).toContain("as the app setup commit");

    write(root, "apps/todo/src/extra.ts", `// ${MARK}: not cited\n`);
    await commitAll(root, "Later\n\nAgent: tpm\nIssue: todo#1");
    const range = await readRange(root, "master", "todo/setup");
    const factory = loadFactory(root);
    const issue = { ref: "todo#1", app: "todo", kind: "setup" } as Parameters<typeof setupCommit>[2];
    const sha = await setupCommit(range, factory, issue);
    expect(sha).toBe(range.commits[0]!.sha);
    expect(checkTrailers(range, factory, "todo#1", sha).map((f) => f.file)).toEqual(["apps/todo/src/extra.ts"]);
    expect((await checkTodos(range, sha)).map((f) => f.file)).toEqual(["apps/todo/src/extra.ts:1"]);
  });

  test("check.ts refuses the exemption when app.yaml's stack_commit isn't the pin, or the issue isn't a setup issue", async () => {
    const { root } = await factoryRepo();
    await setup(root);
    const range = await readRange(root, "master", "todo/setup");
    const factory = loadFactory(root);
    const setupIssue = { ref: "todo#1", app: "todo", kind: "setup" } as Parameters<typeof setupCommit>[2];
    expect(await setupCommit(range, factory, { ...setupIssue!, kind: "slice" })).toBeNull();
    expect(await setupCommit({ ...range, branch: "todo/other" }, factory, setupIssue)).toBeNull();
    const moved = factory.stacks.map((s) => (s.name === "teststack" ? { ...s, source_commit: "f".repeat(40) } : s));
    expect(await setupCommit(range, { ...factory, stacks: moved }, setupIssue)).toBeNull();
  });

  test("a rerun with --issue reuses the setup issue after a failed commit", async () => {
    const { root } = await factoryRepo();
    const first = await setup(root);
    await sh(["git", "switch", "--quiet", "master"], root);
    await sh(["git", "branch", "-D", "todo/setup"], root);
    expect(existsSync(join(root, "apps"))).toBe(false);
    const again = await setup(root, ["--issue", first.json.issue]);
    expect(again.error).toBeNull();
    expect(again.json.issue).toBe("todo#1");
    expect(existsSync(join(root, "backlog", "todo", "0002-set-up-todo.md"))).toBe(false);
  });
});
