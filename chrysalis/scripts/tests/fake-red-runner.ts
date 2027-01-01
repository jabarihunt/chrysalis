// A stand-in for Playwright's JSON reporter in the check.ts tests. It reads each test file it's given,
// finds each test('<title>', ...) call, and reports the outcome that the comment on the same line
// names: "// outcome: assertion", "error", "passed", or "timedOut". It prints the report on stdout.
import { readFileSync } from "node:fs";

const outcomes: Record<string, { status: string; message?: string }> = {
  assertion: { status: "failed", message: "Error: expect(received).toBe(expected)\n\nExpected: 3\nReceived: 0" },
  error: { status: "failed", message: "TypeError: Cannot read properties of undefined (reading 'click')" },
  passed: { status: "passed" },
  timedOut: { status: "timedOut", message: "Test timeout of 30000ms exceeded." },
};

const specs = [];
for (const file of Bun.argv.slice(2)) {
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/test\('([^']+)'.*\/\/ outcome: (\w+)/);
    if (!match) continue;
    const outcome = outcomes[match[2]!]!;
    specs.push({ title: match[1], tests: [{ results: [{ status: outcome.status, ...(outcome.message ? { error: { message: outcome.message } } : {}) }] }] });
  }
}
console.log(JSON.stringify({ suites: [{ specs }], errors: [] }));
