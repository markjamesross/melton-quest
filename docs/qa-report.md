# QA report: accessibility, signed-out smoke test, judge's-eye review

Date: 2026-12-16. Tasks T6.1 and T6.5. Tested site: `https://preview-l4rb--melton-quest.amplify.app` (public, no sign-in). Fixes were checked on a local production build (`next build` then `next start`, no `AMPLIFY_BACKEND_URL`), because the preview was built before these fixes. The preview needs a redeploy to show them.

## How it was tested
- Headless Chromium (Playwright 1.66) with axe-core 4 (`@axe-core/playwright`, tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa, best-practice).
- Pages: `/`, `/shop` (start screen, level 1 question, after one answer), `/trail`, `/room`, `/photo-check`, `/cards`, `/check`, `/call`, `/credits`, `/privacy`.
- Widths 1440 and 390 px. Text size Normal and Extra large (Large was only checked for the text-size button, not run through axe).
- Extra checks in the same script: any button or link under 44 x 44 px, and sideways scrolling. These are the owner's 72-year-old tap-target rule, stricter than axe's 24 px.
- Script: `scripts/a11y-axe.mjs` (not in CI; install `playwright` and `@axe-core/playwright` with `--no-save` to run it).

## Violation counts (rows = page x width x text size x rule)

| Run | Serious/critical | Moderate | Notes |
|---|---|---|---|
| Preview site, axe only, before fixes | 3 | 12 | `/room` had a second `<main>` inside the layout `<main>` (3 landmark rules). `/trail` 390 px Extra large: map marker overlap and page scrolled sideways. `/credits` 390 px Extra large: page scrolled sideways. |
| Local build, axe + 44 px tap rule, before fixes | 191 | 0 | 188 tap targets under 44 px (photo credit links, "source", privacy links, phone links, site name and footer links), plus the 3 above. |
| Local build, after fixes | 0 | 0 | Same pages, widths and sizes. |

Known limit: the local build has no map (no map key), so the map markers were not drawn in the "after" run. The marker size was raised from 40 to 44 px in code. At 390 px Extra large two neighbouring markers can still sit close together on a real map. The stop list below the map does the same job, so this is minor and was not measured on a live map.

## What was fixed
- `components/Photo.tsx`, `app/credits/page.tsx`: licence and "Original photo" links are now at least 44 x 44 px, on their own line under the credit. "source" is now spelled "Original photo".
- `app/credits/page.tsx`: long text no longer pushes the page sideways at 390 px Extra large.
- `components/room/RoomGame.tsx`: nested `<main>` elements changed to `<div>`. With JavaScript off, `/room` showed only "Loading the room…". It now shows the title and intro (server rendered) and a short note that JavaScript is needed.
- `app/layout.tsx`: site name link and footer links at least 44 px tall.
- `app/photo-check/page.tsx`, `components/check/CheckMessage.tsx`, `components/shop/Feedback.tsx`: inline links ("privacy page", phone numbers) at least 44 px tall.
- `components/trail/Trail.tsx`: single-column grid on phones so long text cannot widen the page.
- `components/trail/TrailMap.tsx`: map markers 44 px.
- Keyboard focus was lost to the top of the page after: sending a message in Check a Message, a Photo Check result, choosing a call on the call page. Focus now moves to the answer, the new card, the error box or the new heading (`CheckMessage.tsx`, `ErrorMessage.tsx`, `photo-check/page.tsx`, `CallPage.tsx`).
- Read aloud added where a page had none and has readable text: Pie Shop start screen, Photo Check, Practice Call, Privacy.
- `app/page.tsx`: the home photo is now a banner, so the list of parts to play starts higher on a laptop screen.

## Keyboard-only walkthrough (Chromium, local build)
- Pie Shop level 1: Tab to "Level 1", Enter, then answer and Next with Tab and Enter through all 7 messages to "Level 1 finished". Focus moved to the message heading each time. Focus ring visible on every stop. No trap.
- Check a Message: Tab to the box, type, Tab to "Check this message", Enter. Before the fix focus fell to the page top after the answer; now it lands on the answer (or the error box).
- Practice Call: Tab to a call, Enter, focus now lands on the call's heading, then "Start the call", "Practise by typing instead", "Choose a different call". Tabbing past the last control reaches the footer and wraps to the skip link. No trap. The voice call itself was not started (needs a microphone and the paid voice service).
- Every page: Tab order has no control without a visible focus ring (checked on all 10 pages in Chromium and Firefox).

