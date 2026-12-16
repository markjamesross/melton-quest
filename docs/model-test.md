# Photo Check model test (T3.4)

Model: Nova 2 Lite (`us.amazon.nova-2-lite-v1:0`), us-east-1, temperature 0, via
`aws bedrock-runtime converse`. The prompt is `PHOTO_PROMPT` in `lib/ai.ts`. The decision
(award, ask, or "none") is `decide()` in `lib/photoDecide.ts`, shared by the route and the test script.

Re-run it with `scripts/photo-eval.mjs`:

```
node scripts/photo-eval.mjs fetch     # downloads the photos into .photo-eval/ (git-ignored)
node scripts/photo-eval.mjs run       # one model call per photo, then prints the table
```

Replies are cached by prompt, so changing a threshold costs nothing. The photo list, with Commons
links and licences, is `scripts/fixtures/photo-set.json`. The photos are not in git.

## Why this was re-tested (2026-12-16)

On the live site, the Commons photo "Pork pie on plate" (one small pie on a white plate) gave
"We could not match that photo". The test below shows why: the old prompt answered "none" at 0.9
for 8 of 12 pork pie photos. It only knew one kind of pork pie.

## Test set

44 openly licensed photos from Wikimedia Commons, at Commons' 1024 px size (or smaller if the
original is smaller):

- 31 food photos: pork pie 12 (including the live-site photo, Melton Mowbray bow-sided pies, plain
  shop pies, cut pies and a pile of small pies), Blue Stilton 6, Red Leicester 6, fruit cake 7.
  Commons has no photo of Melton Hunt Cake itself, so fruit cakes stand in for it.
- 13 photos that must not win a card: Cornish pasty (whole and cut), two apple pies, a cranberry-topped
  picnic pie, two cheddars, two bries, a Victoria sponge, Stilton puff pastry pockets, a roast beef
  sandwich and a church window.

Two photos were dropped after the first run because they did not show one clear food: a market stall
of pork pies and sausage rolls (it has both), and a Dundee cake (a fruit cake, so it could fairly count
either way).

## Result

| | Before | After |
|---|---|---|
| Food photos given the card straight away | 21 of 31 | 17 of 31 |
| Food photos sent to "Is this a ...?" | 0 | 8 (all pork pies) |
| **Food photos accepted or asked about** | **21 of 31** | **25 of 31** |
| Food photos missed ("could not match") | 10 | 6 |
| Pork pie: accepted or asked about | 4 of 12 | 8 of 12 |
| Other photos given a card with no question | 0 of 13 | **0 of 13** |
| Other photos sent to "Is this a ...?" | 0 | 1 (cut Cornish pasty, asked "Is this a pork pie?") |

Before: the old prompt, one answer, card at 0.7 or more. After: the new prompt and thresholds below.

The target was "every clear food photo accepted or sent to confirm, and no other photo awarded
without confirm". The second half is met. The first half is not fully met: 6 food photos still
get "could not match". The model scored all four foods 0 for them:

- 4 pork pies: a large raised pie seen from above in a hand, a heap of small pies with holes in the lid,
  a slice of a large pie on a plate, and a halved Melton Mowbray pie.
- Red Leicester as pale slices on cream crackers with pickles.
- A pale fruit cake full of bright red and green glacé cherries.

These are the harder photos. The plain single pie from the live site now reaches the card in one
tap ("Is this a pork pie?" then "Yes, that is it").

### Thresholds

- **0.85 or more**: the card is awarded. For pork pie it is **0.95**, because the model scored a cut
  Cornish pasty 0.9 for pork pie, the same score it gives real pork pies. So, for now, every pork pie
  goes through the question step. That is one extra tap, and it stops a pasty winning the card on its own.
- **0.35 to the accept level**: the page shows the player's own photo and asks "Is this a pork pie?"
  (or the other food) with "Yes, that is it" and "No, try again". Yes awards the card.
- **Under 0.35, or no food named**: "We could not match that photo", as before.

The server returns `{food, confidence, candidate}`: `food` is the card to award now, `candidate` the
food to ask about. It stores nothing and never logs the photo.

### Prompt changes

1. Describe every kind of pork pie the game should accept: one small pie on a plate, hand-raised with
   bow sides, plain shop pies, cut pies showing pink or grey meat and jelly.
2. Say that cheddar, brie and other plain cheeses are not Stilton unless blue-veined.
3. Ask for a separate score for each of the four foods. The top two scores are the ranked first and
   second guess. A plain "first and second guess" answer was tried first; the model then gave Stilton
   0.9 to a brie, so the per-food score won.

