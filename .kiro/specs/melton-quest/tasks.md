# Melton Quest: Tasks (DRAFT for review)

Follows `requirements.md` (R1 to R24) and `design.md`. Rules: `.kiro/steering/competition-rules.md`.
Nothing is built until the owner approves this file.

**Dates.** Today is 14 Dec 2026. Our target to submit is 12 Jan 2027. The hard deadline is 16 Jan 2027, 07:59 UK time. The app stays live to 15 Feb 2027.

**Working rules**
- Each task is one pull request, small enough to review. Each ends with a check the owner can run.
- The owner tries each finished part on the live site before it counts as done.
- Use the Amplify skill from the Agent Toolkit for every Amplify step. Save proof as we go (T0.2).
- Content tasks carry a source for every fact. Unverified facts stay marked "to verify".
- Make-or-break risks come first (phase 0).

## Phase 0: Spike (days 1 to 3)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T0.0 | Write `docs/architecture.md` with Mermaid diagrams: (1) what we run: browser, Amplify hosting, Amplify Postgres, Bedrock, Amazon Location; (2) how we build: the owner, KiroCrew and its Kiro coding agent, the Amplify skill in the Agent Toolkit, the repo, deploys. Add a **service register**: every service we use, why Amplify cannot do it, and the rule check | R25 | The owner approves the diagrams and the register before any other task starts |
| T0.1 | Create the app skeleton: Next.js, Tailwind, Apache-2.0 `LICENSE`, README stub, `content/` folder, and a CI workflow that builds, lints and runs tests on each pull request | R19 | The repo builds and runs locally |
| T0.2 | Install the Amplify skill (`aws agent-toolkit add-skill --skill-name aws-amplify`) and use it for the first deploy. Save command output, a skill listing and session screenshots in `docs/proof/` | R23 | Proof files exist and are committed |
| T0.3 | Deploy "hello" to the `production` environment on the Basic plan in us-east-1. Tag resources `project=melton-quest` | R1, R20, R22 | A public URL loads in a signed-out browser |
| T0.4 | Prove the server route can call Bedrock (Nova 2 Lite, `us.amazon.nova-2-lite-v1:0`) with a test image | R21d | The route returns a food guess |
| T0.5 | Try Amazon Location Service map tiles with a restricted API key, and note the price | R8 | A test map draws on the live URL. Price noted in `docs/costs.md` |
| T0.6 | Test photo upload from a real iPhone and a real Android phone, with a big photo | R21a | Both phones work, or the failure is written down |
| T0.7 | Find out what "paused" looks like on the free plan and write the resume steps in `docs/resume.md` | R22 | The steps are written and tried once if possible |
| T0.9 | Add the database with Amplify's own backend (the Amplify Postgres backend, made with the `amplifygen3` commands). No separate RDS, Aurora, DynamoDB or Lambda. Confirm it fits the Basic plan (2 backends allowed) and sleeps when idle | R20, R21 | A test row can be written and read on the live site |
| T0.8 | Set the budgets: account alerts $50 to $500 in $50 steps, app alerts at $10 and $25 | R21b, R21c | The owner sees the test alert email |

**Gate:** if T0.3 or T0.4 fails, stop and come back to the owner with options (for example move region, or another model from the allowed list).

## Phase 1: Shell (days 3 to 5)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T1.1 | Layout, navigation and home page, from 360 px to 1920 px wide | R17 | Checked on a laptop and a phone |
| T1.2 | Text size switch, high contrast, read-aloud button, no timers | R7g, R17a | Works on every page so far |
| T1.3 | Plain error and retry component, privacy note, no sign-in anywhere | R1, R2, R18 | A forced failure shows a kind message |
| T1.4 | Content check script: lists every fact without a source, every real brand name, and every line above reading age 11 | R5, R7d, R7e | Script runs in CI |

