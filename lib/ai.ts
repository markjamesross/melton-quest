import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { FOOD_IDS, type PhotoFood } from "@/lib/photoDecide";

export { FOOD_IDS, type PhotoFood };

// Set by the Amplify "bedrock" integration (mq_ai), pinned to Nova 2 Lite.
const bedrock = createAmazonBedrock({
  region: process.env.BEDROCK_REGION,
  credentialProvider: fromNodeProviderChain(),
});

export const model = bedrock(process.env.BEDROCK_MODEL_ID ?? "us.amazon.nova-2-lite-v1:0");

export const PHOTO_PROMPT = `You are a friendly British food expert helping a game. Look at the photo. Score how likely it is that the main food in the photo is each of these four foods.

The four foods, by look:

pork-pie: any pork pie. A small or large savoury meat pie with a baked pastry case, golden-brown to dark brown, round or squarish, with a flat or slightly domed top and often crimped, fluted or pinched edges. The sides may be straight or bow-sided (bulging), as in a hand-raised Melton Mowbray pie, or the pie may be a plain shop-bought or machine-made one. A single small pie on a plate counts. A whole pie, a pie cut in half or a wedge showing a pink or grey chopped pork filling with clear or cloudy jelly all count. A pie with pickle, salad or beans beside it still counts. Not a sweet pie (apple, fruit), not a pasty with a folded half-moon crimp along one edge, not a sausage roll, not a quiche or tart, not a pie with a puff pastry lid.

blue-stilton: a blue cheese. Creamy pale-yellow cheese with blue-green veins and patches running through it, often a wedge, a round or a crumbly chunk, sometimes with a rough brown rind. It must show blue-green veins. Cheddar, brie, other plain white, cream or yellow cheeses with no blue veins are NOT Stilton.

melton-hunt-cake: a rich, dark, dense fruit cake, full of raisins, sultanas, currants and peel, as a loaf, a round cake or a slice. It can have plain brown crust, or marzipan or white icing if you can see the dark fruit inside. Not a sponge cake, not a cake with cream, not a plain cake without dried fruit. A cake with a pattern of whole almonds on top is a Dundee cake, not this one.

red-leicester: a hard cheese that is orange all the way through, from deep orange to orange-red, as a block, wedge, slices or cubes, with a firm, slightly crumbly look and no blue veins. A pale orange slice on a cracker still counts. Not cream, white or plain yellow cheese such as cheddar.

How to answer:
- Look at the main food, not the plate or the table.
- Give each of the four foods its own score from 0 to 1. The scores are separate, so they do not need to add up to 1. Most photos have at most one high score.
- 0.9 or more: you are sure it is that food. 0.5 to 0.7: it could well be that food but you cannot be certain, for example because it is dark, blurry, an odd shape, a close-up, a cut slice or partly hidden. 0.1 to 0.3: unlikely. 0: it is not that food.
- Be fair to a pie or cake that is hard to judge: if the main food is a baked pastry pie with a meat filling or a crimped pastry top and it could be a pork pie, score pork-pie at least 0.5. If it is a cake with dried fruit showing, score melton-hunt-cake at least 0.5. If it is an orange cheese, score red-leicester at least 0.5.
- Be strict about cheese. Only score blue-stilton above 0 if you can see blue-green veins. White or cream cheese with a white or bloomy rind (brie, camembert), and plain yellow or white cheddar, score 0 for both cheeses.
- A pasty is a folded half-moon of pastry with a filling of visible chunks of potato, swede, onion and beef: score pork-pie 0. A pork pie has a smooth pink or grey pork filling, often with jelly. A plain sponge cake or a cake with cream is not a fruit cake.
- A photo of something that is not one of the four foods (a place, a drink, people, an object, another dish) scores 0 for all four.

Reply with JSON only, no other words, no markdown:
{"scores": {"pork-pie": 0.0, "blue-stilton": 0.0, "melton-hunt-cake": 0.0, "red-leicester": 0.0}}`;
