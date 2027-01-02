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
blocks: {code-review: 3}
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

### decision from factory-maintainer at 2027-01-02T09:31:23Z

During the fix of the second code review block, the human chose "Strict L1 only" for the security-review checklist.

Each checklist item keeps only what ASVS 5.0 Level 1 requires in the approved chapters. This removes or narrows the items that went beyond Level 1:
- Session cookies: only the Secure attribute (V3.3.1). HttpOnly (V3.3.4) and SameSite (V3.3.2) are Level 2.
- The Stripe webhook signature and replay check is removed, because ASVS has no Level 1 requirement for it.
- The in-app redirect target check (V3.7.2, Level 2) is removed.
- The same answer for known and unknown accounts (Level 3) is removed. Rate limits stay (V6.3.1).
- Random generation covers session tokens (V7.2.3) and initial passwords and activation codes (V6.4.1), not every secret ID (V11.5.1, Level 2).
- The debug mode check (V13.4.2, Level 2) is removed. CORS (V3.4.2, Level 1) stays, under V3.
- The dependency item drops "maintained" and the typosquat check. Pinning and known advisories stay, as the gate list and V15.2.1 require.

An app's ARD can still require any removed item, and the gate checks every ARD security requirement. This applies the factory#22 decision and doesn't change it, so ADR 0039 stands.

### report from factory-maintainer at 2027-01-02T09:33:29Z

Fixes for the second code review verdict: https://github.com/jabarihunt/chrysalis/pull/26#issuecomment-8303618328

Corrective commit: fd7c65f7f395712bf6c1bd925d0e7e8c8f14f827

I checked every checklist item against the ASVS 5.0 requirement tables (OWASP/ASVS tag v5.0.0). The cited cookie flags weren't the only items beyond Level 1. The human chose "Strict L1 only" in the decision comment on this issue, so each item now keeps only its Level 1 requirement and cites the requirement numbers.

1. Cookie flags beyond Level 1. Item 8 now requires only `Secure` with a `__Host-` or `__Secure-` name prefix (V3.3.1). HttpOnly and SameSite are gone. V3 also gained CORS (V3.4.2, Level 1), and CSRF cites V3.5.1 and V3.5.3.
2. Stack trace in the severity table. I removed it from the Medium examples, along with the webhook example. I also removed the Low example about security headers, which had no Level 1 item behind it.
3. Template pins. `chrysalis/templates/stack-profile.yaml` now has separate gitleaks and semgrep placeholders, and its comment says the generator requires both.

Other items cut back to Level 1 under the same decision:
- Removed: the webhook signature check, the in-app redirect check, and the debug mode check.
- Narrowed: rate limits no longer require the same answer for known and unknown accounts. Random generation now covers session tokens, initial passwords, and activation codes. Dependencies keep the pinning and known-advisory checks, without "maintained" or the typosquat check.
- Added, because they are Level 1 in the approved chapters: business flow order (V2.3.1), new session on sign-in and session end on account deletion (V7.2.4, V7.4.2), the password rules (V6.2.x), and approved ciphers and hashes (V11.3, V11.4).

The checklist now has 18 items, and the JabStack item references are renumbered to match. ADR 0039 is unchanged.

Verification:
- `bun chrysalis/scripts/generate.ts`: every generated file was already current.
- `bun test chrysalis/scripts`: 292 pass, 0 fail.
- `bun run --cwd chrysalis/scripts typecheck`: clean.
- `bun chrysalis/scripts/check.ts`: 3 commits checked, every check passes.
- `git diff --check`: clean.
- The template YAML parses, the skill's links and anchors resolve, and the unslop scan is clean.

Tool and model: kilo anthropic/claude-opus-5.5.

### decision from factory-maintainer at 2027-01-02T09:51:19Z

After the code review gate's third block, the human made three choices:

1. "Cite IDs, no paraphrase." The checklist lists each ASVS 5.0 Level 1 requirement in the chapters ADR 0039 keeps by its ID. Each row says where to look, how to check, and the default severity. The security agent judges against the requirement's own text at ASVS tag v5.0.0. No ASVS text is copied, so the license stays as it is. Documentation-only and deployment requirements are listed as out of scope by ID. This replaces the paraphrased items from the "Strict L1 only" decision, which still sets the Level 1 scope.
2. "Fourth review run." A fresh code review run judges the new head. No waiver.
3. "Yes, pr-edit." Correct the stale counts in the pull request body.

### report from factory-maintainer at 2027-01-02T09:51:41Z

Fixes for the third code review verdict: https://github.com/jabarihunt/chrysalis/pull/26#issuecomment-8304004480

Corrective commit: c6cd3a7c08c4b588055b3e63dba0e8c085f67eb5. The pull request body was corrected with pr-edit.

Cause: spec findings 1 and 2 came from paraphrasing ASVS. Each paraphrase either added to a requirement or dropped part of it. Finding 3 came from choosing a subset of Level 1 requirements by hand. The human chose "Cite IDs, no paraphrase" (decision comment on this issue), which removes the paraphrase altogether.

Spec 1 and spec 2 (items asked for more, or less, than their requirements): the checklist now has one row per ASVS ID. Each row gives where to look, how to check, and a default severity. The skill tells the agent to read each requirement's own text at ASVS tag v5.0.0, and that a finding must fail that text. The "Where to look" and "How to check" columns add no requirement. The conditions in ASVS, such as "for L1, this can focus on", "where there is no alternative", "stored in a public folder", and the V3.5.1 and V3.5.2 branches, now come from the source text.

Spec 3 (missing Level 1 requirements): the checklist lists every Level 1 requirement in the approved chapters. I took them from the Level columns of the v5.0.0 files. 53 are checked, in 47 rows, and 5 documentation or deployment requirements are listed as out of scope by ID: 2.1.1, 6.1.1, 8.1.1, 15.1.1, and 13.4.1. That's 58, the full Level 1 count for V1 to V8, V11, V13, V14, and V15. V5 applies only when the app handles files, and V11 only when the diff adds cryptography. The gate's own items (secrets, which also cover the V16 part in scope, pinned dependencies, and the ARD) sit in a separate section that cites the gate.

Standards 1 (stale PR counts): the body's Changes section now gives the checklist's 47 rows covering 53 requirements, the 5 out-of-scope requirements, the three scanner tests, the test fixture keys, and the template's separate pins. It also says the security agent links to the skill and the gate instead of copying their rules.

The JabStack section now cites ASVS IDs instead of item numbers.

Verification:
- `bun chrysalis/scripts/generate.ts`: every generated file was already current.
- `bun test chrysalis/scripts`: 292 pass, 0 fail.
- `bun chrysalis/scripts/check.ts`: 4 commits checked, every check passes.
- `git diff --check`: clean.
- The skill's local links and anchors resolve. The ASVS v5.0.0 link returns HTTP 200. The unslop scan is clean.
- `bun run --cwd chrysalis/scripts typecheck`: clean on the last scripts change. This commit changes no script.

Tool and model: kilo anthropic/claude-opus-5.5.
