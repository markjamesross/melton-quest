# Article outline (T10.2)

For AWS Builder Center. **500 words or more** (RULE-11). Covers every item in RULE-12 (a to g). Tag: `#social-good` (RULE-03). Word targets total about 1,100.

## 1. Overview and problem (RULE-12a, about 200 words)

- Who: June, 72, the owner's mum. Any UK person aged 60 or over.
- Problem: scams by text, email and phone. Cite the ONS figure: about 4.2 million fraud incidents in England and Wales in the year ending March 2025, 31% up, and 39% of first contacts by phone (re-read [the ONS page](https://www.ons.gov.uk/peoplepopulationandcommunity/crimeandjustice/articles/natureoffraudandcomputermisuseinenglandandwales/yearendingmarch2025) before publishing). Say plainly that it is all ages.
- What we built: Melton Quest, five parts: Pie Shop, Pie Trail, Escape Room, Photo Check, and the two newest, Practice Call and Check a Message.
- Why it matters: practice in a safe place, in plain words, with no sign-in and nothing stored.

## 2. How it works, with the architecture diagram (about 150 words)

- Use diagram 1 from `docs/architecture.md`.
- Amplify Hosting for the Next.js app and server routes. Amplify Postgres for usage counters and pgvector. Amazon Bedrock (Nova 2 Lite, Nova embeddings, Nova 2.5 Sonic) and AgentCore Runtime for the live call. Amazon Location for the map.
- How it was built: Kiro coding agent in KiroCrew, with the Amplify skill (diagram 2, proof in `docs/proof/`).

## 3. The "aha" moment (RULE-12b, about 150 words)

- To fill in with the real moment from the build log. Candidate: Amplify Hosting has no WebSockets, so the live call could not go through it. The answer was a signed 60-second URL from an Amplify route and the browser talking straight to AgentCore (`docs/call-spike.md`). It worked first time on the real stack with the British voice.
- Or: watching June hang up on the practice caller and say "I'll ring my bank".

## 4. Tip or resource for builders (RULE-12c, about 100 words)

- Candidate: sign the WebSocket URL on the server with SigV4 (`@smithy/signature-v4`, service `bedrock-agentcore`), keep it to 60 seconds, and let the Amplify environment role hold the permission. Show the 10-line idea, not the whole file.
- Link: the AgentCore WebSocket docs and the Amplify skill.

## 5. What we learned and what we would do differently (RULE-12d, about 200 words)

- Specs first, then small pull requests, then the owner tries each one.
- Measure costs early: the call spike showed a full-cap month could pass the $25 budget, so the daily total became an owner decision.
- Tune the prompt with a test set (`docs/model-test-message.md`: 33 cases, no scam called "ok").
- Messages the model summarises can still be wrong, so the page says so.
- Do differently: to fill in at the end (candidate: start the voice spike in week one, test on the Amplify preview earlier).

## 6. Cost of running the app (RULE-12e, about 150 words)

Use the real numbers from `docs/costs.md`, and update them with the bill before publishing.

| Item | Number |
|---|---|
| Amplify Basic plan | Free |
| Practice Call, one 3-minute call | About $0.020 measured, about $0.055 for a busy call |
| Practice Call, a few hundred calls during judging | $6 to $17 |
| Practice Call, month at 20 calls a day | $12 to $33 |
| Practice Call, month at the cap of 60 a day | $36 to $99 |
| Map tiles, about 2,000 views | About $2.40, up to $8 |
| Check My Message | Well under $1 a day at the cap with Nova 2 Lite |
| Budget alerts | $10 and $25 for the app, $50 steps to $500 for the account |

Add: what the real bill said, and how the daily caps keep it low.

## 7. Category (RULE-12f)

- `#social-good`. One sentence on why: protecting older people from fraud.

## 8. Links (RULE-12g)

- Live app: `<PLACEHOLDER: public Amplify URL>`
- Repo: `<PLACEHOLDER: https://github.com/markjamesross/melton-quest>`
- Video: `<PLACEHOLDER: YouTube URL>`
- Photo credits page: `<PLACEHOLDER: live URL>/credits`

## Checks before publishing

- [ ] 500 words or more (count it).
- [ ] Every RULE-12 item (a to g) has a heading above and is filled in.
- [ ] No placeholders left.
- [ ] Cost numbers match `docs/costs.md` and the real bill.
- [ ] The ONS figure is current and described as all ages.
