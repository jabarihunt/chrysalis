---
status: accepted
date: 2027-01-02
---

# 0039. The security gate uses a trimmed ASVS Level 1, pinned scanners, and blocks from medium up

The security-review skill's checklist is a trimmed OWASP ASVS 5.0 Level 1, mapped onto the places where each stack's apps take in and return data. It keeps chapters V1 to V8, V11, V13, V14, and V15, with V5 only when an app handles files. It leaves out V9 and V10, because the auth library owns tokens and OAuth and the gate checks only its configuration. It also leaves out V12, because the host terminates TLS, V16 apart from keeping secrets out of logs, and V17. ASVS gives each item a known source. Trimming it keeps the gate short enough to run on every slice.

Three scanners back the checklist. gitleaks finds secrets in the branch's commits and files. Semgrep Community Edition runs the p/typescript, p/javascript, and p/owasp-top-ten rulesets. The stack's own audit command finds known advisories. Each stack profile declares them as `commands.audit`, `commands.secret_scan`, and `commands.sast`, with each tool at an exact version. Only the security agent runs them, at the gate. A required scanner that can't run blocks the gate until it runs or the human waives it, so a missing tool is never a silent pass.

The gate blocks on critical, high, and medium findings, and lists only low findings as not blocking. This replaces the rule that blocked only on high and critical.

## Considered options

- A factory-authored list with no ASVS references. It would be shorter, but each item would lack a source to check against.
- The full ASVS Level 1. It's too long for a gate that runs on every slice, and most of it doesn't apply to a SvelteKit app with an in-app auth library.
- trufflehog for secrets. It checks whether keys are live, but it's AGPL-3.0 and makes network calls.
- osv-scanner beside the audit command. A second advisory database didn't justify another binary to pin.
- Running the scanners in CI or in check.ts. Every machine and every factory pull request would need the tools. The gate already runs them on the changes that matter.

## Consequences

- Each machine that runs the security agent needs gitleaks and Semgrep at the profile's versions. Semgrep needs Python, or an install through Homebrew or pipx.
- Semgrep's registry rules are under the Semgrep Rules License. The factory runs them and never copies them into the repository.
- Medium findings now block, so more slices go back to their fix owners before the test gate.
