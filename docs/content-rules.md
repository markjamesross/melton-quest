# Content rules and the content check

`npm run check:content` runs `scripts/check-content.mjs` over every `content/*.json` (or a folder passed as the first argument). If `content/` is missing or has no JSON files it passes with a note. It runs in CI after lint, together with `npm test` (`node:test`, single-threaded, fixtures in `scripts/fixtures/`).

## Fails (exit 1)
- An object with a `sources` key where `sources` is empty or not an array.
- An object with `sources` but no boolean `verified` next to it.
- A real brand name in player-facing text. The list is `scripts/banned-brands.json` (banks, couriers, energy, telecoms, tech). Matching is whole-word and case-sensitive, so "sky" is fine and "Sky" is not.
- A government name (`HMRC`, `TV Licensing`, also in `banned-brands.json`) in player-facing text, except in a field called `lesson`. An `impersonates` field is not player-facing text, so it is never checked. Do not use these names as a sender name or in a message body.
- A US spelling: color, favorite, center, realize, organize (and endings s, d, ing, r). "check" and "cheque" are ambiguous and not checked.

## Warns (exit stays 0)
- Count of items with `"verified": false`.
- A sentence longer than 20 words.
- A word with more than 4 syllables. This is a rough reading-age heuristic: vowel groups, minus silent endings. It can be wrong, so treat it as a prompt to reread.

## Player-facing fields
Any string value (or array of strings) under these keys: `text`, `body`, `title`, `lesson`, `comparison`, `rule`, `hint`, `clue`, `story`, `question`, `answer`, `explanation`, `feedback`, `name`.

The brand and government checks apply only to `messages.json`, `puzzles.json`, and `cards.json` (all fields except `name`). Other files, such as trail stops, may use real Melton place names. Spelling and reading-age checks apply to every file.
