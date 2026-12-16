# How the Amplify skill was used in this repo (RULE-01)

This page shows where the `aws-amplify` skill (v3, from the AWS Agent Toolkit) shaped the app. Everything here can be checked in this repo's files, its `git log`, or the skill's own files. Skill reference files are in `~/.kiro/skills/aws-amplify/references/` on the machine where it was installed (see [`skill-installed.txt`](skill-installed.txt)). Quotes are short and copied from those files.

Only claims backed by a file or commit are made. Where the record is thin, it says so.

## 1. Amplify CLI commands and files in the repo

| Evidence | What it shows |
|---|---|
| [`t0-3-first-deploy-preview.txt`](t0-3-first-deploy-preview.txt) | `aws amplifygen3 deploy` to the `preview` environment (default env) |
| [`t0-4-preview-deploy.txt`](t0-4-preview-deploy.txt) | Second preview deploy |
| [`t0-9-backend-deploy.txt`](t0-9-backend-deploy.txt) | `aws amplifygen3 deploy --env preview` creating the Postgres backend and applying the first migration |
| [`amplify.jsonc`](../../amplify.jsonc) | The Gen 3 project file the skill tells you to look for first. It has `production` and `preview` environments, an `npm ci` install step, the Amplify Next.js adapter build, and a `backend` block |
| [`migrations/`](../../migrations) | Two SQL migration files created for `aws amplifygen3 local migration create` / `deploy` |

## 2. Pull requests and the skill reference each one follows

| PR (merged) | Commit | What it did | Skill reference followed | Line from the reference |
|---|---|---|---|---|
| #5, 2026-12-14 | `b0f09bd` | App created, first deploy to `preview` | `getting-started.md`, `deployment-deploy.md` | "`deploy` (default `preview`; `-e production` after the user confirms)" |
| #5, 2026-12-14 | `b0f09bd` | Postgres backend and the first migration (`photo_usage_counters`) | `backend-deploy.md`, `backend-migrations-create.md` | "Every new table needs `enable row level security` and its policies in the same migration" |
| #5, 2026-12-14 | `b0f09bd` | Server code uses the admin role; the browser gets no grant on the counter table | `backend-auth-keys.md`, `backend-sdk-admin.md` | "Bypasses RLS. Server-side admin work only" |
| #7, 2026-12-14 | `bd0c874` | Resume runbook ([`docs/resume.md`](../resume.md)) | `backend-environments.md` | "Once none of its branches has been used for 7 days, the service pauses the app's whole backend" |
| #5, 2026-12-14 | `b0f09bd` | Server-side AI calls (`lib/ai.ts`) through Amplify's `bedrock` integration `mq_ai` | `integration-aws.md`, `integration-overview.md` | "three first-party integrations: Amazon Aurora DSQL (`dsql`), Amazon S3 (`s3`), and Amazon Bedrock (`bedrock`)" |
| #26, 2026-12-15 | `3834d2d` | Check My Message: pgvector lesson match, quota table | `backend-postgres-best-practices.md`, `backend-migrations-create.md` | "Extensions from an allowlist." |
| #27, 2026-12-15 | `2648180` | Live call spike: voice runs on Bedrock AgentCore, not in Amplify | `troubleshooting-runtime.md`, `backend-available.md` | "WebSockets are not supported on Amplify Hosting." |
| #27, 2026-12-15 | `2648180` | Same spike: a 60 second signed URL, the call itself outside Amplify | `troubleshooting-runtime.md` | "Function timeout \| 60 seconds" |
| #29, 2026-12-15 | `aed4dce` | Scam Call Practice page; AgentCore connected as a `custom` integration (`mq_call`); environment role switched to `full` mode | `integration-custom.md` | "A `custom` integration connects only to an environment in `full` role-permissions mode" |

Notes on this table:

- `lib/ai.ts` was added in #5 and later PRs reuse it. Its code comment in [`lib/ai.ts`](../../lib/ai.ts) says so: "Set by the Amplify "bedrock" integration (mq_ai)".
- The reference file names are from the skill folder listed in `skill-installed.txt`. The "line from the reference" column was read from those files on 2026-12-16.
- The links between a PR and a reference are our reading of which rule applied. The skill does not stamp commits. The independent evidence is the commands in section 1 and the session extracts in [`agent-session-extracts.md`](agent-session-extracts.md), which show the agent opening these reference files at the time.

## 3. Where the skill's guidance shows up in the repo

| File | What it shows |
|---|---|
| [`docs/architecture.md`](../architecture.md) | Amplify skill is box "S" in the diagram. "Every Amplify step goes through the Amplify skill, so we can prove it (RULE-01)." AgentCore is listed because "Amplify Hosting has no WebSockets and a 60-second limit" |
| [`docs/call-spike.md`](../call-spike.md) | "Facts (from the docs and the Amplify skill)": a `custom` integration needs `full` role-permissions mode (skill `integration-custom.md`) |
| [`docs/resume.md`](../resume.md) | The "7 days unused" pause rule comes from the skill reference `backend-environments.md` |
| [`migrations/20261214173136_photo_usage_counters.sql`](../../migrations/20261214173136_photo_usage_counters.sql) | Comments: only the server uses the table, RLS on, no grant for `anon` or `authenticated` |
| [`migrations/20261215135707_check_message_embeddings_and_quota.sql`](../../migrations/20261215135707_check_message_embeddings_and_quota.sql) | `vector` extension created "on the Amplify Postgres extension allowlist", RLS on, no client grants |
| [`lib/ai.ts`](../../lib/ai.ts) | Model access through the Amplify `bedrock` integration |

## 4. The skill's safety rule: production waits for the owner's yes

The skill's Critical Rule 3 says to "wait for the user's own yes before `deploy -e production`". How this played out, as far as the record shows:

- The agent used `preview` for every deploy (see the three `t0-*` deploy files; each Monitor URL has `/deployments/preview/`).
- On 2026-12-14 the agent told the owner that production needs the owner's own yes (session extract 3 in [`agent-session-extracts.md`](agent-session-extracts.md)).
- On 2026-12-16 at 08:10 (UTC) the owner wrote "lets ship it and see how the competition goes" (session record, extract 10).
- At the time of writing this page, the repo holds no production deploy output. The session record shows production role setup on 2026-12-16 (extract 11) and a plan to deploy after merges. If a production deploy output is added later, it will be in `docs/proof/`.
