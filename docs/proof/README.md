# Proof for RULE-01: the AWS Agent Toolkit and the Amplify skill

Rule: install the AWS Agent Toolkit with the AWS Amplify skill and use it to build the app. This page indexes the evidence. Account ids are replaced with `<account-id>`. No chat transcripts are included.

## 1. Skill install

| Item | Evidence |
|---|---|
| Install command and output (2026-12-14) | [`t0-2-skill-install.txt`](t0-2-skill-install.txt). Command: `aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro`. Output: `Installed aws-amplify (v3) to Kiro`. AWS CLI 2.43.7. |
| Installed skill name and version | Name `aws-amplify` (from the skill's `SKILL.md`), version `v3` (from `~/.kiro/skills/aws-amplify/.aws-skill-metadata`, which reads `{"version": "v3"}`). |

## 2. Amplify CLI outputs (`aws amplifygen3`)

| File | What it shows |
|---|---|
| [`t0-3-first-deploy-preview.txt`](t0-3-first-deploy-preview.txt) | First deploy of the app to the `preview` environment |
| [`t0-4-preview-deploy.txt`](t0-4-preview-deploy.txt) | Second preview deploy (answers 200) |
| [`t0-9-backend-deploy.txt`](t0-9-backend-deploy.txt) | Amplify Postgres backend created from `amplify.jsonc`, first migration applied, `/health` answers 200 |
| [`t0-8-budgets.txt`](t0-8-budgets.txt) | AWS Budgets set up for account and app spend (cost control, not an Amplify step) |

Later Amplify work (more migrations, `aws amplifygen3 local run`, resume runbook) is in the repository itself: [`migrations/`](../../migrations), [`amplify.jsonc`](../../amplify.jsonc), [`docs/resume.md`](../resume.md).

## 3. How KiroCrew and the Amplify skill were used

- KiroCrew is the tool the owner works in. It runs the Kiro coding agent and can start helper agents for parallel tasks.
- Specs came first ([`.kiro/specs/melton-quest/`](../../.kiro/specs/melton-quest)). The owner approved each before any build.
- Every Amplify step was done by the Kiro agent with the `aws-amplify` skill loaded, using the `aws amplifygen3` CLI it describes: create the app, deploy the Next.js front end to Amplify Hosting, create the Postgres backend from `amplify.jsonc`, write and apply migrations (usage counters, pgvector lessons), run the local backend, and read plan limits for the resume runbook ([`docs/resume.md`](../resume.md) cites the skill's `backend-environments.md` reference).
- Helper agents followed the same rule: the Amplify skill for Amplify steps, and no new service without an entry in the service register ([`docs/architecture.md`](../architecture.md)).
- The agent worked on a branch and opened one pull request per task. CI (lint, content check, tests, build) ran on each. The owner tried finished parts on the live site before accepting them.

## 4. Merged pull requests (agent-built)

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
