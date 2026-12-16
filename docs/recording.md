# Screen recordings for the demo video (T7.2)

Silent, clean screen-capture clips of the live app, for the owner to cut into the demo video (see `docs/video-script.md`). The clips are not kept in the repo: they are too big. Re-make them with one command.

## How to record

```bash
npm i --no-save playwright ffmpeg-static     # or use any Playwright install and any ffmpeg with libx264
npx playwright install chromium
FFMPEG=$(node -p "require('ffmpeg-static')") node scripts/record/record.mjs https://<site-address> <outDir>
```

- `<site-address>`: the site to record. The final clips were recorded from the live site `https://melton-quest.amplify.app`.
- `<outDir>`: where the mp4 files go. Keep it outside the repo.
- Optional: `ONLY=02-pie-shop,05-pie-trail` records only those clips. `PLAYWRIGHT_DIR=<folder>` points at a folder whose `node_modules` has Playwright. `ASSETS_DIR=<folder>` is where the downloaded food photos are kept.

How it works: Playwright drives a headless Chromium at 1440 x 810 with `recordVideo`, text size set to **Large**, and a drawn cursor (a ring) that glides to each button before it is clicked. ffmpeg trims the page load off the start and writes H.264 mp4 at 30 fps, no audio, capped at 25 s (clip 4 at 50 s). Every clip is a real run against the live site: real AI answers, no mocks or fixtures. A fresh browser is used for each clip, so no earlier progress shows (except clip 8, which reuses the two cards found by clip 7 and one extra photo check).

## Quotas used per full run

| Feature | Daily limit | Used by one run |
|---|---|---|
| Check a Message | shared AI budget | 1 check |
| Photo Check | 20 per visitor | 2 checks, each with the "Is this a pork pie?" confirm step answered "Yes, that is it" (pork pie, Blue Stilton) |
| Practice Call | 3 per visitor per day, 20 in total | 1 typed call (clip 4 only) |

Run clip 4 at most once a day, and only when the lead and the owner do not need their calls: `ONLY=04-practice-call-typed`.

## Photos used for Photo Check

Downloaded from Wikimedia Commons at run time, never committed:

- Pork pie: [-2021-11-10 Melton Mowbray pork pie, Trimingham, Norfolk.JPG](https://commons.wikimedia.org/wiki/File:-2021-11-10_Melton_Mowbray_pork_pie,_Trimingham,_Norfolk.JPG), CC BY-SA 4.0.
- Blue Stilton (only to give My Cards a second card, not shown being uploaded): [Blue Stilton cheese.jpg](https://commons.wikimedia.org/wiki/File:Blue_Stilton_cheese.jpg), Jon Sullivan, public domain.

The uploaded photo is not shown on screen in the clips, only the app's own card photo (credited on `/credits`). If the video shows the uploaded pork pie photo itself, credit it in `docs/evidence/asset-licences.md`.

Note: the Commons photos `Whole Melton Mowbray pork pie.png` and `Pork pie on plate.jpg` came back as "We could not match that photo" in a test, so the script uses the Trimingham photo.

## Shot list (final, recorded 16 Dec 2026 from the live site)

| # | File | Length | What it shows |
|---|---|---|---|
| 1 | `01-home.mp4` | 20.7 s | Home page: Market Place hero photo, welcome text, slow scroll down past the six game tiles (Pie Shop, Pie Trail, Escape Room, Photo Check, Check a Message, Practice Call), then back up. |
| 2 | `02-pie-shop.mp4` | 25.0 s | "The Pie Shop: Spot the Scam", Level 1. Three messages, each answered right, each with the kind feedback and the red flags. |
| 3 | `03-check-a-message.mp4` | 25.0 s | Check a Message. The made-up SwiftParcel text, "Check this message", "Looks like a scam", what we noticed, what to do (forward to 7726), "A lesson that fits". |
| 4 | `04-practice-call-typed.mp4` | 46.9 s | Practice Call, tax refund caller, typed mode: the cursor rests on "Start the call", then "Practise by typing instead", caller captions, two typed replies, hang up, the debrief ("What you did well", "What the caller tried", "One rule to remember"). One real call. |
| 5 | `05-pie-trail.mp4` | 18.5 s | Pie Trail: tap stop 1 on the map, the stop's detail (story, "I'm here") shows directly under the map without scrolling past the list, "I'm here", the safety tip "The small fee text". |
| 6 | `06-escape-room.mp4` | 25.0 s | Escape Room: Start, puzzle 1 (fake email address), puzzle 2 (three red flags in the letter), both solved. |
| 7 | `07-photo-check.mp4` | 25.0 s | Photo Check: choose a pork pie photo, "Is this a pork pie?" with "Yes, that is it" clicked, then "You found a card!" and the collector card with its scores. |
| 8 | `08-my-cards-compare.mp4` | 20.1 s | My Cards with two cards, then Compare two cards. |
| 9 | `09-photo-credits.mp4` | 16.4 s | Photo credits page, slow scroll. |

`melton-quest-silent-reference.mp4` (2:46.7, no audio) joins clips 1 to 7 in the order of `docs/video-script.md` with 0.3 s crossfades, clip 4 shown at 1.6x speed. Clips 8 and 9 are not in the script and are left out. `shot-list.txt` gives each clip's start time next to its narration line. The closing slide is not included: with it the video would run to about 3:05, so trim about 10 s when editing.

The combined file was made with ffmpeg `xfade` (fade, 0.3 s) over the seven clips; clip 4 uses `setpts=PTS/1.6`. If the confirm card does not appear in clip 7 (the AI is sure of the photo), the script fails on the "Yes, that is it" wait rather than recording a clip without it.

## Things seen while recording

- Pie Trail now shows the chosen stop under the map, so the earlier problem (story only visible at the foot of the page) is gone.
