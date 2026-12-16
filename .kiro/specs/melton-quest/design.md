# Melton Quest: Design (DRAFT for review)

Covers requirements R1 to R24 in `requirements.md`. Rules are in `.kiro/steering/competition-rules.md`.

## 1. Approach

One Next.js web app on AWS Amplify (new "Gen 3"), region us-east-1, Basic (free) plan, personal account. Most content is fixed data in the repo, so the app is fast, cheap and works with no sign-in. Only the Photo Check calls AI.

## 2. Parts

```
Browser (laptop or phone)
  |
  |-- pages: Home, Shop, Trail, Room, Photo Check, Cards
  |        content = JSON files in the repo (messages, stops, puzzles, cards)
  |        progress = browser storage on the player's device
  |
  `-- POST /api/photo-check  (server route on Amplify hosting)
         1. check type and size (JPEG/PNG, 2 MB)
         2. check limits in Postgres (per visitor, per day)
         3. send photo to Bedrock (held in memory only)
         4. match answer to one of 4 foods, return the fixed card
```

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) | Amplify supports server rendering. One repo for pages and the API route. |
| Hosting | Amplify Basic plan, `production` environment | Required by RULE-02. The `preview` URL is not the final one. |
| Database | Amplify Postgres | Holds only the usage counters. No personal data. |
| AI | Bedrock, one image model | See section 4. |
| Map | MapLibre GL in the browser, with map tiles from Amazon Location Service (API key limited to our site address) | The new Amplify has no map feature. Its Postgres can hold map data (PostGIS), but it does not draw maps. Amazon Location Service is the AWS way to get tiles, and it adds another AWS service to the story. OpenStreetMap's own tile server is not meant for apps, so we do not use it. Credit the map data on the map. |
| Content | JSON in `content/` | Reviewable in a PR, no database needed. |
| Style | Tailwind, large type, high contrast | R17, R17a. |

## 3. Pages and requirements

| Page | What it does | Reqs |
|---|---|---|
| Home | Welcome, 4 parts, text size and read-aloud switch | R1, R2, R7g, R17 |
| Phish Pie Shop | 4 levels, 20+ messages. Mark each safe or scam. Kind feedback, red flags, UK comparison, one rule. | R3 to R7g |
| Pie Trail | Map with 6 real landmarks (section 3a). "I'm here" button. Optional location check, never stored. | R8 to R10 |
| Escape Room | One room, 5+ puzzles, 3+ teach a scam skill, one is the cattle market guess | R15, R16 |
| Photo Check | Pick or take a photo, get a card | R11 to R14 |
| Cards | The player's collection and compare view | R11d to R11f |

Safety rules for content: made-up brands, no real logos, no real scam sent (R5, R6). Facts and phone numbers carry a source in the JSON and are checked before release.

## 3a. Trail stops (real Melton Mowbray places, DRAFT)

Each stop is a real place with a scam lesson and a local fact. Stop names are plain text with no logos (R5). Map points come from OpenStreetMap (Nominatim) unless marked, and are checked on a real map before release.

| # | Stop | Map point (lat, lon) | Local story | Scam lesson idea |
|---|---|---|---|---|
| 1 | Ye Olde Pork Pie Shoppe (Dickinson & Morris), 10 Nottingham Street, LE13 1NW | 52.76529, -0.88746 | Baking pies since 1851. Mary Dickinson is credited with first raising the pastry on a wooden dolly. [Source](https://porkpie.co.uk/pages/our-story-timeline) | "Bank fraud team" phone call |
| 2 | The Swan Inn and its porch, south side of the Market Place | about 52.7644, -0.8865 (**approximate, not in OpenStreetMap**) | On 6 April 1837 the Marquess of Waterford painted the Swan Porch and the Thorpe End tollhouse red. [Source](https://royalmelton.com/wp-content/uploads/2021/04/Meltons-Royal-Mile-Walk.pdf) | Fake "pay a fee" texts |
| 3 | The Melton Cheeseboard, 8 Windsor Street, LE13 1BU | 52.76484, -0.88477 | Over 150 cheeses, many local. [Source](https://www.meltoncheeseboard.co.uk/) | Fake shop bargains |
| 4 | Melton Carnegie Museum, Thorpe End, LE13 1RB | 52.76464, -0.88089 | Former Carnegie library of 1905, a museum since 1977. [Source](https://www.meltonmuseum.org/uploads/melton-museum-visitor-leaflet.pdf?v=1598354077) | "Hi Mum" texts |
| 5 | Melton Mowbray Market, Scalford Road, LE13 1JY | 52.76768, -0.88868 | Sheep sold on Tuesdays and cattle on Wednesdays, at the livestock auction. [Source](https://meltonmowbraymarket.co.uk/) | Fake refunds and "too good to be true" offers |
| 6 | St Mary's Church | 52.7636, -0.8859 (from OS grid SK 75276 19029, [ULAS report](https://archaeologydataservice.ac.uk/catalogue/adsdata/arch-416-1/dissemination/pdf/universi1-502575_123020.pdf)) | The largest and "stateliest" parish church in Leicestershire. Most of it dates from the 13th to 15th centuries, with Norman windows at the base of the tower from about 1170. Closed for a 10-month refurbishment from 2017 ([BBC](https://www.bbc.com/news/uk-england-leicestershire-38483357)). [Wikipedia](https://en.wikipedia.org/wiki/St_Mary's_Church,_Melton_Mowbray) | Fake charity and church-fund appeals |

**Notes**
- The Market Place points (2 and 6) sit close together. The Market (5) is the furthest, about 400 m from the Market Place.
- Stop 2: the Swan is not in OpenStreetMap, so its point is a guess from the walk guide ("south side of the Market Place"). Check it on site or on a map before release. Sources call the 1837 building "the Swan Porch". The owner confirms it is the Swan Inn.
- Stop 5: the "I'm here" button works for desktop players (R10). Opening times are not shown, so we do not promise the market is open.
- Stop 6: some of its story needs the church's own page or a visit. Facts stay marked "to verify" until then.
- Photos of stops: only our own, or with an open licence.

## 4. Photo Check in detail

**Model choice (checked on 14 Dec 2026 with `list-foundation-models` in us-east-1, account access still to test).** Image-reading models that meet R21d:

| Model | Maker | Note |
|---|---|---|
| **Nova 2 Lite** (profile `us.amazon.nova-2-lite-v1:0`) | Amazon | **Chosen by the owner.** It reads images. It runs only through an inference profile. We use the `us.` profile (US regions only), not the `global.` one. |
| Nova Lite, Nova Pro | Amazon | Fallbacks only if Nova 2 Lite is not accurate enough, and only with the owner's yes |
| Llama 4 Scout / Maverick | Meta | Open weight fallback |
| Pixtral Large | Mistral | Open weight fallback |

DeepSeek has no image model here. Plan: test 4 to 5 sample photos per food on Nova 2 Lite (the owner's choice). Move to another model only if it fails, and only with the owner's yes. Result is saved in `docs/model-test.md` and used in the article.

**Flow**
1. The player can pick any photo their phone or computer makes, at any size. The picker accepts any image up to 30 MB. The browser shrinks it to 1024 px wide and turns it into a JPEG of about 200 KB before sending. The player does nothing. This is also cheaper for Bedrock.
2. The server route checks the shrunk JPEG (2 MB at most) and the limits. If a browser cannot read a photo format, the player sees a kind message and can try another photo.
3. The model gets a fixed prompt: pick one of the 4 food ids, or `none`, and return a confidence. It returns JSON only.
4. The server ignores any other text. It looks up the fixed card by id. The AI never writes scores or facts (R11g).
5. Confidence below a set value counts as `none` and shows the "I know these 4" reply (R11b).
6. The photo is never saved, so R12 holds by design. Nothing goes to storage or logs.

**Cost limits (R13, R21 to R21c)**
- Per visitor: 20 checks a day, by hashed IP address. Hash uses a daily-rotating salt, so we hold no lasting IP data.
- Whole app: 200 checks a day. At the limit, show a friendly "come back tomorrow" and the card examples.
- Counters live in Postgres. The check and the counter increment happen in one SQL statement, so two requests at once cannot beat the cap.
- Estimated cost: well under $1 a day at the cap with Nova 2 Lite. To confirm in the article after real use.
- Budgets (R21b, R21c): account alerts every $50 to $500, app alerts at $10 and $25, all by email. Alerts lag, so the daily cap is the real stop.
- No CAPTCHA (R21). Judges and the AI scorer can use everything.

**Risk: an open upload route can be abused.** The caps limit the cost to about the daily maximum. The route only accepts a shrunk JPEG of 2 MB at most, and never stores the file.

## 5. Privacy

- No sign-in, no accounts, no analytics that identify people.
- Browser storage holds the card collection and the text size. Nothing personal.
- Photos go to Bedrock in us-east-1 and are not kept. The README says so (photos leave the UK).
- A short privacy note on the Photo Check page.

## 6. Repo layout

```
app/                 pages and the API route
content/             messages.json, stops.json, puzzles.json, cards.json (with sources)
amplify/             amplify.jsonc, SQL migrations (usage counters)
docs/proof/          Agent Toolkit install and use (RULE-01)
docs/model-test.md   photo model test
docs/video-script.md, docs/article.md
.kiro/               steering rules and specs
LICENSE (Apache-2.0), README.md
```

## 7. Build order (if time runs short, cut from the bottom)

1. Spike (day 1): install the Amplify skill, deploy "hello" to `production`, call Bedrock from the server route, confirm the public URL works signed out.
2. Shell: layout, text size, read aloud, desktop and phone.
3. Phish Pie Shop (the core).
4. Photo Check and cards, with caps and budgets.
5. Pie Trail.
6. Escape Room.
7. Polish, README, accessibility check, proof, video, article.
8. Submit by 12 Jan 2027. Keep live to 15 Feb 2027.

You said all parts are Must, so the order only decides what is finished first. Photo Check is built early because it holds the biggest cost and AWS risk.

## 8. Unknowns to settle in the spike

1. Does the Amplify server route have an IAM role that can call Bedrock?
2. Does the account have access to Nova 2 Lite (the `us.` profile) from the Amplify server route?
3. Does the free plan keep the app live under judge traffic? What does "paused" look like, and how do we resume it (R22)?
4. Does `production` give a stable public URL?
5. Does Amplify's current storage gap (storage is on the roadmap) matter? Not for this design, since we store no files.

## 9. Decisions made by the owner

1. Card traits: Taste, Heritage, Craft, Local pride, Rarity.
2. Trail stops: the 6 in section 3a.
3. The video's main person is June (the owner's mum). She is the model for the game's player.
4. Atos ethics on the prize: closed.

## 10. Still to check
- Test photo upload on a real iPhone and a real Android phone, including large photos. (Open.)
- Check Amazon Location Service tile prices and the API key limits in the spike. (Open.)
- Accessibility (T6.1): axe on every page at 1440 and 390 px, Normal and Extra large text, plus a 44 px tap-target check: 0 violations after fixes. Keyboard walkthrough of Pie Shop level 1, Check a Message and the call page done in Chromium. Done, see `docs/qa-report.md`.
- Signed-out smoke test (T6.5): `scripts/smoke.mjs` run on the preview site. Done. The `/room` server HTML fix needs a redeploy before the script passes fully.
- Firefox checked. WebKit could not start on the test machine: not tested. (Open.)
- Still open: a real screen reader pass (VoiceOver, TalkBack), a listen to Read aloud on a real device, colour contrast of the Check a Message, Photo Check and live-call result screens, and the unverified items listed in `docs/qa-report.md`.

## 11. Scam Call Practice (added 2026-12-15)

**Hard limit found:** Amplify Hosting does not support WebSockets (a handshake gets `400`), and each request stops at 60 seconds (Amplify skill, `troubleshooting-runtime.md`). A live voice call needs both. So the live call needs one service outside Amplify.

**Plan A (live call):**

```
Browser (mic + speaker)
  | 1. POST /api/call/start  (Amplify server route: check limits in Postgres, sign a short-lived URL)
  | 2. WebSocket with the signed URL
  v
