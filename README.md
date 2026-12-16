# Melton Quest

**A free, calm web game that teaches scam safety to people aged 60 and over, through a walking trail of real Melton Mowbray landmarks, a fake pie shop and a practice phone call.**

Entry for the AWS "Amplify your Ideas" competition. Category: `#social-good`. Licence: Apache-2.0.

- Live app: [https://melton-quest.amplify.app](https://melton-quest.amplify.app)
- Demo video and article: [https://youtu.be/oVzBqOMtaJU](https://youtu.be/oVzBqOMtaJU) and `<ARTICLE-URL>` (added at submission)

## Who it is for and why

The player is any UK adult aged 60 or over. Our example is June, 72, who runs a small pie shop in Melton Mowbray. She is capable and careful, but a text about a parcel fee or a call from "the bank" is built to rush her. Scam messages are hard to spot when they are new, and most safety advice is a leaflet that is read once.

Melton Quest lets people practise in a safe place. Nothing is real: there is no real bank, courier or council in the game, every brand is made up, and the game never sends an email, text or call. The tone is kind and never blames. There are no timers and no sign-in, and the text is large and can be read aloud.

## What you can do in the app

| Part | What it does |
|---|---|
| **The Pie Shop: Spot the Scam** (`/shop`) | June's shop inbox. Read messages and decide: real, or a scam? Each answer comes with the clues to look for and a one-line rule. There are 29 messages. |
| **Pie Trail** (`/trail`) | A walk through six real Melton Mowbray places on a map. Each stop has a short local story, a photo and one scam lesson, shown under the map when you pick a stop. |
| **Escape Room** (`/room`) | Six puzzles in an old shop room. Spot the fake email address, the odd link or the pushy request to open the door. |
| **Photo Check** (`/photo-check`) | Take or upload a photo of a food from Melton's "Rural Capital of Food" range (pork pie, Blue Stilton, Red Leicester or fruit cake). An AI model says what it sees. If it is sure, you collect a Top Trumps style card (`/cards`). If it is not sure, the page shows your photo and asks "Is this a pork pie?" with "Yes, that is it" and "No, try again". The model misses some foods: in our test of 44 photos, 6 of 31 food photos still got "We could not match that photo" (see [`docs/model-test.md`](docs/model-test.md)). The photo is not stored. |
| **Check a Message** (`/check`) | Paste or photograph a message you got. The app says what looks wrong, what to do next and which Pie Shop lesson matches best. Nothing is kept. |
| **Practice Call** (`/call`) | A made-up caller rings you. Talk to it (voice) or type. It pushes, you practise saying no, and you get a gentle debrief at the end. A call lasts at most three minutes. |

Also: `/privacy` (what we keep), `/credits` (photo credits).

## Built with AWS Amplify

This app was built with the **Amplify skill from the AWS Agent Toolkit**, and it runs on **Amplify Basic (the free plan)** in `us-east-1`. Full service register and diagrams: [`docs/architecture.md`](docs/architecture.md).

| What | Where it runs | Why |
|---|---|---|
| Next.js pages and server routes | **Amplify Hosting** (app `melton-quest`, `amplify.jsonc`, `npx @aws-amplifygen3/adapter-nextjs`) | The front end |
| Usage counters, per-visitor and whole-app daily limits | **Amplify Postgres backend** (migrations in [`migrations/`](migrations)). One SQL function checks and counts in a single statement. | Keeps cost and abuse in check with no extra database |
| Lesson vectors for "Check a Message" | **pgvector** in the same Amplify Postgres backend (1024 numbers per lesson, cosine distance) | Finds the closest Pie Shop lesson |
| Photo Check, Check a Message, debrief, typed calls | **Amazon Bedrock, Nova 2 Lite** (`us.` inference profile) | Reads photos and messages. Amazon model. |
| Turning a message summary into a vector | **Amazon Nova multimodal embeddings** | Feeds the pgvector search |
| Live voice for Practice Call | **Amazon Bedrock AgentCore Runtime** running a small Python caller ([`agents/scam-caller`](agents/scam-caller)), with **Amazon Nova 2.5 Sonic** for the voice | Amplify Hosting has no WebSockets, so the live audio stream needs a runtime that does. An Amplify server route signs a 60 second URL and the browser then connects directly. |
| Trail map tiles | **Amazon Location Service** (restricted API key, only works from our site address) | The new Amplify has no map feature |
| Everything else (messages, stops, puzzles, cards, photos) | Files in this repo, built into the app | No content database |

We did not create any other servers or databases: no RDS, DynamoDB, hand-made Lambda, S3 photo store or sign-in service. AWS Budgets alert on account and app spend ([`docs/costs.md`](docs/costs.md)).

### How the Amplify skill was installed and used

The skill was installed with the AWS CLI on 2026-12-14:

```bash
aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro
```

Every Amplify step (app creation, deploy, Postgres backend, migrations, local run, limits) was done by the Kiro coding agent following that skill, working inside KiroCrew. The proof is in [`docs/proof/`](docs/proof/README.md): the install output, the Amplify CLI deploy outputs, the installed skill name and version, and the list of pull requests the agent opened.

### Proof of Agent Toolkit

- Skill installed: [`docs/proof/skill-installed.txt`](docs/proof/skill-installed.txt) and [`docs/proof/t0-2-skill-install.txt`](docs/proof/t0-2-skill-install.txt)
- Skill used: [`docs/proof/amplify-skill-use.md`](docs/proof/amplify-skill-use.md) (pull requests against the skill reference files) and [`docs/proof/agent-session-extracts.md`](docs/proof/agent-session-extracts.md) (dated extracts from the agent's session record)
- Index and how to verify: [`docs/proof/README.md`](docs/proof/README.md)

## Run it yourself

You need: Node 24, AWS CLI 2.43 or newer, and Docker (for the local Amplify backend). The steps below were followed from a fresh clone: `npm ci`, lint, content check, tests, build, `aws amplifygen3 local run`, all pages answering, and seeding.

```bash
git clone https://github.com/markjamesross/melton-quest.git
cd melton-quest
npm ci
npm run lint && npm run check:content && npm test && npm run build
```

Start the app with a local Amplify backend (pulls and runs a signed Docker image, applies the migrations, then starts `next dev` with `AMPLIFY_BACKEND_URL` set for you):

```bash
aws amplifygen3 local run
# open http://localhost:3000, stop with Ctrl+C or: aws amplifygen3 local stop
```

The pages, the Pie Shop, the Trail and the Escape Room work with no AWS credentials. The AI parts need an AWS account with Amazon Bedrock access (Nova 2 Lite and Nova multimodal embeddings enabled in `us-east-1`) and credentials in your shell.

Environment variables (all optional unless noted):

| Variable | Used for |
|---|---|
| `AMPLIFY_BACKEND_URL` | Backend for the usage counters and lesson vectors. `aws amplifygen3 local run` sets it. Needed by the AI routes. |
| `AWS_REGION`, `BEDROCK_REGION` | Region for Bedrock. Defaults to `us-east-1`. |
| `BEDROCK_MODEL_ID`, `EMBEDDING_MODEL_ID` | Override the Nova 2 Lite and embedding model ids. |
| `NEXT_PUBLIC_LOCATION_API_KEY` | Amazon Location API key for the trail map tiles. Create your own, restricted to your site address. Without it the map does not draw. |
| `AGENTCORE_RUNTIME_ARN`, `AGENTCORE_REGION` | The deployed call agent, for voice Practice Call. Without it the typed call still works. |

Seed the lesson vectors once (and after any change to `content/messages.json`). This needs Bedrock credentials:

```bash
AMPLIFY_BACKEND_URL=http://localhost:3001 AWS_REGION=us-east-1 node scripts/seed-embeddings.mjs
```

Deploy the call agent (needs `uv` and credentials for your own AWS account; it creates a private S3 bucket, an IAM role and the AgentCore runtime, all tagged `project=melton-quest`, and is safe to re-run):

```bash
scripts/agentcore-deploy.sh
```

Remove it again with `scripts/agentcore-teardown.sh`. Example IAM policies for the Amplify environment role are in [`agents/scam-caller/iam/`](agents/scam-caller/iam) (replace `ACCOUNT_ID` with your account id). Deploying the web app itself to Amplify uses `aws amplifygen3 deploy` and needs your own account; we have not tested a deploy from a fresh account other than our own.

## Privacy and safety by design

- **No sign-in, no account, no personal data.** Judges and players reach every feature signed out.
- **Photos, checked messages and calls are never stored or logged.** They are held in server memory only for the one request, then dropped. Call audio is not recorded, captions live in the browser, and the server logs token counts, never words.
- **Only counts are kept**: a hashed visitor id (with a daily salt) and daily totals, in Amplify Postgres, for the limits. Card collection and text size stay in the player's own browser.
- **Made-up brands only.** The content check (`npm run check:content`) fails the build if banned real brands appear, and flags long sentences and hard words.
- **Guardrails on the call**: the caller says it is practice, never asks for real numbers, and the app hides any run of digits, PIN or code the player says before it reaches a model or a log ([`lib/call/guard.ts`](lib/call/guard.ts), mirrored in the agent with tests).
- **Limits** (set in code, counted in Postgres): Photo Check 20 a day per visitor and 200 for the app; Check a Message 20 and 200; Practice Call 3 per visitor and 20 for the app per day; one call at most 3 minutes.

## Cost

Summary from [`docs/costs.md`](docs/costs.md), where the sources, prices and assumptions are listed:

- Amplify Basic plan: $0. A paused-on-limit resource is a risk we plan for in [`docs/resume.md`](docs/resume.md).
- Map tiles: about $0.04 per 1,000 tiles. A guess of 2,000 map views during judging is about $2.40 (not yet measured on a bill).
- Practice Call: about $0.02 for a measured 3-minute voice call, about $0.055 for a busy one. With the 20 calls a day cap, about $13 to $34 a month at full use, usually less because typed calls are cheaper.
- Bedrock Nova 2 Lite: about $0.001 for a debrief (estimate). The cost of one Photo Check or Check a Message is not measured yet. The daily caps bound the total.
- First measured spend, 1 to 16 December, whole personal account, gross of credits: Bedrock $3.83, Bedrock AgentCore $4.97, Location under $0.01. Mostly building and testing. The services budget now includes Bedrock AgentCore (it showed $8.81 when the change was made).
- AWS Budgets alert on the account in $50 steps and on the app at $10 and $25 (one budget by tag, one by service: Amplify, Bedrock, Bedrock AgentCore, Location).

## Content sources and verification

All Melton stories, the six stops, the cards, the puzzles and the scam lessons are written from named public sources (for example Royal Melton, Age UK, Take Five, Citizens Advice) listed in the `sources` field of each item in [`content/`](content). The rules are in [`docs/content-rules.md`](docs/content-rules.md).

Each item has a `verified` flag. It is `true` only when the claim was read in a source. Today `npm run check:content` reports 23 items with `"verified": false`, each with a note saying what is unchecked (for example exact map points, access for wheelchair users, and a few dates). We have not hidden these: treat unverified items as drafts. Stop access notes say "not checked".

## Photos and credits

Every photo is from Wikimedia Commons under CC0, public domain, CC BY or CC BY-SA, with the author, licence and link shown beside each photo and on the in-app `/credits` page. Full table: [`docs/images.md`](docs/images.md). Three photos are stand-ins (a fruit cake for Melton Hunt Cake, a museum cheese display, and a shop front), and the alt text says so.

## Licence

Apache-2.0, see [`LICENSE`](LICENSE) and [`NOTICE`](NOTICE). Third-party libraries and their licences are listed in [`docs/licences.md`](docs/licences.md). Photos keep their own Creative Commons licences. We use no logos of the Melton Mowbray Pork Pie Association, the Stilton Cheesemakers' Association or any shop.

## Project structure

```
app/            Next.js pages (shop, trail, room, photo-check, cards, check, call, privacy, credits) and API routes
components/     Shared UI: Photo, ReadAloud, TextSizeControl, ErrorMessage
content/        Game content as JSON, each item with sources and a verified flag
lib/            Server helpers: Bedrock calls, embeddings, quotas, call guard
migrations/     Amplify Postgres migrations (usage counters, pgvector lessons)
agents/         scam-caller: the AgentCore Runtime voice agent, tests and IAM examples
scripts/        Content check, tests, embedding seeding, AgentCore deploy and teardown
docs/           Architecture, costs, runbook, content rules, images, proof
.kiro/          Specs (requirements, design, tasks) and steering rules
```

## Spec-driven build

The app was built spec first with KiroCrew and the Kiro coding agent: requirements, design and task list are in [`.kiro/specs/melton-quest/`](.kiro/specs/melton-quest), and the competition rules the agent worked under are in [`.kiro/steering/`](.kiro/steering). The owner approved each spec and tried each finished part on the live site. The agent opened one pull request per task, with CI (lint, content check, tests, build) on each. The list of merged pull requests is in [`docs/proof/README.md`](docs/proof/README.md).
