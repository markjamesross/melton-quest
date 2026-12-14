# Photo Check model test (T3.4)

Model: Nova 2 Lite (`us.amazon.nova-2-lite-v1:0`), us-east-1, temperature 0, via
`aws bedrock-runtime converse`. The prompt is `PHOTO_PROMPT` in `lib/ai.ts`.
Photos are openly licensed files from Wikimedia Commons, resized by Commons to 1024 px wide.
They are not committed. The photos were not stored by us. About 85 calls in total.

## Result of the final prompt

Confidence threshold: **0.7**. Below it the route answers "none".

- Food photos: 13 of 15 right (pork pie 4 of 5, Blue Stilton 2 of 2 (only 2 usable Commons photos), Red Leicester 4 of 5, hunt cake style fruit cake 3 of 3).
- Five photos of other things (sponge cake, Stilton puff pastry, iced birthday cake, a church window, a sandwich): none matched falsely, in any prompt version.
- The 2 misses both answered "none" (the safe direction). One is a squarish pie shown in halves, the other is pale orange cheese slices on crackers.
- There is no Melton Hunt Cake photo on Commons, so that food was tested on 3 plain and iced fruit cakes. Treat its result as indicative.

| File | Expected | Got | Confidence | Right? | Licence | Source |
|---|---|---|---|---|---|---|
| -2021-07-05 Melton Mowbray Pork Pie, Trimingham.JPG | pork-pie | pork-pie | 0.95 | yes | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:-2021-07-05_Melton_Mowbray_Pork_Pie,_Trimingham.JPG> |
| -2021-07-07 Melton Mowbray Pork Pie, Trimingham.JPG | pork-pie | pork-pie | 0.9 | yes | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:-2021-07-07_Melton_Mowbray_Pork_Pie,_Trimingham.JPG> |
| -2021-11-10 Halfed Melton Mowbray pork pie, Trimingham, Norfolk.JPG | pork-pie | none | 0.8 | no (safe: said none) | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:-2021-11-10_Halfed_Melton_Mowbray_pork_pie,_Trimingham,_Norfolk.JPG> |
| -2021-11-10 Melton Mowbray pork pie, Trimingham, Norfolk.JPG | pork-pie | pork-pie | 0.85 | yes | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:-2021-11-10_Melton_Mowbray_pork_pie,_Trimingham,_Norfolk.JPG> |
| Melton Mowbray pork pie.jpg | pork-pie | pork-pie | 0.95 | yes | CC BY-SA 2.0 | <https://commons.wikimedia.org/wiki/File:Melton_Mowbray_pork_pie.jpg> |
| Colston Bassett Stilton (14097571835).jpg | blue-stilton | blue-stilton | 0.95 | yes | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Colston_Bassett_Stilton_(14097571835).jpg> |
| Stilton cheese cut.jpg | blue-stilton | blue-stilton | 0.95 | yes | CC BY 4.0 | <https://commons.wikimedia.org/wiki/File:Stilton_cheese_cut.jpg> |
| -2021-12-28 Cream crackers, red Leicester, pickled shallots and red cabbage, Trimingham, Norfolk (1).JPG | red-leicester | none | 0.9 | no (safe: said none) | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:-2021-12-28_Cream_crackers,_red_Leicester,_pickled_shallots_and_red_cabbage,_Trimingham,_Norfolk_(1).JPG> |
| 12 10 fruit cake out of pan (4190976493).jpg | melton-hunt-cake | melton-hunt-cake | 0.95 | yes | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:12_10_fruit_cake_out_of_pan_(4190976493).jpg> |
| Christmas cake (8369363664).jpg | melton-hunt-cake | melton-hunt-cake | 0.9 | yes | CC BY-SA 2.0 | <https://commons.wikimedia.org/wiki/File:Christmas_cake_(8369363664).jpg> |
| Black bun cut open.jpg | melton-hunt-cake | melton-hunt-cake | 0.95 | yes | CC BY-SA 3.0 | <https://commons.wikimedia.org/wiki/File:Black_bun_cut_open.jpg> |
| Red leicester cheese.jpg | red-leicester | red-leicester | 0.95 | yes | Public domain | <https://commons.wikimedia.org/wiki/File:Red_leicester_cheese.jpg> |
| Red Leicester.jpg | red-leicester | red-leicester | 0.95 | yes | Public domain | <https://commons.wikimedia.org/wiki/File:Red_Leicester.jpg> |
| RedLeicester.jpg | red-leicester | red-leicester | 0.95 | yes | Public domain | <https://commons.wikimedia.org/wiki/File:RedLeicester.jpg> |
| Sparkenhoe Leicester (13910910507).jpg | red-leicester | red-leicester | 0.95 | yes | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Sparkenhoe_Leicester_(13910910507).jpg> |
| A piece of Victoria Sponge - T @ The Dials 2024-01-06.jpg | none | none | 0.9 | yes | CC0 | <https://commons.wikimedia.org/wiki/File:A_piece_of_Victoria_Sponge_-_T_@_The_Dials_2024-01-06.jpg> |
| -2018-12-22 Stilton cheese puff pockets, Trimingham (2).JPG | none | none | 0.7 | yes | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:-2018-12-22_Stilton_cheese_puff_pockets,_Trimingham_(2).JPG> |
| Birthday cakes of Italy 2018 01.jpg | none | none | 0 | yes | CC BY-SA 4.0 | <https://commons.wikimedia.org/wiki/File:Birthday_cakes_of_Italy_2018_01.jpg> |
| Melton Mowbray, St Mary's church, window detail (45778046302).jpg | none | none | 0 | yes | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Melton_Mowbray,_St_Mary%27s_church,_window_detail_(45778046302).jpg> |
| Roast beef sandwich (hozinja).jpg | none | none | 0 | yes | CC BY 2.0 | <https://commons.wikimedia.org/wiki/File:Roast_beef_sandwich_(hozinja).jpg> |

## Photos dropped from the set

These did not show the food they were filed under, so they were not a fair test:

- Stilton cheese and shower head.jpg (CC BY-SA 2.0): <https://commons.wikimedia.org/wiki/File:Stilton_cheese_and_shower_head.jpg>
- Cheeseboard platter at Black Horse Inn, Nuthurst, West Sussex, England.jpg (CC BY-SA 4.0): <https://commons.wikimedia.org/wiki/File:Cheeseboard_platter_at_Black_Horse_Inn,_Nuthurst,_West_Sussex,_England.jpg>
- Caramel Steamed Fruit Cake.jpg (CC BY-SA 4.0): <https://commons.wikimedia.org/wiki/File:Caramel_Steamed_Fruit_Cake.jpg>
- Leicester Cheese 1 (Piotr Kuczynski).JPG (CC BY-SA 3.0): <https://commons.wikimedia.org/wiki/File:Leicester_Cheese_1_(Piotr_Kuczynski).JPG>

## What changed while tuning

1. First prompt: no false matches. It missed two pies, an iced fruit cake and a cheese on crackers (and four photos that were later dropped as mislabelled).
2. Described each food by look, allowed pies in halves and pies with sides (baked beans hid one pie), allowed iced fruit cake that shows fruit when cut, and told it to judge the food, not the plate.
3. The threshold stays at 0.7. Every wrong "none" scored 0.7 to 0.9, so a higher threshold would not have helped, and no false match appeared to need one.

Re-run the check after any prompt change. Keep the total call count small (each call costs a fraction of a penny).
