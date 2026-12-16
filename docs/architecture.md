# Melton Quest: Architecture (DRAFT, task T0.0)

Principle: use what Amplify provides first. A service outside Amplify needs a reason and a rule check (R25, and `.kiro/steering/competition-rules.md`). Region: us-east-1. Account: the owner's personal account. Plan: Amplify Basic (free).

## 1. What we run

```mermaid
flowchart LR
  P["Player (June)<br/>laptop or phone browser"]
  J["Judges and AI scorer<br/>signed out"]
  subgraph AMP["AWS Amplify (Basic plan, us-east-1)"]
    H["Amplify Hosting<br/>Next.js pages + server routes"]
    DB[("Amplify Postgres backend<br/>usage counters + pgvector<br/>lesson vectors")]
  end
  BR["Amazon Bedrock<br/>Nova 2 Lite (us. profile)<br/>Nova multimodal embeddings"]
  AC["Bedrock AgentCore Runtime<br/>scam caller agent"]
  SON["Amazon Nova 2.5 Sonic<br/>live voice, voice amy"]
  LOC["Amazon Location Service<br/>map tiles, restricted API key"]
  P --> H
  J --> H
  H -->|"photo check: shrunk JPEG in memory"| BR
  H -->|"Check My Message: text or photo in memory"| BR
  H -->|"check and count, one SQL statement"| DB
  H -->|"closest lesson: vector search"| DB
  H -->|"Practice Call: signed URL, 60 s"| P
  P ==>|"live call: browser WebSocket, audio both ways"| AC
  AC -->|"bidirectional stream"| SON
  P -->|"map tiles"| LOC
  CT["Content in the repo<br/>messages, stops, puzzles, cards (JSON)"] -.->|"built into the app"| H
  LS["Browser storage<br/>card collection, text size"] -.-> P
```

Notes
- No sign-in. No personal data is stored. Photos and checked messages are held in memory only.
- Judges and the scorer reach every feature signed out.
- The map tiles load straight from Amazon Location in the browser, using an API key that works only on our site address.
- Practice Call: an Amplify server route signs a short-lived (60 second) WebSocket URL with the Amplify environment role. The browser then talks straight to the AgentCore Runtime, because Amplify Hosting has no WebSockets. Nova 2.5 Sonic gives the caller's voice. Details and measurements: `docs/call-spike.md`.
- Check My Message: Nova 2 Lite reads the message. Nova multimodal embeddings turn the summary into a vector, and pgvector in Amplify Postgres finds the closest Pie Shop lesson. Test results: `docs/model-test-message.md`.

### Quotas (set in code, counted in Amplify Postgres by hashed visitor id)

| Part | Per visitor, per day | Whole app, per day | Source |
|---|---|---|---|
| Photo Check | 20 | 200 | R21 |
| Check My Message | 20 | 200, counted apart from Photo Check | R41 |
| Practice Call | 3 | 20 (lowered from 60 by the owner, 2026-12-15) | R35 |
| One call | 3 minutes at most | | R30 |


Notes
- No sign-in. No personal data is stored. Photos are held in memory only.
- Judges and the scorer reach every feature signed out.
- The map tiles load straight from Amazon Location in the browser, using an API key that works only on our site address.

## 2. How we build (with KiroCrew)

```mermaid
flowchart LR
  O["Owner<br/>approves specs and each demo"]
  KC["KiroCrew dashboard<br/>chat, memory, scheduled and background agents"]
  K["Kiro coding agent<br/>runs inside KiroCrew"]
  S["Amplify skill<br/>in the AWS Agent Toolkit"]
  R["GitHub repo<br/>markjamesross/melton-quest<br/>specs, steering rules, code"]
  CI["CI on each pull request<br/>build, lint, tests, content check"]
  CLI["aws amplifygen3 CLI"]
  AMP["Amplify<br/>production (preview used while building)"]
  PR["Proof in docs/proof/<br/>install output, session logs, screenshots"]
  O <-->|"chat: asks, approves, tests"| KC
  KC --> K
  K -->|"reads specs and steering rules"| R
  K -->|"uses for every Amplify step"| S
  S --> CLI
  CLI -->|"create, deploy, backend"| AMP
  K -->|"one pull request per task"| R
  R --> CI
  CI -->|"green, owner accepts, merge"| R
  R -->|"deploy"| CLI
  S --> PR
  KC -->|"session transcripts"| PR
```

Notes
- KiroCrew is the tool we work in. It runs the Kiro coding agent, keeps the chat history, and can start helper agents for parallel work.
- Specs come first (requirements, design, tasks). The owner approves each before any build.
- Every Amplify step goes through the Amplify skill, so we can prove it (RULE-01). The proof is the skill install output, the CLI commands run, and exported KiroCrew session transcripts. Secrets are removed before anything is committed.
- The agent works on a branch and opens a pull request for each task. The owner tries each finished part on the live site before it counts as done.
- Helper agents, if used, follow the same rules: Amplify skill for Amplify steps, no new services without a register entry.

