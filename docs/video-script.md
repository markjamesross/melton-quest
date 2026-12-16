# Demo video script (final)

Length: **2:44 planned**, hard limit 3:00 (RULE-06). Judges may stop at 3:00.
Host: YouTube, public (RULE-09). Description starts with `#AWSAmplifyCompetition` (RULE-08), text in `docs/video-description.txt`.
Format: screen recording of the production app, https://melton-quest.amplify.app, at 1440 px wide, captions on for the whole video. The clips are re-recorded on production (the first clips came from the preview site), using `docs/recording.md`.
Pace: about 130 words a minute. The narration below is 322 words, which is about 2:29 at 130 words a minute (counted again on 16 December after the Photo Check and Pie Trail changes). The other 15 seconds are pauses and screen time, so the planned 2:44 stays under 2:50 and well under the 3:00 limit.

## Rules for the recording (RULE-10)

- **No music**, or only a CC0 track listed in `docs/evidence/asset-licences.md`. Default: no music.
- No logos and no third-party brand names, in speech or on screen, except AWS service names. Messages on screen use only the made-up brands in the game (for example "SwiftParcel").
- Photos are the ones on the app's `/credits` page. No personal details on screen.
- Voice: the owner's own voice. If an AI voice plays June or the caller, say so in the description (the description already carries a line for it). In the practice call the caller is the app's own AI voice, which the description discloses.

## The one figure (fetched 16 Dec 2026, still correct)

Office for National Statistics, [Nature of fraud and computer misuse in England and Wales: year ending March 2025](https://www.ons.gov.uk/peoplepopulationandcommunity/crimeandjustice/articles/natureoffraudandcomputermisuseinenglandandwales/yearendingmarch2025): the Crime Survey for England and Wales estimated **around 4.2 million incidents of fraud**, up 31%. Where the offender made contact, the most common first method was a **telephone call (39%)**.
Care: all ages, England and Wales. The script says "people in England and Wales" and "when scammers made contact". It does not say older people lost this. Re-read the page on the recording day.

## Script

| Time | On screen (1440 px recording) | Narration, word for word |
|---|---|---|
| 0:00 to 0:18 | Hero of the live home page: Melton Market Place photo, title "Melton Quest". Caption: "About 4.2 million fraud incidents a year in England and Wales. Source: ONS, year ending March 2025." | "My mum, June, is seventy-two. Last year the Office for National Statistics estimated about four point two million cases of fraud in England and Wales. When scammers made contact, the most common first move was a phone call. Scams like these find people like June." |
| 0:18 to 0:32 | Same hero, scroll slowly down the picture tiles. | "So I built Melton Quest, a free scam-safety game set in my home town, Melton Mowbray. It is my entry for the AWS Amplify your Ideas Competition, in the social good category." |
| 0:32 to 0:50 | "The Pie Shop: Spot the Scam" (menu: Pie Shop), level 1. Show a message, press "Looks like a scam", then "That is right", the kind explanation and the red flags. | "In the Pie Shop, she practises on made-up messages. Real, or scam? A wrong answer is never a telling-off. She gets a kind explanation and the warning signs." |
| 0:50 to 1:12 | Check a Message. Paste the made-up text "SwiftParcel: your parcel is held, pay one pound forty-five". Result: scam, red flags, "Forward texts to 7726". Press "Check this message", then "Play the matching lesson". | "When a real text arrives, she pastes it into Check a Message. She gets a plain answer, the red flags, and what to do. Amazon Nova reads it. Vector search in Amplify's Postgres finds the closest lesson. Nothing she pastes is kept." |
| 1:12 to 1:42 | Practice Call. Choose a call, press "Start the call". Captions appear as the caller speaks. Say "Which bank are you from?", then read out a made-up card number. The kind warning appears. Press "Hang up". Debrief page. | "The practice call is the heart of it. An AI plays a scam caller, using Amazon Nova Sonic, running on Amazon Bedrock AgentCore. It pressures her, like the real thing. If she reads out card digits, it stops and warns her. When she hangs up, she gets a kind debrief and one rule to remember. Nothing is recorded." |
| 1:42 to 1:56 | Pie Trail: the map, click a stop. The stop details open under the map (St Mary's church photo, story, safety tip), then "I'm here" unlocks it. | "The Pie Trail is a map of real Melton places. Pick a stop, and its story and a safety tip appear under the map." |
| 1:56 to 2:08 | Escape Room: a puzzle with the fake-sender clue, then the safe opening. | "The Escape Room turns those tips into puzzles, with no timer and no rush." |
| 2:08 to 2:26 | Photo Check: press "Take or choose a photo" and pick a pork pie photo. The page shows the photo and asks "Is this a pork pie?". Tap "Yes, that is it". "You found a card!" with the pork pie card. | "Photo Check turns a photo of a pork pie into a collectable card. If it is not sure, it asks you first. You tap yes, and the card is yours. It does miss some foods, and it never keeps your photo." |
| 2:26 to 2:44 | Closing slide, plain text, no logos: "AWS Amplify Hosting and Postgres (free Basic plan). Amazon Bedrock: Nova. Bedrock AgentCore Runtime. Amazon Location Service." Then the site address, melton-quest.amplify.app, "Open source, Apache-2.0" and "Photos: see /credits". | "It runs on AWS Amplify's free plan, with Amazon Bedrock doing the language and the voice. It costs pennies a call. No sign-in, no adverts, and nothing about you is kept. Try it at the address on screen." |

Beats with more words (0:00, 1:12 and 2:08) are read a little faster than 130 a minute. Time the read-through before recording.

## Checks before upload

- [ ] The words "AWS Amplify your Ideas Competition" are spoken aloud (RULE-07). The line is in the 0:18 to 0:32 beat.
- [ ] Length under 3:00 on the uploaded file (read it on YouTube).
- [ ] Description starts with `#AWSAmplifyCompetition` and is public (RULE-08, RULE-09).
- [ ] No third-party logos, brand names or music on screen or in speech. AWS service names only.
- [ ] No real personal details on screen. Only made-up messages and a made-up card number.
- [ ] Captions on for the whole video.
- [ ] The ONS figure is re-read on the recording day.
- [ ] "Costs pennies a call": measured about $0.020 for a 3-minute practice call (`docs/call-spike.md`). Keep the line only if that still holds.