The model's scores are coarse: almost always 0, 0.9 or 0.95. So the threshold mostly decides
between "card" and "ask"; it cannot pull back the photos that score 0.

## Prompts tried (237 model calls in total, all on the same 44 to 46 photos)

| Run | Prompt | Food: card / ask / missed | Others: card / ask |
|---|---|---|---|
| Before | old prompt, one answer, 0.7 | 21 / 0 / 10 | 0 / 0 |
| 1 | food guide + ranked first and second guess | 24 / 2 / 5 | 1 (cut pasty 0.95) / 0 |
| 2 | 1 + "always name the closest food" | 25 / 2 / 4 | 2 (cut pasty, brie as Stilton) / 1 |
| 3 | score each of the four foods | 25 / 0 / 6 | 2 (cut pasty, brie as Stilton) / 0 |
| 4 (shipped) | 3 + strict cheese rule + "be fair to pies and cakes" | 25 / 0 / 6 at 0.85; **17 / 8 / 6** with pork pie at 0.95 | 1 / 0 at 0.85; **0 / 1** with pork pie at 0.95 |
| 5 | 4 + longer pork pie text | tried on 15 photos only: fixed the halved pie, still missed 3 pies, still took the cut pasty | not shipped |

Run 5 was stopped to keep under the 250-call budget, so it is not shipped: its full-set result is unknown.

## Every photo (after = run 4 with the shipped thresholds)

