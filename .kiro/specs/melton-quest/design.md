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
| Map | MapLibre with OpenStreetMap tiles | Free, no key. Credit OpenStreetMap on the map. |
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

Each stop is a real place, with a scam lesson and a local fact. Facts, opening times and map points (latitude and longitude) are checked against the source before release. Stop names are used as plain text, with no logos (R5).

| # | Stop | Local story | Scam lesson idea | Source |
|---|---|---|---|---|
| 1 | Ye Olde Pork Pie Shoppe (Dickinson & Morris) | Made pies here since 1851, the oldest remaining Melton pork pie bakery | "Bank fraud team" phone call: ring back on a number you know | [porkpie.co.uk](https://porkpie.co.uk/pages/our-story-timeline) |
| 2 | The Swan pub, with its porch (and the Thorpe End tollgate nearby) | The 1837 night the Marquess of Waterford painted the town red | Fake "pay a fee at the gate" texts, such as missed parcel fees | [Royal Melton walk](https://royalmelton.com/wp-content/uploads/2021/04/Meltons-Royal-Mile-Walk.pdf) |
| 3 | The Melton Cheeseboard | Over 150 cheeses, many local | Fake shop and online "bargain" ads | [meltoncheeseboard.co.uk](https://www.meltoncheeseboard.co.uk/) |
| 4 | Melton Carnegie Museum | Former library from 1905, now the town museum | "Hi Mum" and fake grandchild texts | [meltonmuseum.org](https://www.meltonmuseum.org/) |
| 5 | Melton Mowbray Market (Scalford Road) | Livestock sales on Tuesdays and Wednesdays. Home of the price-guess clue. | Fake "refund" and "too good to be true" offers | [meltonmowbraymarket.co.uk](https://meltonmowbraymarket.co.uk/) |
| 6 | St Mary's Church | The town's great parish church (to research) | Fake charity and church-fund appeals | to add |

**To settle before build**
1. Confirm the Swan's address and map point, and that its porch is the one in the 1837 story (sources say "the Swan Porch"). Owner confirms the pub is called The Swan.
2. Walking order and distances. The Market on Scalford Road may be a longer walk than the rest. We can keep it as a stop with the desktop "I'm here" button.
3. Photos of stops: only ones we take ourselves or with an open licence.

## 4. Photo Check in detail

**Model choice (checked on 14 Dec 2026 with `list-foundation-models` in us-east-1, account access still to test).** Image-reading models that meet R21d:

| Model | Maker | Note |
|---|---|---|
| Nova Lite (`amazon.nova-lite-v1:0`) | Amazon | Cheapest. First choice. |
| Nova 2 Lite, Nova Pro | Amazon | Fallbacks if Lite is not accurate enough |
| Llama 4 Scout / Maverick | Meta | Open weight fallback |
| Pixtral Large | Mistral | Open weight fallback |

DeepSeek has no image model here. Plan: test 4 to 5 sample photos per food on Nova Lite first, and move up only if it fails. Result is saved in `docs/model-test.md` and used in the article.

**Flow**
1. The browser shrinks the photo to 1024 px wide before sending, so it is small and cheap.
2. The server route checks type, size and limits.
3. The model gets a fixed prompt: pick one of the 4 food ids, or `none`, and return a confidence. It returns JSON only.
4. The server ignores any other text. It looks up the fixed card by id. The AI never writes scores or facts (R11g).
5. Confidence below a set value counts as `none` and shows the "I know these 4" reply (R11b).
6. The photo is never saved, so R12 holds by design. Nothing goes to storage or logs.

**Cost limits (R13, R21 to R21c)**
- Per visitor: 20 checks a day, by hashed IP address. Hash uses a daily-rotating salt, so we hold no lasting IP data.
- Whole app: 200 checks a day. At the limit, show a friendly "come back tomorrow" and the card examples.
- Counters live in Postgres. The check and the counter increment happen in one SQL statement, so two requests at once cannot beat the cap.
- Estimated cost: well under $1 a day at the cap with Nova Lite. To confirm in the article after real use.
- Budgets (R21b, R21c): account alerts every $50 to $500, app alerts at $10 and $25, all by email. Alerts lag, so the daily cap is the real stop.
- No CAPTCHA (R21). Judges and the AI scorer can use everything.

**Risk: an open upload route can be abused.** The caps limit the cost to about the daily maximum. The route only accepts the 4 allowed types and 2 MB, and never stores the file.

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
2. Does the account have access to Nova Lite in us-east-1?
3. Does the free plan keep the app live under judge traffic? What does "paused" look like, and how do we resume it (R22)?
4. Does `production` give a stable public URL?
5. Does Amplify's current storage gap (storage is on the roadmap) matter? Not for this design, since we store no files.

## 9. Open questions for you

1. Are the 5 traits right: Taste, Heritage, Craft, Local pride, Rarity?
2. Do you want to pick the 6 trail stops, or should I draft them from public sources?
3. Should the video show Jean, or a family member helping her?
