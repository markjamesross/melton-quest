# Screen recordings for the demo video (T7.2)

Silent, clean screen-capture clips of the live app, for the owner to cut into the demo video (see `docs/video-script.md`). The clips are not kept in the repo: they are too big. Re-make them with one command.

## How to record

```bash
npm i --no-save playwright ffmpeg-static     # or use any Playwright install and any ffmpeg with libx264
npx playwright install chromium
FFMPEG=$(node -p "require('ffmpeg-static')") node scripts/record/record.mjs https://<site-address> <outDir>
```

- `<site-address>`: the site to record. First recorded from the preview site `https://preview-l4rb--melton-quest.amplify.app`; use the production address for the final cut.
- `<outDir>`: where the mp4 files go. Keep it outside the repo.
- Optional: `ONLY=02-pie-shop,05-pie-trail` records only those clips. `PLAYWRIGHT_DIR=<folder>` points at a folder whose `node_modules` has Playwright. `ASSETS_DIR=<folder>` is where the downloaded food photos are kept.

How it works: Playwright drives a headless Chromium at 1440 x 810 with `recordVideo`, text size set to **Large**, and a drawn cursor (a ring) that glides to each button before it is clicked. ffmpeg trims the page load off the start and writes H.264 mp4 at 30 fps, no audio, capped at 25 s. Every clip is a real run against the live site: real AI answers, no mocks or fixtures. A fresh browser is used for each clip, so no earlier progress shows (except clip 8, which reuses the two cards found by clip 7 and one extra photo check).

## Quotas used per full run

| Feature | Daily limit | Used by one run |
|---|---|---|
| Check a Message | shared AI budget | 1 check |
| Photo Check | 20 per visitor | 2 checks (pork pie, Blue Stilton) |
| Practice Call | 3 per visitor per day, 20 in total | 1 typed call (clip 4 only) |

Run clip 4 at most once a day, and only when the lead and the owner do not need their calls: `ONLY=04-practice-call-typed`.

## Photos used for Photo Check

Downloaded from Wikimedia Commons at run time, never committed:

- Pork pie: [-2021-11-10 Melton Mowbray pork pie, Trimingham, Norfolk.JPG](https://commons.wikimedia.org/wiki/File:-2021-11-10_Melton_Mowbray_pork_pie,_Trimingham,_Norfolk.JPG), CC BY-SA 4.0.
- Blue Stilton (only to give My Cards a second card, not shown being uploaded): [Blue Stilton cheese.jpg](https://commons.wikimedia.org/wiki/File:Blue_Stilton_cheese.jpg), Jon Sullivan, public domain.

The uploaded photo is not shown on screen in the clips, only the app's own card photo (credited on `/credits`). If the video shows the uploaded pork pie photo itself, credit it in `docs/evidence/asset-licences.md`.

Note: the Commons photos `Whole Melton Mowbray pork pie.png` and `Pork pie on plate.jpg` came back as "We could not match that photo" in a test, so the script uses the Trimingham photo.

## Shot list (recorded 16 Dec 2026 from the preview site)

| # | File | Length | What it shows |
|---|---|---|---|
| 1 | `01-home.mp4` | 20.7 s | Home page: Market Place hero photo, welcome text, slow scroll down past the six game tiles, then back up. |
| 2 | `02-pie-shop.mp4` | 25.0 s | Pie Shop, Level 1. Three messages (SwiftParcel text, tax refund email, man at the door), each answered right, each with the kind "That is right" feedback and the red flags. |
| 3 | `03-check-a-message.mp4` | 25.0 s | Check a Message. The made-up SwiftParcel text is pasted, "Check this message", answer "Looks like a scam", then "What we noticed" and "What to do now: forward scam texts to 7726". |
| 4 | `04-practice-call-typed.mp4` | not recorded yet | Practice Call, tax refund caller, typed mode: start, caller captions, two typed replies, hang up, debrief. The cursor pauses on "Start the call" first, to show voice mode is there; voice itself cannot be recorded in a headless browser, so the owner films a voice call on a real laptop. |
| 5 | `05-pie-trail.mp4` | 20.9 s | Pie Trail: intro and street photo, the map, tap stop 1 on the map, the Swan Porch story, "I'm here", the safety tip "The small fee text". |
| 6 | `06-escape-room.mp4` | 24.9 s | Escape Room: Start, puzzle 1 (pick the fake email address, solved, number 4), back to the room, puzzle 2 (pick the three red flags in the letter, solved). |
| 7 | `07-photo-check.mp4` | 22.9 s | Photo Check: "Take or choose a photo", a pork pie photo is chosen, "You found a card!" and the Top Trumps style card with its scores. |
| 8 | `08-my-cards-compare.mp4` | 20.2 s | My Cards with two cards (pork pie, Blue Stilton), then Compare two cards: both picked, the score table with the winner of each row. |
| 9 | `09-photo-credits.mp4` | 16.4 s | Photo credits page, slow scroll through the photo list with authors and licences. |

Total of the recorded clips: about 2 min 56 s of footage, about 32 MB.

## Things seen while recording

- Pie Trail at 1440 x 810: the map column stays fixed on screen and is taller than the screen, so the chosen stop's story and its "I'm here" button only come into view when you scroll to the foot of the page, past the whole list. The clip scrolls there. Worth a look on laptop-sized screens.