## Phase 2: Phish Pie Shop (days 5 to 11)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T2.1 | Write `content/messages.json`: 20+ messages in 4 levels. Each has the scam or safe label, the red flags, one UK comparison, one rule | R3, R5, R7, R7a to R7f | Owner reads and approves the words |
| T2.2 | Verify the helpline facts: 159, Action Fraud number, and any other real advice | R7c | Each has a source link in the JSON |
| T2.3 | Build the game page: fake shop scene, message cards, safe or scam buttons, kind feedback | R3, R4, R7f | Owner plays all 4 levels |
| T2.5 | Safety check: no real brand, logo or real contact detail in any message, and nothing in the app sends email, text or calls | R5, R6 | The content script (T1.4) passes, and a code search shows no send function |
| T2.4 | Level summary and "rule to remember" screen | R7c | Shown at the end of each level |

## Phase 3: Photo Check and cards (days 8 to 15)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T3.1 | Write `content/cards.json` for the 4 foods: facts, source, and scores for 5 traits (Taste, Heritage, Craft, Local pride, Rarity) | R11, R11d, R11g | Owner approves the scores |
| T3.2 | Postgres migration for the usage counters, and the one-statement check-and-count | R13, R21 | Test: 50 requests at once cannot beat the cap |
| T3.3 | Browser side: pick or take a photo, shrink to 1024 px JPEG, show progress | R11, R17b, R21a | Works for a 12 MB phone photo |
| T3.4 | Server route: check, count, call Nova 2 Lite with a fixed prompt that returns JSON only, ignore any other text, treat low confidence as "none", return a fixed card. Keep the photo in memory only: no storage, no logging of the image, Bedrock invocation logging off | R11, R11a to R11c, R12, R14, R21, R21d | Tested on 4 to 5 photos per food. Results in `docs/model-test.md` |
| T3.5 | Limits: 20 a day per visitor (hashed IP with a daily salt, read from the forwarded address header), 200 a day in total, friendly message at the limit | R13, R21 | Forced limit shows the message |
| T3.6 | Card page, collection on the device, and compare view | R11d to R11f | Owner collects 2 cards and compares them |
| T3.7 | "For fun, not an official ruling" note on the card and the page | R14 | Visible on both |

## Phase 4: Pie Trail (days 14 to 19)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T4.1 | Check the Swan's map point on a real map or on site. Fix stop 2. | R8 | Point confirmed |
| T4.2 | Write `content/stops.json` for the 6 stops with stories, sources and scam lessons | R8, R9, R7a to R7f | Owner approves |
| T4.3 | Map page with 6 markers and map credit | R8 | Shows on desktop and phone |
| T4.4 | "I'm here" button to unlock a lesson. Optional location check that stores nothing | R9, R10, R17c | Works with and without location allowed |

## Phase 5: Escape Room (days 18 to 24)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T5.1 | Write the room: 5+ puzzles, at least 3 teach a scam skill, one is the cattle market price guess. Cite local history sources | R15, R16 | Owner approves |
| T5.2 | Build the room page, hints, and finish screen | R15 | Owner finishes the room |

## Phase 6: Polish and proof (days 24 to 28)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T6.1 | Accessibility pass: keyboard, screen reader, contrast, text size | R17a | WCAG 2.2 AA check has no blockers |
| T6.2 | User test with June (one tester) | R7d | Findings are fixed or written down |
| T6.3 | README so a stranger can run the app, and a cost section | R19, R20 | A fresh clone runs by following it |
| T6.4 | Final proof: Agent Toolkit use, plan screenshot, app ID, budget screenshot | R23, RULE-01, RULE-02 | `docs/proof/` is complete |
| T6.5 | Load test: signed out, from outside the UK, with the AI scorer's likely path | R1 | Every page and feature works with no sign-in |

## Phase 7: Submit (days 28 to 29, by 12 Jan)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T7.1 | Video script in `docs/video-script.md` with June. The owner films it or makes it with AI. Under 3 min. Says the competition name aloud. No brands or copyrighted music | R24, RULE-06, RULE-07, RULE-10 | Owner approves the script |
| T7.2 | Record and upload the video to YouTube (public). Description starts with `#AWSAmplifyCompetition` | RULE-06, RULE-08, RULE-09 | The link works signed out |
| T7.3 | Write the article (500+ words) with every required part, the real cost, and links | R24, RULE-11, RULE-12 | Owner approves |
| T7.4 | Publish the article on Builder Center with the `#social-good` tag | RULE-03, RULE-11 | Article live |
| T7.5 | Submit the entry and keep the confirmation | All RULE-01 to RULE-13 | Confirmation saved |
| T7.6 | Check the ship gate: live URL, repo, video and article all open signed out | Ship gate | Checked on 12 Jan and again on 15 Jan |
| T7.7 | Keep it live to 15 Feb 2027. Check weekly, using `docs/resume.md` if it pauses | R22 | Weekly check noted |