Amazon Bedrock AgentCore Runtime  (agent code: Strands BidiAgent)
  | two-way audio stream
  v
Amazon Nova Sonic (Nova 2.5 Sonic, or Nova 2 Sonic if 2.5 does not work)
```

- AgentCore Runtime is serverless: no cost while idle, billed per second while a call runs.
- The browser never gets AWS keys. The Amplify route signs a URL that works for one session and a short time.
- The caller's role, script and tactics come from `content/calls.json`, so they can be reviewed in a PR.
- Guardrail (R29): the system prompt forbids asking for real details. The agent also checks the speech-to-text of each player turn for digit patterns (card, PIN, code). On a match, it tells the model to stop the role and warn.
- At 3 minutes the agent ends the call politely (R30).

**Plan B (fallback, all inside Amplify):** a turn-by-turn call. The player holds a button to speak. The browser sends that short clip to an Amplify route, which opens one Nova Sonic stream, gets the caller's reply, and returns it, all under 60 seconds. Less natural, but no extra service.

The spike (T8.0) picks A or B.

**Debrief (R31):** when the call ends, the browser sends the transcript text to `/api/call/debrief`. Nova 2 Lite returns JSON: tactics used, what went well, one rule, lesson ids. Nothing is stored.

**Text mode (R33):** the same script, played with Nova 2 Lite over normal requests. No extra service.

**Limits (R35):** a second counter in the same Postgres function style as Photo Check, under a new key (`call:`), checked by `/api/call/start`.

## 12. Check My Message (added 2026-12-15)

```
Browser: paste text, or photo (shrunk in the browser like Photo Check)
  -> POST /api/check-message (Amplify server route)
       1. limits (counter key "msg:")
       2. Nova 2 Lite: read the message, return JSON {isMessage, verdict, redFlags[], summary}
       3. Nova multimodal embeddings: turn the summary into a vector
       4. Postgres (pgvector): closest lesson in lesson_embeddings
  <- {verdict, redFlags, helpIds, lessonId}
```

- **Inside Amplify:** pgvector runs in Amplify's own Postgres. A migration adds the `vector` extension (if it is on the allowlist; checked in T9.0), a `lesson_embeddings` table and a match function. Only the server (service_role) can use them.
- **Seeding:** a script makes one vector per Pie Shop message and writes them to the table. The lead runs it after each content change.
- **Safety (R37, R38, R40):** the model's answer must fit the JSON shape, or the route returns "Sorry, I could not read that". The route never follows links or numbers. "Looks OK" always says "but check". Nothing is stored or logged.

## 13. Unknowns for the new parts

1. Can an Amplify server route sign an AgentCore WebSocket URL, and which IAM action does it need? (T8.0)
2. Does Nova 2.5 Sonic work through AgentCore with a British voice? (T8.0)
3. Real cost per minute of a call, from the pricing page and one test. (T8.0)
4. Is `vector` on the Amplify Postgres extension allowlist? If not, a plan without it: compare vectors in the server code (29 lessons is small). (T9.0)
5. Which embedding size to use (Nova multimodal embeddings offer several). (T9.0)