## Read aloud, text size, timers
- Text size buttons (Normal, Large, Extra large) are on every page and change the root size from 18 px to 26 px (checked on all 10 pages, Chromium and Firefox). The choice is kept in the browser.
- Read aloud was not testable by ear in headless Chromium (it has no voice). The button appears when the browser has speech, and starts and stops the browser voice. Pages with the button now: `/`, `/shop` (start, each message, feedback), `/trail` (each stop), `/room`, `/photo-check`, `/check` (answer), `/call` (page and debrief), `/privacy`. `/cards` and `/credits` have none (cards are pictures and numbers; credits is a list of links).
- No countdown, timer or moving clock is shown anywhere (R7g). The one timer in code is the 3 minute hard stop of the practice call (`MAX_CALL_MS`, R30). It is never shown. The call page tells the player "the call stops by itself after a few minutes".
- No `autoplay` attribute, no video, no audio element. The call plays sound only after the player presses "Start the call". The global style turns animations off for `prefers-reduced-motion`.

## Signed-out smoke test (T6.5)
`scripts/smoke.mjs <base-url>`: plain Node, no cookies, no sign-in, no dependencies. Run on the preview site on 2026-12-16 (before the fixes above were deployed): 51 passed, 1 failed.

| Check | Result |
|---|---|
| 10 pages return 200 | pass. Server time 34 to 188 ms each (home 188 ms cold, others 34 to 129 ms) |
| Credits page lists every image in `content/images.json` | pass (15 of 15) |
| Every image file loads (200, image type, not empty) | pass (15 of 15) |
| `/api/photo-check` with an empty body | 400, pass |
| `/api/check-message` with a made-up scam text | 200, verdict `scam`, pass |
| `/api/check-message` with a made-up friendly text | 200, verdict `ok`, pass |
| `/api/call/start` | 200, returns a `wss://` URL (not opened), `cache-control: no-store`, pass |
| `/maplibre/maplibre-gl-worker.mjs` | 200, 524,620 bytes, pass |
| Headers | `text/html`, no cookie set, no `x-powered-by`, `strict-transport-security: max-age=47304000`, pass |
| `/room` has an `<h1>` in the server HTML | **fail on the preview** (only "Loading the room…"). Fixed in this branch. |

The two check-message calls and one call/start use a little of the daily limits (20 per visitor per day for messages). Do not loop the script.

JavaScript off (Chromium with scripting disabled): `/`, `/shop`, `/trail`, `/photo-check`, `/cards`, `/check`, `/call`, `/credits`, `/privacy` show their headings and text. The game parts that need scripting (answering, the call, the map, photo upload) do not work, as expected. `/room` was the only blank page; fixed.

## Cross-browser
- Chromium: full run (axe, keyboard, 44 px, text size).
- Firefox (Playwright build): installed and ran the page walk on all 10 pages: no console errors, no failed requests, no broken images, no overflow, text size works, focus rings visible. axe was not run in Firefox.
- WebKit (Safari engine): installed but it cannot start on this machine (missing system libraries, needs `sudo`). **Not tested.** Safari on iPhone is untested apart from the owner's own use.

## Judge's-eye review
First 60 seconds at 1440 x 900, from the preview site:
1. Home loads in about 0.3 s (load event), about 1 s with all images. A big photo of the Melton Market Place, then "Welcome", one short paragraph, a "Read this aloud" button, then six cards for the parts. Before the banner change the part cards were below the first screen on a laptop; now they start higher.
2. Pie Shop: the start screen has a photo, a clear "Choose a level", and each level says what it is and whether it is finished. Level 1 is a message, then Real or Scam, then feedback with a rule to remember. Clear, kind, no timer.
3. Pie Trail: six stops with photos, a map if the key is set, "✓ Unlocked" and "Tap I'm here to unlock" labels.
4. Escape Room, Photo Check, Check a Message, Practice Call, My Cards all open with a heading and one sentence of what they do.
Page loads, all pages, preview, server response only: 34 to 188 ms. Nothing slow found. The largest file is the map worker (525 KB), loaded only on `/trail`.

Dead ends and confusing words (not all fixed; owner decision where marked):
- The old name "Phish Pie Shop" was a pun on "phishing" that a first-time judge might miss. It is now "The Pie Shop: Spot the Scam".
- Trail stops now carry "✓ Unlocked" or "Tap I'm here to unlock" (the "Locked" badge was removed). Not tested with a real first-time user.
- Photo Check and the call page need a camera or microphone. Judges on a desktop without one see a "choose a photo" file picker and a "Practise by typing instead" button. Both work. No dead end found.
- Check a Message and Photo Check depend on the live model. If the daily limit is used up the page says "come back tomorrow" and shows the Age UK number. A judge testing late could see this. Not a bug.
- No broken images (15 of 15 load). Every photo has its credit line.
- Footer says "Made for the AWS Amplify your Ideas competition". Fine.