## Phase 8: Scam Call Practice (added 2026-12-15)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T8.0 | Spike: one Nova Sonic call through AgentCore Runtime, started from a URL signed by an Amplify route. Measure the cost of a 3-minute call. Pick Plan A or Plan B (design section 11). Add the services to the register | R26, R42, R25 | A short voice call works from the live preview site, or Plan B is chosen with the reason written down |
| T8.1 | Write `content/calls.json`: 4+ calls (bank fraud team, grandchild, computer fix, tax refund), each with role, opening line, tactics, what a good answer looks like, lesson ids. Made-up brands only | R28, R5, R7a | Content check passes. Owner reads it |
| T8.2 | Agent code for the caller (Strands BidiAgent on AgentCore), with the digit-pattern guardrail and the 3-minute end. Deploy script with tag `project=melton-quest`, and a teardown script | R26, R29, R30 | Red-team test: 10 tries to make the caller ask for real details all fail. The guardrail fires on fake card digits |
| T8.3 | `/api/call/start`: limits (3 per visitor, 20 per day in total, lowered from 60 for the $25 budget: see `docs/call-spike.md`), signed URL. Reuses the `take_quota` counter (key `call`), no new migration | R35 | Forced limit shows the friendly message |
| T8.4 | Call page: safety notice, "Start the call", mic permission on press, captions, big "Hang up", text mode | R27, R30, R33, R34, R7g | Owner makes a call on a laptop and a phone |
| T8.5 | `/api/call/debrief` and the debrief screen | R31, R32 | A test call gets a sensible debrief. Nothing is stored (code check and logs) |

## Phase 9: Check My Message (added 2026-12-15)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T9.0 | Check the `vector` extension on Amplify Postgres. Migration for `lesson_embeddings` and the match function (service_role only). Seed script with Nova multimodal embeddings | R39 | Seeded rows on preview. A query for a known message returns its own lesson |
| T9.1 | `/api/check-message`: limits (20 / 200, own counter), Nova 2 Lite JSON prompt, embedding, match, help ids. Prompt test on 20+ example messages (scams and real ones, made up) in `docs/model-test-message.md` | R36, R38, R39, R40, R41 | Every scam example gets "Looks like a scam" or "Be careful". No real example gets "Looks like a scam" without a reason |
| T9.2 | Page: paste box, photo button, privacy warning, result with verdict, red flags, what to do now, "Play the matching lesson" | R36, R37, R38 | Owner checks a real text from their own phone |
| T9.3 | Privacy and safety check: nothing stored or logged, no link or number followed, non-message input handled | R37, R40 | Code review plus one test of each case |

## Phase 10: Join it up (added 2026-12-15)

| ID | Task | Reqs | Done when |
|---|---|---|---|
| T10.1 | Home page tiles and menu for the 2 new parts. Update `docs/architecture.md` diagrams, service register and `docs/costs.md` | R25, R42 | Diagrams match what runs |
| T10.2 | Add both parts to the video script and article outline | R24 | Script shows a practice call and a message check |

## Where the plan is tight

- Five Must parts in about four weeks. Phases 3 to 5 overlap by design.
- The owner has confirmed we will finish in time, so nothing is cut. The order above is the plan.
- Phase 0 is the biggest risk. Do it first, and stop if it fails.

## Decisions by the owner

1. Nothing is cut: all five parts will be done in time.
2. One user test, with June.
3. The owner films the video or makes it with AI.
4. Submit target 12 Jan 2027 is fine.
5. Use what Amplify provides wherever possible. Any service outside Amplify needs a reason and a rule check, recorded in the service register.
6. Add Scam Call Practice and Check My Message (2026-12-15).
