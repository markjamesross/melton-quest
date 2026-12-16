# Proof for RULE-01: the AWS Agent Toolkit and the Amplify skill

Rule: install the AWS Agent Toolkit with the AWS Amplify skill and use it to build the app. This page indexes the evidence. Account ids are replaced with `<account-id>`. No whole chat transcripts are included, only short extracts.

## Start here: the evidence files

| File | What it shows |
|---|---|
| [`skill-installed.txt`](skill-installed.txt) | The skill is installed now: `aws agent-toolkit list-installed-skills` and `get-skill-metadata` output (version `v3`), the skill is in the available list, the skill folder (100 files, 98 in `references/`), `.aws-skill-metadata`, and the `SKILL.md` frontmatter. Captured 2026-12-16 |
| [`t0-2-skill-install.txt`](t0-2-skill-install.txt) | The install itself on 2026-12-14: `aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro` printed `Installed aws-amplify (v3) to Kiro`. AWS CLI 2.43.7 |
| [`amplify-skill-use.md`](amplify-skill-use.md) | How the skill was used: Amplify files in the repo, a table of PRs against the skill reference file each followed, where the guidance shows in code and docs, and the production-needs-the-owner's-yes rule |
| [`agent-session-extracts.md`](agent-session-extracts.md) | Short extracts from the agent's session record (dated, cleaned): the agent reading `SKILL.md` and reference files, then running `aws amplifygen3` commands |
| [`t0-3-first-deploy-preview.txt`](t0-3-first-deploy-preview.txt), [`t0-4-preview-deploy.txt`](t0-4-preview-deploy.txt), [`t0-9-backend-deploy.txt`](t0-9-backend-deploy.txt) | Saved `aws amplifygen3` deploy outputs: first preview deploy, second preview deploy, and the Postgres backend with its first migration. [`t0-8-budgets.txt`](t0-8-budgets.txt) is AWS Budgets (cost control, not an Amplify step) |

Also in the repo: [`amplify.jsonc`](../../amplify.jsonc), [`migrations/`](../../migrations), [`docs/resume.md`](../resume.md), [`docs/architecture.md`](../architecture.md).

## How to verify

On a machine with the skill installed:

1. `aws agent-toolkit list-installed-skills` shows `aws-amplify` for Kiro.
2. `aws agent-toolkit get-skill-metadata --skill-name aws-amplify` shows version `v3` and the file list.
3. `ls ~/.kiro/skills/aws-amplify` and `ls ~/.kiro/skills/aws-amplify/references` show `SKILL.md` and the reference files cited in [`amplify-skill-use.md`](amplify-skill-use.md).
4. Open [`amplify.jsonc`](../../amplify.jsonc) (the Gen 3 project file the skill describes) and [`migrations/`](../../migrations).
5. `git log --oneline` on `main` shows one commit per agent pull request; the table below lists them with merge dates.
6. `aws amplifygen3 app get --app melton-quest` shows the app. This needs access to the owner's AWS account, so judges cannot run it. The Monitor URLs in the `t0-*` deploy files are console links that also need the owner's sign-in.

Judges can run steps 1 to 3 on their own machine to see what the skill is, but they cannot see the owner's install. The proof that it was installed and used here is the saved output, the commit history, and the session extracts.

## What is not here, and what the owner can add

- No screenshots yet. The owner can add, by hand: a screenshot of Kiro showing the `aws-amplify` skill loaded (or `list-installed-skills` in a terminal), and a screenshot of the Amplify console showing the `melton-quest` app and its `preview` and `production` environments. Remove account ids from any screenshot first.
- The session extracts are from a local log, not a signed record.
- The app has been deployed to production (2026-12-16, smoke test passed, live at https://melton-quest.amplify.app). No production deploy output is saved in this folder yet. Add it if wanted, with account ids removed.

## How KiroCrew and the Amplify skill were used

- KiroCrew is the tool the owner works in. It runs the Kiro coding agent and can start helper agents for parallel tasks.
- Specs came first ([`.kiro/specs/melton-quest/`](../../.kiro/specs/melton-quest)). The owner approved each before any build.
- Amplify steps were done by the Kiro agent with the `aws-amplify` skill, using the `aws amplifygen3` CLI it describes: create the app, deploy the Next.js front end to Amplify Hosting, create the Postgres backend from `amplify.jsonc`, write and apply migrations, connect integrations, and read plan limits for the resume runbook.
- Helper agents were told to follow the same rule: the Amplify skill for Amplify steps, and no new service without an entry in the service register ([`docs/architecture.md`](../architecture.md)). The session record in this repo's proof does not show each helper's own skill reads.
- The agent worked on a branch and opened one pull request per task. CI (lint, content check, tests, build) ran on each. The owner tried finished parts on the live site before accepting them.

## Merged pull requests (agent-built)

Generated on 2026-12-16 with `gh pr list --state merged --limit 100`. The full history is `git log` on `main`.

| PR | Title | Merged |
|---|---|---|
| #1 | Spec: requirements draft | 2026-12-14 |
| #2 | Spec: design draft | 2026-12-14 |
| #3 | Spec: tasks draft | 2026-12-14 |
| #4 | T0.0: architecture diagrams and service register | 2026-12-14 |
| #5 | T0.1 to T0.3: skeleton, Amplify skill proof, first preview deploy | 2026-12-14 |
| #6 | T1.4: content check script | 2026-12-14 |
| #7 | T0.7 resume runbook, T0.8 AWS Budgets | 2026-12-14 |
| #8 | T0.5: trail map spike with Amazon Location tiles | 2026-12-14 |
| #9 | T3.1: Rural Capital of Food cards (content/cards.json + types) | 2026-12-14 |
| #10 | T5.1: Escape room content (6 puzzles) | 2026-12-14 |
| #11 | T4.1, T4.2: Pie Trail stops content and types | 2026-12-14 |
| #12 | T1.1-T1.3: app shell, text size, read aloud, privacy | 2026-12-14 |
| #13 | T2.1/T2.2: Phish Pie Shop messages, helplines and types | 2026-12-14 |
| #14 | Fix trail map: MapLibre worker failed to load | 2026-12-14 |
| #15 | Photo component and images contract | 2026-12-14 |
| #16 | Phish Pie Shop game (T2.3, T2.4) | 2026-12-14 |
| #17 | Pie Trail page (T4.3, T4.4) | 2026-12-14 |
| #18 | T5.2: Escape Room | 2026-12-14 |
| #19 | Lint: ignore generated files | 2026-12-14 |
| #20 | Photos of Melton Mowbray, with credits | 2026-12-14 |
| #21 | T3.3-T3.7: Photo Check page, tuned prompt, card collection and compare | 2026-12-14 |
| #22 | Photo sizes and a picture-led home page | 2026-12-14 |
| #23 | Spec: Scam Call Practice and Check My Message | 2026-12-15 |
| #24 | Re-crop home hero photo to show the Market Place | 2026-12-15 |
| #25 | T8.1: Scam Call Practice scripts | 2026-12-15 |
| #26 | T9.0-T9.3: Check My Message | 2026-12-15 |
| #27 | T8.0: live call spike, Plan A (AgentCore + Nova 2.5 Sonic) | 2026-12-15 |
| #28 | Join up: menu, home tiles, architecture, video script, article outline (T10.1, T10.2) | 2026-12-15 |
| #29 | T8.2-T8.5: Scam Call Practice page, text mode, debrief and limits | 2026-12-15 |
| #30 | Final article, video script and video description (T7.1, T7.3) | 2026-12-16 |
| #31 | Final README, proof index, licences, submission checklist | 2026-12-16 |
