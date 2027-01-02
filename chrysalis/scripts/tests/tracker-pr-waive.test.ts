// End-to-end tests for pr-waive, which posts the human's recorded waiver of the code review gate on a
// factory pull request and sets the required status to success. Every test runs against the fake gh
// in fake-gh.ts, so no test calls GitHub. See factory ADRs 0028 and 0038.
import { afterEach, describe, expect, test } from "bun:test";
import { emptyState } from "./fake-gh";
import { cleanup, fakeGh, makeRepo, sh, tracker, writeApp } from "./helpers";

afterEach(cleanup);

const HEAD = "8d41e07a1b2c3d4e5f60718293a4b5c6d7e8f901";
const PR = "https://github.com/acme/factory/pull/7";
const FM = ["--app", "factory", "--agent", "factory-maintainer"];
const WAIVER = `Waiver: code-review ${HEAD}\n\nThe human: "Skip the code review for this one. It only fixes a typo."`;

/** A factory issue at code-review with open pull request #7 in acme/factory. */
async function setup() {
  const repo = await makeRepo();
  await sh(["git", "remote", "add", "origin", "git@github.com:acme/factory.git"], repo);
  const gh = fakeGh({ state: { ...emptyState(), prs: [{ number: 7, state: "OPEN", headRefOid: HEAD, comments: [] }] } });
  const cli = (args: string[], input?: string) => tracker(repo, args, { input, env: gh.env });
  await cli(["create", ...FM, "--kind", "factory", "--title", "Fix a typo", "--body-file", "-"], "## Factory\n\nFix a typo.");
  for (const status of ["implementing", "ready-for-pr"]) await cli(["set", "factory#1", ...FM, "--status", status]);
  await cli(["link", "factory#1", ...FM, "--field", "pr", "--value", PR]);
  return { repo, gh, cli };
}

async function decide(cli: Awaited<ReturnType<typeof setup>>["cli"], body = WAIVER): Promise<string> {
  const issue = (await cli(["comment", "factory#1", ...FM, "--type", "decision", "--body-file", "-"], body)).json;
  return issue.comments[issue.comments.length - 1].at;
}

describe("pr-waive", () => {
  test("quotes the recorded waiver on the pull request and sets a success status on the head", async () => {
    const { gh, cli } = await setup();
    const at = await decide(cli);
    const result = await cli(["pr-waive", "factory#1", ...FM, "--decision", at]);
    expect(result.error).toBeNull();
    expect(result.json).toEqual({ ref: "factory#1", waived: true, pr: PR, commit: HEAD, state: "success", comment_url: `${PR}#issuecomment-1001` });
    const state = gh.state();
    const comment = state.prs[0]!.comments[0]!.body;
    expect(comment).toMatch(/^decision from factory-maintainer at \d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ\n\n/);
    expect(comment).toContain(`The human waived the code review gate for this pull request at ${HEAD}. The decision on factory#1 at ${at}:`);
    expect(comment).toContain(`> Waiver: code-review ${HEAD}\n>\n> The human: "Skip the code review for this one. It only fixes a typo."`);
    expect(state.statuses).toEqual([{ sha: HEAD, state: "success", context: "chrysalis/code-review", description: "Code review waived by the human. See the waiver comment.", target_url: `${PR}#issuecomment-1001` }]);
  });

  test("refuses without a decision at that time, and posts nothing", async () => {
    const { gh, cli } = await setup();
    expect((await cli(["pr-waive", "factory#1", ...FM, "--decision", "2026-01-01T00:00:00Z"])).error).toContain("has no decision comment at 2026-01-01T00:00:00Z");
    expect(gh.state().prs[0]!.comments).toEqual([]);
    expect(gh.state().statuses).toEqual([]);
  });

  test("refuses a decision that denies the waiver, or only mentions one, and posts nothing", async () => {
    const bodies = [
      "The human did not waive the code review gate.",
      "The human approved the plan.",
      `The human: "Waive it."\nWaiver: code-review ${HEAD}`,
      `waiver: code-review ${HEAD}\n\nThe human: "Yes."`,
      `Waiver: code-review ${HEAD} not granted\n\nThe human: "No."`,
      `Waiver: security ${HEAD}\n\nThe human: "Yes."`,
    ];
    for (const body of bodies) {
      const { gh, cli } = await setup();
      const at = await decide(cli, body);
      expect((await cli(["pr-waive", "factory#1", ...FM, "--decision", at])).error).toContain(`The decision at ${at} isn't a waiver.`);
      expect(gh.state().prs[0]!.comments).toEqual([]);
      expect(gh.state().statuses).toEqual([]);
    }
  });

  test("refuses a short SHA, a waiver with no words from the human, and a waiver for another commit", async () => {
    const short = await setup();
    const shortAt = await decide(short.cli, `Waiver: code-review ${HEAD.slice(0, 7)}\n\nThe human: "Yes."`);
    expect((await short.cli(["pr-waive", "factory#1", ...FM, "--decision", shortAt])).error).toContain("isn't a waiver");

    const bare = await setup();
    const bareAt = await decide(bare.cli, `Waiver: code-review ${HEAD}`);
    expect((await bare.cli(["pr-waive", "factory#1", ...FM, "--decision", bareAt])).error).toContain("has no words from the human below its first line");

    const moved = await setup();
    const old = "1".repeat(40);
    const movedAt = await decide(moved.cli, `Waiver: code-review ${old}\n\nThe human: "Skip it."`);
    expect((await moved.cli(["pr-waive", "factory#1", ...FM, "--decision", movedAt])).error).toBe(
      `The waiver covers 1111111, but the head of ${PR} is 8d41e07. A waiver covers one head commit, so ask the human again, or run the code review.`,
    );
    for (const { gh } of [short, bare, moved]) {
      expect(gh.state().prs[0]!.comments).toEqual([]);
      expect(gh.state().statuses).toEqual([]);
    }
  });

  test("refuses app issues, other agents, and an issue past the code review", async () => {
    const { repo, gh, cli } = await setup();
    const at = await decide(cli);
    expect((await cli(["pr-waive", "factory#1", "--app", "factory", "--agent", "tpm", "--decision", at])).error).toContain("Only factory-maintainer may waive the code review gate");
    await cli(["set", "factory#1", ...FM, "--status", "ready-to-merge"]);
    expect((await cli(["pr-waive", "factory#1", ...FM, "--decision", at])).error).toContain("is ready-to-merge. A waiver applies while");

    writeApp(repo, "todo", "tracker:\n  type: local\n");
    const TPM = ["--app", "todo", "--agent", "tpm"];
    await cli(["create", ...TPM, "--kind", "docs", "--title", "Docs", "--body-file", "-"], "b");
    await cli(["link", "todo#1", ...TPM, "--field", "pr", "--value", "https://github.com/acme/factory/pull/7"]);
    const issue = (await cli(["comment", "todo#1", ...TPM, "--type", "decision", "--body-file", "-"], WAIVER)).json;
    const result = await cli(["pr-waive", "todo#1", ...TPM, "--decision", issue.comments[0].at]);
    expect(result.error).toContain("Only factory pull requests take a code review waiver");
    expect(gh.state().statuses).toEqual([]);
  });

  test("refuses a closed pull request", async () => {
    const { gh, cli } = await setup();
    const at = await decide(cli);
    gh.setState({ ...gh.state(), prs: [{ number: 7, state: "MERGED", headRefOid: HEAD, comments: [] }] });
    expect((await cli(["pr-waive", "factory#1", ...FM, "--decision", at])).error).toBe(`${PR} is merged, so it takes no waiver.`);
  });
});
