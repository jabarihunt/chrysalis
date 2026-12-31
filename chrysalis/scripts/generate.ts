// The tool generator. Run it as `bun chrysalis/scripts/generate.ts` after changing an agent file,
// chrysalis/models.yaml, or a stack profile, and commit what it writes. `--check` writes nothing and
// fails when a generated file is missing or stale, or a file it wrote is no longer generated.
// `--root <dir>` generates in another copy of the factory, such as an eval's scratch folder.
// Factory ADRs 0021, 0032, 0033, and 0034 describe the files it writes and the ones it owns.
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import { FactoryError, loadFactory } from "./lib/factory";
import { AGENT_DIRS, CLAUDE_SETTINGS, MANIFEST, manifestText, mergeClaudeSettings, planFiles } from "./lib/generate";
import type { Manifest, Plan } from "./lib/generate";

const USAGE = `Usage: bun chrysalis/scripts/generate.ts [--check] [--root <dir>]

Writes each tool's agent files and the Kiro hook, and merges the deny rules and hooks into
.claude/settings.json, from chrysalis/agents/, chrysalis/models.yaml, and chrysalis/stacks/. A tool
gets agent files only when chrysalis/models.yaml confirms a model for all four of its classes. It
deletes only files that ${MANIFEST} says it wrote.

  --check       Write nothing. Exit with code 1 when any generated file differs from what's on disk.
  --root <dir>  The repository root to read and write. Defaults to this script's repository.`;

export class UnsafePathError extends Error {}

/**
 * Throws unless every folder from root down to path's parent is a real folder or missing, and the
 * path itself isn't a symlink, so a write or delete can't follow a link out of the repository.
 */
function assertInside(root: string, path: string): void {
  const realRoot = realpathSync(root);
  const parts = relative(root, path).split(sep);
  if (parts[0] === ".." || parts.includes("..")) throw new UnsafePathError(`${path} is outside ${root}.`);
  let current = root;
  for (const part of parts) {
    current = join(current, part);
    let stat;
    try {
      stat = lstatSync(current);
    } catch {
      return;
    }
    if (stat.isSymbolicLink()) {
      throw new UnsafePathError(`${relative(root, current)} is a symlink. The generator writes and deletes only real files inside the repository, so replace the link with a folder or remove it.`);
    }
  }
  const real = realpathSync(existsSync(path) ? path : dirname(path));
  if (real !== realRoot && !real.startsWith(realRoot + sep)) throw new UnsafePathError(`${path} resolves outside ${root}.`);
}

function readManifest(root: string): Manifest {
  const full = join(root, MANIFEST);
  if (!existsSync(full)) return { files: [], claudeDeny: [] };
  const data = JSON.parse(readFileSync(full, "utf8"));
  const strings = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []);
  return { files: strings(data.files), claudeDeny: strings(data.claudeDeny) };
}

function readText(root: string, path: string): string | null {
  const full = join(root, path);
  return existsSync(full) ? readFileSync(full, "utf8") : null;
}

/** Every file the generator writes: its own files, the merged Claude Code settings, and the manifest. */
function desired(root: string, plan: Plan): Map<string, string> {
  const out = new Map(plan.files);
  const previous = readManifest(root);
  out.set(CLAUDE_SETTINGS, mergeClaudeSettings(readText(root, CLAUDE_SETTINGS), plan.claude, previous.claudeDeny));
  out.set(MANIFEST, manifestText(plan));
  return out;
}

/** Files the last run wrote that this plan no longer includes. Only these are deleted. */
function staleFiles(root: string, plan: Plan): string[] {
  return readManifest(root).files.filter((path) => !plan.files.has(path) && existsSync(join(root, path))).sort();
}

/** Files in the agent folders that the generator didn't write. It leaves them alone and reports them. */
function unownedFiles(root: string, plan: Plan): string[] {
  const owned = new Set([...plan.files.keys(), ...readManifest(root).files]);
  const out: string[] = [];
  for (const dir of Object.values(AGENT_DIRS)) {
    const full = join(root, dir);
    if (!existsSync(full)) continue;
    assertInside(root, full);
    for (const name of readdirSync(full).sort()) {
      const path = `${dir}/${name}`;
      if (!owned.has(path)) out.push(path);
    }
  }
  return out;
}