## Facts marked unverified that players can see
`npm run check:content` warns about the `"verified": false` items. These reach the player screen:
- **Stop `swan-porch`** (Pie Trail, stop 1). The story is worded as "People say", which is fine. The fun fact ("When the old porch fell down in 1988, workers found traces of red paint on the back of the carved swan") is stated as plain fact. The map point is an estimate (about 10 m), and the access note honestly says "Not checked for steps or kerbs".
- **Stop `st-marys-church`** (stop 6). "The largest parish church in Leicestershire" and the 13th to 15th century dates are stated as plain fact. The street name "Church Street" comes from one walking guide. The access note honestly says "Specific step-free entrances not checked".
- **Card `melton-hunt-cake`**. The 1854 date and the hunting story are worded as claims ("Ye Olde Pork Pie Shoppe says", "is said to"). Fine. The 1 to 10 scores are labelled "Scores are for fun".
- **Help `help-tv-licence`**. The player sees the line "We have not yet checked the details of that page for this app." That is honest but odd for a player. Owner decision: check the Age UK page and set `verified`, or rephrase.
- **Help `help-safe-account`** (shown after the bank call and "safe account" messages). It says to ring 159. 159 is the real service from the Stop Scams UK page that is listed, but the pages read did not use the words "safe account". The same applies to the call `bank-safe-account`. Low risk, still flagged.
- **Call `pension-investment`**. Age UK pension pages were not read.
- **All messages in `content/messages.json` and puzzles in `content/puzzles.json`** have `"verified": false`. They are made-up scam examples, not facts about the world. The advice rules in them come from Take Five, NCSC and Age UK pages that are listed as sources.
The UI never shows the `unverified` lists or `unverifiedNote` text. Items marked verified with a note (Blue Stilton, Red Leicester) are already worded with care ("a handful", "no date is stated").

## Minor, not fixed
- Map markers at 390 px Extra large can sit close together on the real map; the list below does the same job.
- axe was run in Chromium only.
- Real screen reader (VoiceOver, NVDA, TalkBack) was not used. The live regions (`aria-live="polite"`) and focus moves were checked in code and by focus tracking only.
- Colour contrast was checked by axe on every page state it could reach signed out. Result screens of Check a Message, Photo Check and the live call need the paid services and were not run through axe in this pass.

## Follow-up (2026-12-16): facts, name, badge, licence
Facts checked by reading the pages on 2026-12-16:

| Item | Result | Source |
|---|---|---|
| Stop `swan-porch`: red paint found on the back of the carved swan in 1988 | Verified. The article says the paint was found when the old Swan Porch fell down. Wording kept, now "traces of red paint were found". | https://en.wikipedia.org/wiki/Henry_Beresford,_3rd_Marquess_of_Waterford |
| Stop `st-marys-church`: largest parish church in Leicestershire; 13th to 15th century; Norman windows from 1170; 2017 work | Verified. | https://en.wikipedia.org/wiki/St_Mary's_Church,_Melton_Mowbray |
| Stop `st-marys-church`: street name | Verified as Church Street, Melton Mowbray, LE13 0PN. Postcode added to the address. | OpenStreetMap way 73451393 via Nominatim: https://www.openstreetmap.org/way/73451393 |
| Help `help-tv-licence` | Rewritten from the page text (scam channels, genuine sender addresses, report to report@phishing.gov.uk, 159) and set `verified: true`. The "have not yet checked" line is gone. | https://www.ageuk.org.uk/information-advice/money-legal/scams-fraud/tv-licence-scams/ |
| Help `help-safe-account`, call `bank-safe-account`, message `safe-account-text` | No page read uses the words "safe account" (Age UK phone scams, FCA, Stop Scams UK, Citizens Advice, NCSC; Which?, MoneyHelper, UK Finance and Take Five did not return readable text). The claim "your bank will never ask you to move money" was therefore **reworded**. The help item now says what Age UK does say (your bank would never ask for your PIN or send a courier; hang up, pause, ring 159 or the number on your bank card) and is `verified: true` on that basis. The call stays `verified: false` with a note. | https://www.ageuk.org.uk/information-advice/money-legal/scams-fraud/phone-scams/ |

Other changes: `package.json` has `"license": "Apache-2.0"` (matches `LICENSE`). The player-facing name is now "The Pie Shop: Spot the Scam" (page title and heading; ids, routes and the "Pie Shop" nav label are unchanged). The trail badge reads "✓ Unlocked" or "Tap I'm here to unlock", so it does not rely on colour. README and spec files now use the new name.

## Update, 2026-12-16 (final docs pass)

This report was written before three changes, and its checks were not repeated for them: the Photo Check confirm step ("Is this a pork pie?", "Yes, that is it", "No, try again"), the stop details shown under the Pie Trail map, and the production deploy at https://melton-quest.amplify.app. Photo accuracy was found late, by testing on the live site. The new numbers are in [`model-test.md`](model-test.md): 6 of 31 food photos are still missed, and 0 of 13 other photos won a card without a question. The confirm screen has not been run through axe. All pages returned HTTP 200 on production on 2026-12-16 (checked with curl).
