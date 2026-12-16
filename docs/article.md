# Melton Quest: a scam-safety game for my mum, built on AWS Amplify

*Category: #social-good. Built for the AWS Amplify your Ideas Competition.*

## What I built, and why

My mum, June, is 72 and lives in Melton Mowbray. Like most people her age she gets texts about parcels she is not expecting, and calls from "the bank". She is not careless. She is polite, and scammers rely on that.

The numbers are large. The Office for National Statistics reports that the Crime Survey for England and Wales estimated [about 4.2 million incidents of fraud in the year ending March 2025](https://www.ons.gov.uk/peoplepopulationandcommunity/crimeandjustice/articles/natureoffraudandcomputermisuseinenglandandwales/yearendingmarch2025), up 31% on the year before. Where the fraudster made contact, the most common first method was a phone call (39%). That survey covers all ages. For older people, Age UK analysed an earlier survey (2017-18) and found [8% of people aged 65 and over reported being a fraud victim in the year, over 800,000 people](https://www.ageuk.org.uk/latest-press/articles/2019/july/older-person-becomes-fraud-victim-every-40-seconds/). Independent Age's research found [nearly 3 in 5 people over 65 had been targeted, with average losses of £4,000 per victim](https://www.independentage.org/policy-and-research/research-reports/hidden-cost-of-scams). The Age UK figure is older, so I quote it as it is.

Leaflets tell June what to do. They do not let her practise. So I built Melton Quest, a free game set in my home town. There is no sign-in and nothing about the player is kept.

- **The Pie Shop: Spot the Scam:** 29 made-up messages in four levels. Looks real, or looks like a scam? A kind explanation follows each answer.
- **Check a Message:** paste a text or upload a photo of one. Nova 2 Lite gives a plain verdict and the red flags, and vector search in Amplify's Postgres finds the closest lesson from the game.
- **Practice Call:** a computer plays a scam caller using Amazon Nova 2.5 Sonic. If you read out card digits, it stops the scam and warns you.
- **Pie Trail:** a map of six Melton stops. Tap a stop and its story, photo and safety tip appear under the map.
- **Escape Room:** six puzzles that turn the tips into a game.
- **Photo Check:** photograph a pork pie, Stilton, Red Leicester or fruit cake and get a collectable card. If the model is fairly sure, the card appears. If it is not sure, the page shows your photo and asks "Is this a pork pie?" (or the other food). You tap "Yes, that is it" or "No, try again". The photo is not stored.

## The aha moment

I planned the live call first, because it is the part that feels most like the real thing. Then I found that Amplify Hosting does not do WebSockets, and a two-way voice call needs one.

The answer came from the AWS docs. A Next.js route on Amplify signs a WebSocket URL that lasts 60 seconds. The browser then connects straight to a caller agent on Amazon Bedrock AgentCore Runtime, which streams audio to and from Nova 2.5 Sonic. Amplify still serves the app and holds the usage counters. In the spike I called that agent with a recorded voice, three minutes long, and the British voice (`amy`) answered. The player waits about two seconds for the call to connect, then replies come in around half a second to 1.4 seconds.

A smaller one: rate limits need a visitor id. The `X-Forwarded-For` header can be faked by the visitor, so the app reads the `CloudFront-Viewer-Address` header, which CloudFront sets. The counters sit in Postgres tables with row level security switched on and no grants for the browser, so only the server can touch them.

## A tip for other builders

Use the Amplify skill. I installed it with `aws agent-toolkit add-skill --skill-name aws-amplify --agent kiro` (output in `docs/proof/`). Its reference pages answered questions I would otherwise have guessed. One told me a custom integration needs the environment in full role-permissions mode. Another told me an Amplify backend that goes unused for seven days needs resuming, which I turned into a runbook in `docs/resume.md`.

For the call, the AgentCore guide "Get started with bidirectional streaming using WebSocket" describes the SigV4 pre-signed URL, and that was the whole trick. Signing happens on the server with `@smithy/signature-v4` and the service name `bedrock-agentcore`.

## How it was built, and what I would change

I worked in KiroCrew with the Kiro agent and the Amplify skill. I wrote requirements, design and tasks first and approved each before any code. After that, one pull request per task, with CI (lint, content check, tests, build) on each. Helper agents ran in parallel on separate branches, and I tried each finished part on a preview site before it counted.

What went wrong:

- The trail map was blank on the first preview. The console said "Worker failed to load". Turbopack does not bundle MapLibre's worker, so a postinstall step now copies it into `public/`.
- The CI build failed because the backend client was created as soon as the file loaded, and CI has no backend URL. It is now created on first use.
- A call test showed the caller warning "this is practice" twice, once by the model and once by my guardrail. The guardrail now waits and speaks only if the model did not.
- Nova can be wrong. In my test of 33 made-up messages for Check a Message, no scam was called "ok", but one summary called a surgery appointment a "hospital appointment". The page tells the reader the summary can get things wrong.

What I would do differently: start the voice spike in week one, not week two, and check the real cost earlier. The spike showed my first daily cap of 60 calls could pass my own $25 budget, so I cut it to 20.

I would also test Photo Check on real photos from the start. I only found the accuracy problem late, on the live site, when a plain photo of one small pork pie on a plate got "We could not match that photo". My first prompt knew only one kind of pork pie. Testing it on 44 openly licensed photos showed it missed most pork pies. I rewrote the prompt and added the "Is this a pork pie?" step. That is better, but not fixed: see the results below.

## What it costs to run

The app is on the Amplify Basic plan, which is free. At an allowance limit Amplify pauses the resource instead of billing. Amazon Bedrock, AgentCore and Amazon Location Service are billed separately. Prices below were read on 14 and 15 December 2026.

| Item | Cost |
|---|---|
| Amplify Basic plan (hosting and Postgres backend) | $0 |
| One 3-minute Practice Call | about $0.020 measured, about $0.055 if both sides talk the whole time (assumed) |
| A few hundred calls during judging | about $6 to $17 (estimate) |
| Practice Call for a month at the cap of 20 a day | about $13 to $34 (estimate) |
| Debrief after a call (Nova 2 Lite) | about $0.001 |
| Map tiles, about 2,000 views | about $2.40, up to $8 (assumed 30 to 100 tiles a view, not yet measured) |

Caps per day for the whole app: 20 calls, 200 photo checks and 200 message checks, with per-visitor limits as well. An AWS Budget warns at $10 and $25 for the app (one by tag, one by service, now including Bedrock AgentCore), and at $50 steps up to $500 for the account. The first real numbers, read on 16 December from AWS Budgets and Cost Explorer, are early and a small sample: almost no visitors yet, mostly my own building and testing.

| Item | USD, 1 to 16 December |
|---|---|
| Amazon Bedrock (Nova) | 3.83 |
| Amazon Bedrock AgentCore | 4.97 |
| Amazon Location Service | under 0.01 |
| App budget (tag `project=melton-quest`) | 0.02 of 25 |
| Services budget (Amplify, Bedrock, AgentCore, Location) | 3.84 of 25 before AgentCore was added to it, 8.81 of 25 after |

These are gross, before AWS credits. The figures cover my whole personal account, so they are an upper bound for the app. The services budget did not count AgentCore until 16 December, so it under-reported the call cost until then. The earlier forecast of 22.34 was a straight line from building week, made before AgentCore was added, and is not a judging forecast. The Check a Message cost per use is still not measured.

## Category: #social-good

Scams hurt confidence as well as money. Melton Quest is practice, in plain words, for people who may feel too old to learn this. I have not yet measured whether it changes what anyone does. I have tested the models, but not with real players. For Check a Message I used 33 made-up messages. For Photo Check I used 44 openly licensed photos from Wikimedia Commons: 31 of the four foods and 13 that must not win a card (a Cornish pasty, apple pies, cheddar, brie and others).

Photo Check is not perfect, and I want to say so plainly:

- Of 12 pork pie photos, 8 were accepted or sent to the "Is this a pork pie?" question. The other 4 were missed.
- Of 31 food photos, 25 were accepted or asked about, and 6 were still missed with "We could not match that photo". The misses include a halved Melton Mowbray pie, a heap of small pies and a fruit cake full of bright glacé cherries.
- Of the 13 photos that are not one of the four foods, 0 were given a card without a question. One cut Cornish pasty was asked about as a pork pie, and a player would tap "No".
- Because the model scored a cut pasty as highly as a real pork pie, every pork pie goes through the question, so it costs one extra tap.

The photo test set and every result are in `docs/model-test.md`. The model is not a food expert. When it is unsure it asks, and when it does not recognise the food it says so. Nothing is stored, and the player's own photo is only shown back to them on their own screen. My next step is to ask June, her friends and a local group to try it.

## Links

- Live app: [https://melton-quest.amplify.app](https://melton-quest.amplify.app)
- Code (Apache-2.0): https://github.com/markjamesross/melton-quest
- Demo video: {{VIDEO_URL}}
