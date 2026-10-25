---
kind: factory
title: Settle who posts an app pull request's body on the issue
status: approved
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

Two files disagree about who posts an app pull request's body on the issue. Step 12 of `chrysalis/workflow/pipeline.md` and the header comment of `chrysalis/templates/pr-body.md` say the documentation agent posts it. The Report section of `chrysalis/agents/documentation.md` says the documentation agent returns it in its report, and the TPM posts it on the issue and gives it to the human. The factory-maintainer found this while working on factory#47 and left it alone, because factory#47 covers factory pull requests.

Pick one owner, and make the pipeline, the template, and the documentation agent's file agree. The documentation agent has the `tracker` shell, so either works.

## Comments