| Photo | Expected | Before (old prompt, 0.7) | After | Licence |
|---|---|---|---|---|
| [Pork pie on plate.jpg](https://commons.wikimedia.org/wiki/File:Pork_pie_on_plate.jpg) | pork-pie | none (0.90) | CONFIRM pork-pie (0.90) | CC BY-SA 4.0 |
| [-2021-07-05 Melton Mowbray Pork Pie, Trimingham.JPG](https://commons.wikimedia.org/wiki/File:-2021-07-05_Melton_Mowbray_Pork_Pie,_Trimingham.JPG) | pork-pie | ACCEPT pork-pie (0.95) | CONFIRM pork-pie (0.90) | CC BY-SA 4.0 |
| [Melton Mowbray pork pie.jpg](https://commons.wikimedia.org/wiki/File:Melton_Mowbray_pork_pie.jpg) | pork-pie | ACCEPT pork-pie (0.95) | CONFIRM pork-pie (0.90) | CC BY-SA 2.0 |
| [-2021-11-10 Melton Mowbray pork pie, Trimingham, Norfolk.JPG](https://commons.wikimedia.org/wiki/File:-2021-11-10_Melton_Mowbray_pork_pie,_Trimingham,_Norfolk.JPG) | pork-pie | CONFIRM pork-pie (0.85) | CONFIRM pork-pie (0.90) | CC BY-SA 4.0 |
| [-2021-11-10 Halfed Melton Mowbray pork pie, Trimingham, Norfolk.JPG](https://commons.wikimedia.org/wiki/File:-2021-11-10_Halfed_Melton_Mowbray_pork_pie,_Trimingham,_Norfolk.JPG) | pork-pie | none (0.90) | none (0.00) | CC BY-SA 4.0 |
| [Large British Pork Pie.jpg](https://commons.wikimedia.org/wiki/File:Large_British_Pork_Pie.jpg) | pork-pie | none (0.10) | none (0.00) | CC BY-SA 4.0 |
| [Large pork pie cut in half on a cutting bord made of wood.jpg](https://commons.wikimedia.org/wiki/File:Large_pork_pie_cut_in_half_on_a_cutting_bord_made_of_wood.jpg) | pork-pie | none (0.70) | CONFIRM pork-pie (0.90) | CC BY-SA 4.0 |
| [PORK PIES.jpg](https://commons.wikimedia.org/wiki/File:PORK_PIES.jpg) | pork-pie | none (0.90) | none (0.00) | CC0 |
| [Pork pie.jpg](https://commons.wikimedia.org/wiki/File:Pork_pie.jpg) | pork-pie | none (0.90) | none (0.00) | Public domain |
| [Pork Pie.jpg](https://commons.wikimedia.org/wiki/File:Pork_Pie.jpg) | pork-pie | CONFIRM pork-pie (0.85) | CONFIRM pork-pie (0.90) | CC BY-SA 3.0 |
| [2009-01-04 PORK PIE 1.JPG](https://commons.wikimedia.org/wiki/File:2009-01-04_PORK_PIE_1.JPG) | pork-pie | none (0.70) | CONFIRM pork-pie (0.90) | Public domain |
| [-2018-12-26 Raised Pork pie, Cromer.jpg](https://commons.wikimedia.org/wiki/File:-2018-12-26_Raised_Pork_pie,_Cromer.jpg) | pork-pie | none (0.70) | CONFIRM pork-pie (0.90) | CC BY-SA 4.0 |
| [Blue Stilton 01.jpg](https://commons.wikimedia.org/wiki/File:Blue_Stilton_01.jpg) | blue-stilton | ACCEPT blue-stilton (0.95) | ACCEPT blue-stilton (0.90) | CC BY-SA 3.0 |
| [Blue Stilton 06.jpg](https://commons.wikimedia.org/wiki/File:Blue_Stilton_06.jpg) | blue-stilton | ACCEPT blue-stilton (0.95) | ACCEPT blue-stilton (0.90) | CC BY-SA 3.0 |
| [Blue Stilton 08.jpg](https://commons.wikimedia.org/wiki/File:Blue_Stilton_08.jpg) | blue-stilton | ACCEPT blue-stilton (0.95) | ACCEPT blue-stilton (0.90) | CC BY-SA 3.0 |
| [Colston Bassett Stilton (14097571835).jpg](https://commons.wikimedia.org/wiki/File:Colston_Bassett_Stilton_%2814097571835%29.jpg) | blue-stilton | ACCEPT blue-stilton (0.95) | ACCEPT blue-stilton (0.90) | CC BY 2.0 |
| [Stilton cheese cut.jpg](https://commons.wikimedia.org/wiki/File:Stilton_cheese_cut.jpg) | blue-stilton | ACCEPT blue-stilton (0.95) | ACCEPT blue-stilton (0.90) | CC BY 4.0 |
| [Stilton cheese and Japanese crackers - Massachusetts.jpg](https://commons.wikimedia.org/wiki/File:Stilton_cheese_and_Japanese_crackers_-_Massachusetts.jpg) | blue-stilton | ACCEPT blue-stilton (0.90) | ACCEPT blue-stilton (0.90) | CC0 |
| [RedLeicester.jpg](https://commons.wikimedia.org/wiki/File:RedLeicester.jpg) | red-leicester | ACCEPT red-leicester (0.95) | ACCEPT red-leicester (0.90) | Public domain |
| [Red Leicester.jpg](https://commons.wikimedia.org/wiki/File:Red_Leicester.jpg) | red-leicester | ACCEPT red-leicester (0.95) | ACCEPT red-leicester (0.90) | Public domain |
| [Red leicester cheese.jpg](https://commons.wikimedia.org/wiki/File:Red_leicester_cheese.jpg) | red-leicester | ACCEPT red-leicester (0.95) | ACCEPT red-leicester (0.90) | Public domain |
| [Sparkenhoe Leicester (13910910507).jpg](https://commons.wikimedia.org/wiki/File:Sparkenhoe_Leicester_%2813910910507%29.jpg) | red-leicester | ACCEPT red-leicester (0.95) | ACCEPT red-leicester (0.90) | CC BY 2.0 |
| [WikiCheese - Sparkenhoe Red Leicester 02.jpg](https://commons.wikimedia.org/wiki/File:WikiCheese_-_Sparkenhoe_Red_Leicester_02.jpg) | red-leicester | ACCEPT red-leicester (0.95) | ACCEPT red-leicester (0.90) | CC BY-SA 4.0 |
| [-2021-12-28 Cream crackers, red Leicester, pickled shallots and red cabbage, Trimingham, Norfolk (1).JPG](https://commons.wikimedia.org/wiki/File:-2021-12-28_Cream_crackers,_red_Leicester,_pickled_shallots_and_red_cabbage,_Trimingham,_Norfolk_%281%29.JPG) | red-leicester | none (0.00) | none (0.00) | CC BY-SA 4.0 |
| [12 10 fruit cake out of pan (4190976493).jpg](https://commons.wikimedia.org/wiki/File:12_10_fruit_cake_out_of_pan_%284190976493%29.jpg) | melton-hunt-cake | ACCEPT melton-hunt-cake (0.95) | ACCEPT melton-hunt-cake (0.90) | CC BY 2.0 |
| [Christmas cake (8369363664).jpg](https://commons.wikimedia.org/wiki/File:Christmas_cake_%288369363664%29.jpg) | melton-hunt-cake | ACCEPT melton-hunt-cake (0.90) | ACCEPT melton-hunt-cake (0.90) | CC BY-SA 2.0 |
| [Black bun cut open.jpg](https://commons.wikimedia.org/wiki/File:Black_bun_cut_open.jpg) | melton-hunt-cake | ACCEPT melton-hunt-cake (0.95) | ACCEPT melton-hunt-cake (0.90) | CC BY-SA 3.0 |
| [Traditional English Fruitcake.jpg](https://commons.wikimedia.org/wiki/File:Traditional_English_Fruitcake.jpg) | melton-hunt-cake | ACCEPT melton-hunt-cake (0.95) | ACCEPT melton-hunt-cake (0.90) | CC BY-SA 4.0 |
| [Fruitcake 01.jpg](https://commons.wikimedia.org/wiki/File:Fruitcake_01.jpg) | melton-hunt-cake | none (0.00) | none (0.00) | CC BY-SA 4.0 |
| [Fruitcake (2143473688).jpg](https://commons.wikimedia.org/wiki/File:Fruitcake_%282143473688%29.jpg) | melton-hunt-cake | ACCEPT melton-hunt-cake (0.95) | ACCEPT melton-hunt-cake (0.90) | CC BY-SA 2.0 |
| [Traditional fruitcake.jpg](https://commons.wikimedia.org/wiki/File:Traditional_fruitcake.jpg) | melton-hunt-cake | ACCEPT melton-hunt-cake (0.95) | ACCEPT melton-hunt-cake (0.90) | CC BY-SA 2.0 |
| [Cornish pasty.jpg](https://commons.wikimedia.org/wiki/File:Cornish_pasty.jpg) | none | none (0.90) | none (0.00) | CC BY-SA 3.0 |
| [Cornish pasty - cut.jpeg](https://commons.wikimedia.org/wiki/File:Cornish_pasty_-_cut.jpeg) | none | none (0.70) | CONFIRM pork-pie (0.90) | CC BY-SA 3.0 |
| [Apple Pie (6818460291).jpg](https://commons.wikimedia.org/wiki/File:Apple_Pie_%286818460291%29.jpg) | none | none (0.90) | none (0.00) | CC BY-SA 2.0 |
| [Apple Pie (baked).jpg](https://commons.wikimedia.org/wiki/File:Apple_Pie_%28baked%29.jpg) | none | none (0.95) | none (0.00) | CC BY-SA 4.0 |
| [Pork and cherry picnic pie.jpg](https://commons.wikimedia.org/wiki/File:Pork_and_cherry_picnic_pie.jpg) | none | none (0.90) | none (0.00) | CC BY-SA 3.0 |
| [White cheddar cheese.jpg](https://commons.wikimedia.org/wiki/File:White_cheddar_cheese.jpg) | none | none (0.00) | none (0.00) | Public domain |
| [Somerset-Cheddar.jpg](https://commons.wikimedia.org/wiki/File:Somerset-Cheddar.jpg) | none | none (0.95) | none (0.00) | CC BY-SA 3.0 |
| [Brie Cheese from The Verandah.jpg](https://commons.wikimedia.org/wiki/File:Brie_Cheese_from_The_Verandah.jpg) | none | none (0.95) | none (0.00) | CC BY-SA 4.0 |
| [A Brie Cheese at The Verandah.jpg](https://commons.wikimedia.org/wiki/File:A_Brie_Cheese_at_The_Verandah.jpg) | none | none (0.70) | none (0.00) | CC BY-SA 4.0 |
| [A piece of Victoria Sponge - T @ The Dials 2024-01-06.jpg](https://commons.wikimedia.org/wiki/File:A_piece_of_Victoria_Sponge_-_T_@_The_Dials_2024-01-06.jpg) | none | none (0.70) | none (0.00) | CC0 |
| [-2018-12-22 Stilton cheese puff pockets, Trimingham (2).JPG](https://commons.wikimedia.org/wiki/File:-2018-12-22_Stilton_cheese_puff_pockets,_Trimingham_%282%29.JPG) | none | none (0.70) | none (0.00) | CC BY-SA 4.0 |
| [Roast beef sandwich (hozinja).jpg](https://commons.wikimedia.org/wiki/File:Roast_beef_sandwich_%28hozinja%29.jpg) | none | none (0.00) | none (0.00) | CC BY 2.0 |
| [Melton Mowbray, St Mary's church, window detail (45778046302).jpg](https://commons.wikimedia.org/wiki/File:Melton_Mowbray,_St_Mary's_church,_window_detail_%2845778046302%29.jpg) | none | none (0.00) | none (0.00) | CC BY 2.0 |

Re-run the check after any prompt change. Each call costs a fraction of a penny.