## 3. Service register

Every service the app or the build uses. A new row needs a reason and a rule check before it is added.

| Service | In Amplify? | Why we need it | Rule check | Cost | Status |
|---|---|---|---|---|---|
| Amplify Hosting (Next.js server rendering) | Yes | The app and the photo check route | Required by the rules: Amplify front end | Basic plan, free | In design |
| Amplify Postgres backend | Yes | Usage counters (20 a day per visitor, 200 in total) | Inside Amplify | Basic plan, free (2 backends allowed) | In design |
| Amazon Bedrock, Nova 2 Lite | No | Reads the photo. Amplify has no AI feature. | Other AWS services are allowed and praised in the judging. Amazon model, so covered by credits (R21d). | Pay per call, capped by our daily limit and budgets | In design |
| Amazon Location Service (map tiles) | No | Draws the trail map. The new Amplify has no map feature. | Other AWS service, so allowed. Alternative if we want nothing outside Amplify: a simple image map. | Small, to price in T0.5 | Confirmed by owner, 2026-12-14 |
| Amazon Bedrock AgentCore Runtime | No | Holds the live two-way voice stream for Scam Call Practice. Amplify Hosting has no WebSockets and a 60-second limit. | Other AWS service, so allowed. Plan B (turn-by-turn, inside Amplify) if the spike fails or the owner prefers. | Per second while a call runs, nothing idle. Measured T8.0: about $0.003 of a 3-minute call ($0.1276 per vCPU-hour active, $0.0169 per GB-hour) | In use. T8.0 spike works: deployed with `scripts/agentcore-deploy.sh`, call tested end to end (`docs/call-spike.md`) |
| Amazon Bedrock, Nova 2.5 Sonic | No | The caller's voice in Scam Call Practice | Amazon model, covered by credits (R21d) | Per speech token, capped by R35. Measured T8.0: about $0.017 a 3-minute call, up to $0.05 for a busy one ($0.003 / $0.012 per 1K speech tokens in / out) | In use. T8.0: Nova 2.5 Sonic works through AgentCore with the British voice `amy` |
| Amazon Bedrock, Nova multimodal embeddings | No | Turns messages into vectors to find the closest lesson | Amazon model, covered by credits | Very small per call | In use (T9.1: 1024 numbers, cosine distance) |
| pgvector in Amplify Postgres | Yes | Stores lesson vectors and finds the closest one | Inside Amplify, if on the extension allowlist | Basic plan | In use (T9.1) |
| AWS Budgets | No | Alerts at $50 steps to $500, and $10 and $25 for the app (R21b, R21c) | Account tool, not part of the app | Free for the first alerts, to check | In design |
| Amazon CloudFront, S3, etc. | Hidden inside Amplify | Amplify runs them for us. We do not create our own. | Inside Amplify | Part of the plan | n/a |
| KiroCrew and Kiro (build tools) | Outside AWS | The tools we build with. They are not part of the running app. | Not part of the submission. The agent use is shown as proof (RULE-01). | The owner's own Kiro subscription | In use |
| GitHub (public repo, Actions CI) | Outside AWS | Required: a public repo (RULE-04). CI is free for public repos. | Required by the rules | Free | In design |
| YouTube | Outside AWS | Required: public video host (RULE-09) | Required by the rules | Free | In design |
| AWS Builder Center | Outside Amplify | Required: where the article is published (RULE-11) | Required by the rules | Free | In design |
| MapLibre GL, Next.js, Tailwind (code libraries) | n/a | Open-source libraries in the app | Licences must be OSI-approved or compatible with Apache-2.0 (check in T0.1) | Free | In design |

Not used, on purpose: RDS, Aurora, DynamoDB, hand-made Lambda, S3 photo storage, Cognito sign-in, CAPTCHA.

## 4. Data and privacy

| Data | Where | Kept? |
|---|---|---|
| Photo | Browser, then server memory, then Bedrock | No. Never stored or logged. |
| Call audio and transcript (Practice Call) | Browser mic, then the AgentCore session, then Nova 2.5 Sonic. Captions live in the browser. The server logs token counts, never words. | No. Nothing recorded or stored (R32). The session ends with the call. |
| Checked message text or photo (Check My Message) | Browser, then server memory, then Bedrock | No. Never stored or logged (R37). Only the lesson vectors, which are our own content, sit in Postgres. |
| Usage counters | Amplify Postgres | Yes. A hashed visitor id with a daily salt, and counts only. |
| Card collection, text size | The player's browser storage | On their device only |
| Content (messages, stops, puzzles, cards) | JSON in the repo | In the repo, with sources |

## 5. Open points

1. Closed: the owner confirmed Amazon Location Service for the map.
2. The Amplify server route must be allowed to call Bedrock. Test in T0.4.
3. The Amplify Postgres backend must fit the Basic plan and sleep when idle. Test in T0.9.
