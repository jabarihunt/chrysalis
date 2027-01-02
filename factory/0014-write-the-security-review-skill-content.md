---
kind: factory
title: Write the security-review skill content
status: blocked
parent: none
spec: none
spec_sha: none
red_sha: none
branch: factory/14-security-review-skill
pr: https://github.com/jabarihunt/chrysalis/pull/26
blocked_by: code-review
blocks: {code-review: 2}
prior_status: none
---

## Factory

Write the security-review skill's content, replacing the phase 3 stub. Q-05 holds the open question about what it checks.

Owner: Human and an agent
When: Security session

## Comments

### report from factory-maintainer at 2027-01-02T09:09:25Z

Fixes for the first code review verdict: https://github.com/jabarihunt/chrysalis/pull/26#issuecomment-8303151314

Corrective commit: 751d544bc85908df3adc3048fd1d8cb6536a21c4

Spec axis:
1. V3 not mapped. The checklist has a new section, "Browser and request protections (V3)", with the session cookie flags (item 11) and CSRF (item 12). Item 9 keeps only the server-side session end, under V7. The JabStack item references are renumbered to match.
2. V16 past scope. I removed the rule on stack traces, queries, and internal paths in user-facing errors. Item 18 already keeps secrets out of logs, error messages, responses, and client bundles. The heading now reads "V13, V14, and secrets in logs from V16".
3. Missing scanner key was nonblocking. I deleted that exception. A missing scanner command or pin is now a high finding, owned by the factory-maintainer. A tool that is missing or fails is owned by the TPM. Either way, the block stands until the scanner runs or the human waives it.
4. Weak generator validation. `SECURITY_SCANNERS` in `chrysalis/scripts/lib/factory.ts` maps `secret_scan` to gitleaks and `sast` to semgrep. The generator now requires both commands. It rejects blank strings, empty lists, and empty or blank list entries. It also requires a nonempty `security_tools` that pins gitleaks and semgrep, and checks every pin is an exact x.y.z version. It reports every problem at once. `generate.test.ts` covers the 19 invalid cases the brief listed and checks the full problem lists. It also checks that the JabStack profile passes and that the stack shell group holds all three scanner commands. The check and app-setup test fixtures gained scanner keys, because the keys are now required.

Standards axis:
1. Duplicated policy. Steps 3 to 5 in `chrysalis/agents/security.md` now link to the skill's Scanners and Severity sections and to the gate's blocking rule, and no longer copy the thresholds or the missing-scanner rule. The skill's ARD item defers to the gate too.

Verification:
- `bun chrysalis/scripts/generate.ts`: every generated file was already current.
- `bun test chrysalis/scripts`: 292 pass, 0 fail.
- `bun run --cwd chrysalis/scripts typecheck`: clean.
- `bun chrysalis/scripts/check.ts`: 2 commits checked, every check passes.
- `git diff --check`: clean.
- Links and anchors in the changed Markdown resolve. Both profile YAML files parse. The unslop scan is clean.
- CI and `check.ts` still run no scanner.

Tool and model: kilo anthropic/claude-opus-5.5.
