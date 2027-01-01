---
status: accepted
date: 2027-01-01
---

# 0037. App setup creates its issue, and check.ts accepts its commit

The app setup script creates the app's `setup` issue itself, through the tracker CLI as the TPM, once it has written `apps/<app>/app.yaml`. It links the `<app>/setup` branch to the issue, then commits `apps/<app>/` with `Agent: tpm` and that issue's `Issue:` trailer. Every commit needs both trailers, as 0017 says, and the tracker can't create an app's issue before `app.yaml` exists, so the issue has to come between writing the app and committing it.

That commit is the TPM's only commit. The TPM's write scope is empty, and the commit copies the whole stack source, whose comments the factory doesn't control. `check.ts` treats a commit as the setup commit only when it's the first commit on `<app>/setup`, it has `Agent: tpm`, its `Issue:` trailer names a `setup` issue in that app, it changes only files under `apps/<app>/`, and that `app.yaml` has the `stack_commit` its stack profile pins. Check 6 accepts that commit's files, and check 8 skips its lines. Any other commit from an agent with an empty write scope still fails.

## Considered options

- Commit without an `Issue:` trailer, and create the issue afterwards. Every other commit carries one, and the check would need an exception that matches any trailerless commit.
- Let the tracker create a `setup` issue before `app.yaml` exists, and pass it to the script. That adds a special case to the tracker's rules for one kind.
- Add an `app-setup` agent with write scope `apps/<app>/**`. The generator would write tool agent files for an agent that never runs, and check 8 would still need a rule for the copied source.
- Give the TPM the write scope `apps/<app>/**`. The TPM could then commit any app file in any later commit.

## Consequences

- The pipeline's app setup has no separate step for creating the setup issue.
- When the setup commit fails after the issue exists, the script prints the reference, and the TPM reruns it with `--issue <ref>` instead of creating a second issue.
- A stack profile whose pin moves after setup no longer matches that app's `stack_commit`, so the exemption applies only while the setup branch is reviewed against the pin it was built from.
