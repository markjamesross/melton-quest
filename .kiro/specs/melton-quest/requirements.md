# Melton Quest: Requirements (DRAFT for review)

Competition rules live in `.kiro/steering/competition-rules.md` (RULE-01 to RULE-13). Every requirement below must not break them.

## 1. Summary

Melton Quest is a web app that teaches scam safety while people walk a trail around Melton Mowbray. Tag: `#social-good` (education).

## 2. User

**June, 72, Melton Mowbray.** She uses a phone, is not very technical, and gets scam calls, texts and emails. She wants to spot scams without feeling silly.

## 2a. Audience focus

Every lesson, message and clue shall suit a UK person aged 60+. Plain words, familiar life, no jargon.

## 3. Parts

| Part | Role | Priority |
|---|---|---|
| The Pie Shop: Spot the Scam | Core game. Run a fake pie shop and handle scam messages. | Must |
| Pie Trail | Map trail of stops. Each stop unlocks a scam lesson. | Must |
| Photo Check | Photo a pie or Stilton. AI says if it matches the PGI rules. | Must |
| Escape Room | One room, local-history clues, with scam-spotting puzzles. | Must |
| Cattle Market guess | One clue inside the escape room. | Must |
| Scam Call Practice | A voice call with an AI "scammer". The player practises saying no and hanging up. | Must (added 2026-12-15) |
| Check My Message | Paste or photograph a real message. The app names its red flags and links the closest lesson. | Must (added 2026-12-15) |

## 4. Requirements (EARS style)

### Access
- R1. The app shall have no sign-in. Anyone can play at once. (RULE: ship gate)
- R2. The app shall collect no personal data.

### The Pie Shop: Spot the Scam
- R3. When a game starts, the app shall show a fake shop and a stream of messages (email, text, call script).
- R4. When a player marks a message safe or scam, the app shall say if they were right and why, in plain words.
- R5. The app shall use made-up brands only. No real banks, couriers, pie makers or logos.
- R6. The app shall never send a real scam message to anyone.
- R7. The app shall have at least 20 messages in 4 levels, with the red flags named for each.
- R7a. Every scam message shall copy a scam UK people 60+ really meet. Examples: a "bank fraud team" phone call, a parcel "missed delivery" text, a fake TV licence or HMRC email, a "Hi Mum" text, an energy bill refund, a fake grandchild in trouble, a fake BT or Microsoft computer fix.
- R7b. Every lesson shall give one everyday UK comparison. Examples: a cold caller at the door, a "No cold callers" sticker, a post office queue, a pub quiz, a church raffle, the Neighbourhood Watch, a bus pass.
- R7c. Every lesson shall end with one short rule to remember, such as "Stop. Hang up. Ring back on a number you know." Use the 159 service for bank calls, and Action Fraud 0300 123 2040 (to verify before build).
- R7d. The app shall use plain words at a reading age of about 11, with no tech terms. Where a term is needed (phishing), it shall be explained once in everyday words.
- R7e. The app shall use UK spelling, UK money and UK places (Melton, Leicester, the Post Office), and made-up brand names only.
- R7f. The app shall not mock or blame the player. A wrong answer gets a kind explanation.
- R7g. The app shall let the player choose bigger text and read aloud (browser voice), with no timers that rush the player.

### Pie Trail
- R8. The app shall show a map of 6 real Melton Mowbray landmarks, including Ye Olde Pork Pie Shoppe (Dickinson & Morris) and the place of the 1837 "paint the town red" story.
- R9. When a player is at a stop, the app shall unlock that stop's lesson. A "I'm here" button shall work without location sharing.
- R10. Where the player allows location, the app shall check distance. It shall not store the location.

### Photo Check
- R11. The app shall recognise these 4 foods from a photo (facts to be checked against official sources before build):
  1. Melton Mowbray pork pie (PGI: bow-sided, uncured grey meat, hand-raised)
  2. Blue Stilton (PDO: made only in Derbyshire, Leicestershire, Nottinghamshire)
  3. Melton Hunt Cake (local fruit cake, no legal protection)
  4. Red Leicester (orange hard cheese, no legal protection)
- R11a. When a player uploads a photo of one of the 4 foods, the app shall return the food's name, what to look for, and a Rural Capital of Food card.
- R11d. Each Rural Capital of Food card shall look like a Top Trumps card: a picture, the food's name, and scores out of 10 for 5 traits (to confirm in design): Taste, Heritage, Craft, Local pride and Rarity. Each food shall have different scores, with strengths and weaknesses.
- R11e. The app shall keep the player's cards in a collection on their own device (no sign-in). The player shall see which of the 4 they still need.
- R11f. Where a player has 2 cards, the app shall let them compare the cards, trait by trait, like Top Trumps.
- R11g. The card scores shall be fixed per food, written by us from cited facts. The AI shall not make them up. The card shall say they are for fun.
- R11b. Where the photo is not one of the 4 foods, the app shall say so and list the 4 it knows.
- R11c. The app shall only say "meets the rules" for PGI or PDO foods. For the other two it shall say what it looks like.
- R12. The app shall not keep uploaded photos. They are held in memory only and never stored or logged. (This is stricter than a 24-hour delete.)
- R13. The app shall stop photo checks when the daily limit is hit (20 a day per visitor, 200 a day in total) and show a friendly message.
- R14. The app shall say the check is for fun and not an official PGI ruling.

### Escape Room
- R15. The app shall offer one room with at least 5 puzzles. At least 3 teach a scam skill.
- R16. The app shall use local history clues from sources we can cite.