/** One message per generated file that's missing, differs, or should be deleted. */
export function checkPlan(root: string, plan: Plan): string[] {
  const problems: string[] = [];
  for (const [path, content] of desired(root, plan)) {
    const text = readText(root, path);
    if (text === null) problems.push(`${path} is missing.`);
    else if (text !== content) problems.push(`${path} differs from what the generator writes.`);
  }
  for (const path of staleFiles(root, plan)) problems.push(`${path} isn't generated from any agent file and tool with confirmed models.`);
  return problems;
}

/**
 * Writes every planned file, merges the settings, and deletes the files the last run wrote that the
 * plan no longer includes. It never follows a symlink, and never deletes a file it didn't write.
 */
export function writePlan(root: string, plan: Plan): { written: string[]; deleted: string[]; unowned: string[] } {
  const files = desired(root, plan);
  const deleted = staleFiles(root, plan);
  // Check every path before changing anything, so an unsafe path stops the run with nothing half done.
  for (const path of [...files.keys(), ...deleted]) assertInside(root, join(root, path));
  const written: string[] = [];
  for (const [path, content] of files) {
    const full = join(root, path);
    if (readText(root, path) === content) continue;
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
    written.push(path);
  }
  for (const path of deleted) {
    const full = join(root, path);
    if (lstatSync(full).isFile()) unlinkSync(full);
  }
  // Remove agent folders, and their tool folders, that are left empty.
  for (const dir of Object.values(AGENT_DIRS)) {
    for (const folder of [dir, dirname(dir)]) {
      const full = join(root, folder);
      if (existsSync(full) && !lstatSync(full).isSymbolicLink() && readdirSync(full).length === 0) rmdirSync(full);
    }
  }
  return { written, deleted, unowned: unownedFiles(root, plan) };
}

function main(argv: string[]): number {
  let values;
  try {
    values = parseArgs({ args: argv, options: { check: { type: "boolean" }, root: { type: "string" }, help: { type: "boolean" } }, strict: true }).values;
  } catch (error) {
    console.error(`${(error as Error).message}\n\n${USAGE}`);
    return 2;
  }
  if (values.help) {
    console.log(USAGE);
    return 0;
  }
  const root = resolve(values.root ?? resolve(import.meta.dir, "..", ".."));
  let plan: Plan;
  try {
    plan = planFiles(loadFactory(root));
  } catch (error) {
    if (!(error instanceof FactoryError)) throw error;
    console.error(`The generator found problems in the factory's sources:\n${error.problems.map((p) => `- ${p}`).join("\n")}`);
    return 1;
  }
  try {
    if (values.check) {
      const problems = checkPlan(root, plan);
      if (problems.length) {
        console.error(`The generated tool files are out of date. Run bun chrysalis/scripts/generate.ts and commit what it writes.\n${problems.map((p) => `- ${p}`).join("\n")}`);
        return 1;
      }
      const unowned = unownedFiles(root, plan);
      console.log(`The generated tool files are current.\n${plan.notes.map((n) => `- ${n}`).join("\n")}`);
      if (unowned.length) console.log(`Left alone, because the generator didn't write them: ${unowned.join(", ")}.`);
      return 0;
    }
    const { written, deleted, unowned } = writePlan(root, plan);
    const lines = [...plan.notes.map((n) => `- ${n}`)];
    lines.push(written.length ? `Wrote ${written.length} files: ${written.join(", ")}.` : "Every generated file was already current.");
    if (deleted.length) lines.push(`Deleted ${deleted.length} files that are no longer generated: ${deleted.join(", ")}.`);
    if (unowned.length) lines.push(`Left alone, because the generator didn't write them: ${unowned.join(", ")}.`);
    console.log(lines.join("\n"));
    return 0;
  } catch (error) {
    if (!(error instanceof UnsafePathError) && !(error instanceof SyntaxError) && !(error as Error).message?.includes(CLAUDE_SETTINGS)) throw error;
    console.error(`The generator stopped without changing anything: ${(error as Error).message}`);
    return 1;
  }
}

if (import.meta.main) process.exit(main(Bun.argv.slice(2)));
