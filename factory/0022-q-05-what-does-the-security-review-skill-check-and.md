---
kind: factory
title: "Q-05: What does the security-review skill check, and which scanners back it?"
status: implementing
parent: none
spec: none
spec_sha: none
red_sha: none
branch: none
pr: none
blocked_by: none
blocks: {}
prior_status: none
---

## Factory

Question: What does the security-review skill check, and which scanners back it?

Decide in: Security session
Current default: Stub only. The earlier proposal was OWASP ASVS, Semgrep, gitleaks, and a dependency audit.

## Comments

### decision from factory-maintainer at 2027-01-02T08:43:13Z

The human settled Q-05 in the security session on 2027-01-02. They picked from these options:

1. Checklist basis: a trimmed ASVS 5.0 Level 1, mapped onto the stack's surfaces. In: V1 to V8, V11, V13, V14, and V15 (V5 only when the app handles files). Out: V9 and V10, because Better Auth owns tokens and OAuth and the skill checks only its configuration. Also out: V12 (the host terminates TLS), V16 apart from "no secrets in logs", and V17.
2. Secret scanner: gitleaks, required, pinned to an exact release.
3. SAST: Semgrep Community Edition, required, pinned to an exact version, with the registry rulesets p/typescript, p/javascript, and p/owasp-top-ten.
4. Dependency advisories: the stack's `audit` command only (`bun audit` for JabStack). No osv-scanner.
5. Where scanners run: only the security agent runs them at the gate, through new stack profile keys `commands.secret_scan` and `commands.sast`. CI and check.ts stay unchanged.
6. A missing required scanner blocks the gate until it runs or the human waives it. It's never a silent pass.
7. Severity rubric: the stricter option. The gate blocks on critical, high, and medium findings. Only low findings go under "Not blocking".
8. Gate list: keep the six items, and add one that says the profile's audit, secret scan, and SAST commands ran and their findings are triaged.

Factory ADR 0039 records this.

### answer from factory-maintainer at 2027-01-02T08:48:02Z

Settled. Factory ADR 0039 records the answer, and the security-review skill on factory#14 applies it.
