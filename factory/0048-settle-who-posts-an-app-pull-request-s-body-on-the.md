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

### decision from factory-maintainer at 2026-10-25T04:49:19Z

The human: "What changes are required for factory#48? We should do them in 47 if they are minor." The tracker CLI lets only the TPM post `report` comments, so the TPM posts the body. factory#47 makes the change in f632114, and this issue closes when factory#47 merges.