### Quality (judging: craft)
- R17. The app shall work on a laptop or desktop first (judges), and on a phone (June). The layout shall adapt to both, from 360 px to 1920 px wide.
- R17a. The app shall have large text and high contrast (WCAG 2.2 AA target) on all screen sizes.
- R17b. Where a device has no camera, the app shall let the player pick a photo file, so Photo Check works on a desktop.
- R17c. Where the player is on a desktop, the app shall show the trail map with an "I'm here" button, since there is no walking.
- R18. Where a call fails, the app shall show a clear message and a way to retry.
- R19. The repo shall have a README that lets a stranger run the app, and an Apache-2.0 licence.

### Cost and uptime
- R20. The app shall run on the Amplify free plan in the us-east-1 (N. Virginia) region.
- R21. The app shall have a cap of 200 AI calls a day in total, and 20 a day per visitor by hashed IP address. No sign-in and no CAPTCHA, so judges and the AI scorer can use it.
- R21a. The app shall accept any photo a phone or computer makes, of any size up to 30 MB. The browser shall shrink it before sending, and the server shall accept only a shrunk JPEG of 2 MB or less. The player shall not need to resize anything.
- R21b. The AWS account shall have account-wide budget alerts at $50, $100, $150, up to $500, in steps of $50, sent by email.
- R21c. The app's resources shall carry a cost tag `project=melton-quest`, with its own budget alert at $10 and $25.
- R21d. The app shall only call Bedrock models that AWS credits cover: Amazon models (Nova) or open-weight models (Llama, Mistral, DeepSeek). No Anthropic or other Marketplace models.
- R21e. The photo model shall read images. DeepSeek has no vision model, so the choice is Nova, Llama vision or Mistral vision (to verify in us-east-1 before design).
- R22. The app shall stay live until 15 Feb 2027. We shall write a resume step in case the plan pauses it.

### Proof for hand-in
- R23. The repo shall keep proof the Amplify skill in the AWS Agent Toolkit was installed and used (logs, screenshots) in `docs/proof/`.
- R24. The repo shall hold a script for the video (under 3 minutes, says the competition name aloud) and the article outline (500+ words, all items in RULE-09).

## 5. Out of scope
Sign-in, saved progress, payments, trail sponsors, native apps, real scam data, multiple rooms.

## 6. Decisions made by the owner
1. All parts are Must and nothing is cut. The owner confirmed we will finish in time.
2. Trail stops and card traits are settled (see `design.md`).
3. The video's main person is June.
4. Atos ethics on the prize: closed.

## 7. Next step
You approve or change this. Then I write `design.md` and `tasks.md`. Nothing is built before you approve those too.

### Architecture
- R25. The app shall use what Amplify provides (hosting, Postgres backend, Data API, auth if ever needed) wherever possible. A service outside Amplify shall be used only when Amplify cannot do the job, and only after checking it against the competition rules. Each such service shall be recorded, with the reason and the rule check, in the service register in `docs/architecture.md`. The repo shall also hold architecture diagrams of what we run and how we build it, including the use of the coding agent.

### Scam Call Practice (added 2026-12-15)
- R26. The app shall offer a practice phone call in the browser. An AI plays a scam caller by voice, using Amazon Nova Sonic. The player talks back using the microphone.
- R27. Before the call, the app shall say in plain words that this is practice, the caller is a computer, and the player must never say real card numbers, PINs, passwords or codes. The app shall ask for the microphone only when the player presses "Start the call".
- R28. The app shall offer at least 4 calls, each based on a Pie Shop scam: bank "fraud team", fake grandchild, computer fix, and tax refund. The calls shall use made-up names and brands only (R5).
- R29. The AI caller shall stay in its scam role and use pressure tactics, but shall never ask for or repeat a real-looking card number, PIN, password or code. Where the player says digits that look like one, the caller shall stop the role and give a short, kind warning.
- R30. The call shall end when the player presses a big "Hang up" button, or after at most 3 minutes. The app shall not show a countdown (R7g).
- R31. When the call ends, the app shall show a kind debrief: what the caller tried, what the player did well, one rule to remember, and links to the matching lessons.
- R32. The app shall not record or store call audio or transcripts. The transcript exists only in the browser during the call and in server memory while the debrief is made.
- R33. Where the device has no microphone, or the player prefers it, the app shall offer the same call by typing.
- R34. The app shall show what the caller says as captions on screen during the call.
- R35. Limits: 3 practice calls per visitor per day and 20 per day in total. A friendly message shows at the limit. (Lowered from 60 on 2026-12-15: the T8.0 spike measured $36 to $99 a month at 60 a day, over the $25 app budget alert; 20 a day is $12 to $33.)

### Check My Message (added 2026-12-15)
- R36. The app shall let the player paste the text of a message, or take or choose a photo of a letter, text or email they got.
- R37. Before sending, the app shall tell the player to leave out or cover personal details. The app shall not store the message, the photo, or the result.
- R38. The app shall give one of three plain answers: "Looks like a scam", "Be careful", or "Looks OK, but check". It shall list the red flags it found and say what to do now, using `content/help.json` (for example ring 159, forward texts to 7726). It shall never say a message is safe for certain.
- R39. The app shall find the closest Pie Shop lesson to the message, using vector search (Nova multimodal embeddings stored with pgvector in Amplify's Postgres), and offer to play it.
- R40. Where the input is not a message (for example a photo of a cat), the app shall say so kindly. The app shall never open links, ring numbers or visit sites found in a message.
- R41. Limits: 20 checks per visitor per day and 200 per day in total, counted apart from Photo Check.

### Cost for the new parts (added 2026-12-15)
- R42. Under expected use, monthly AI spend for Scam Call Practice and Check My Message shall stay within the app budget alerts ($10 and $25). Estimates and real costs go in `docs/costs.md`.
