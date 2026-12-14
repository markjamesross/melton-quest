# Melton Quest: Requirements (DRAFT for review)

Competition rules live in `.kiro/steering/competition-rules.md` (RULE-01 to RULE-13). Every requirement below must not break them.

## 1. Summary

Melton Quest is a web app that teaches scam safety while people walk a trail around Melton Mowbray. Tag: `#social-good` (education).

## 2. User

**Jean, 72, Melton Mowbray.** She uses a phone, is not very technical, and gets scam calls, texts and emails. She wants to spot scams without feeling silly.

Second user: **a trail sponsor** (a local shop) who adds a stop. Out of scope for the first build except a fixed list of stops.

## 3. Parts

| Part | Role | Priority |
|---|---|---|
| Phish Pie Shop | Core game. Run a fake pie shop and handle scam messages. | Must |
| Pie Trail | Map trail of stops. Each stop unlocks a scam lesson. | Must |
| Photo Check | Photo a pie or Stilton. AI says if it matches the PGI rules. | Should |
| Escape Room | One room, local-history clues, with scam-spotting puzzles. | Should |
| Cattle Market guess | One clue inside the escape room only. | Could |

## 4. Requirements (EARS style)

### Accounts and access
- R1. The app shall let a visitor play without signing in. (RULE: ship gate)
- R2. Where a player signs in, the app shall save progress and a score.
- R3. The app shall keep personal data to an email address for sign-in and nothing else.

### Phish Pie Shop
- R4. When a game starts, the app shall show a fake shop and a stream of messages (email, text, call script).
- R5. When a player marks a message safe or scam, the app shall say if they were right and why, in plain words.
- R6. The app shall use made-up brands only. No real banks, couriers, pie makers or logos.
- R7. The app shall never send a real scam message to anyone.
- R8. The app shall have at least 20 messages in 4 levels, with the red flags named for each.

### Pie Trail
- R9. The app shall show a map of at least 6 stops in Melton Mowbray.
- R10. When a player is at a stop, the app shall unlock that stop's lesson. A "I'm here" button shall work without location sharing.
- R11. Where the player allows location, the app shall check distance. It shall not store the location.

### Photo Check
- R12. When a player uploads a photo, the app shall return a result and a pie card.
- R13. The app shall delete uploaded photos within 24 hours.
- R14. The app shall stop photo checks when a daily spend cap is hit and show a friendly message.
- R15. The app shall say the check is for fun and not an official PGI ruling.

### Escape Room
- R16. The app shall offer one room with at least 5 puzzles. At least 3 teach a scam skill.
- R17. The app shall use local history clues from sources we can cite.

### Quality (judging: craft)
- R18. The app shall work on a phone, with large text and high contrast (WCAG 2.2 AA target).
- R19. Where a call fails, the app shall show a clear message and a way to retry.
- R20. The repo shall have a README that lets a stranger run the app, and an Apache-2.0 licence.

### Cost and uptime
- R21. The app shall run on the Amplify free plan in the London region.
- R22. The app shall have a spend cap on AI calls and an alarm before the free plan limit.
- R23. The app shall stay live until 15 Feb 2027. We shall write a resume step in case the plan pauses it.

### Proof for hand-in
- R24. The repo shall keep proof the Amplify skill in the AWS Agent Toolkit was installed and used (logs, screenshots) in `docs/proof/`.
- R25. The repo shall hold a script for the video (under 3 minutes, says the competition name aloud) and the article outline (500+ words, all items in RULE-09).

## 5. Out of scope
Payments, sponsor sign-up, native apps, real scam data, multiple rooms.

## 6. Open questions for you
1. Photo Check: keep it in the first build, or cut it if time is short?
2. Trail stops: do you want to pick the 6 stops, or should I draft them from public sources?
3. Do you want the player to be Jean-style (older adults) in the video, or a family member helping her?
4. Atos ethics check on the prize: done yet?

## 7. Next step
You approve or change this. Then I write `design.md` and `tasks.md`. Nothing is built before you approve those too.
