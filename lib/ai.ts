import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

// Set by the Amplify "bedrock" integration (mq_ai), pinned to Nova 2 Lite.
const bedrock = createAmazonBedrock({
  region: process.env.BEDROCK_REGION,
  credentialProvider: fromNodeProviderChain(),
});

export const model = bedrock(process.env.BEDROCK_MODEL_ID ?? "us.amazon.nova-2-lite-v1:0");

export const FOOD_IDS = ["pork-pie", "blue-stilton", "melton-hunt-cake", "red-leicester"] as const;
export type PhotoFood = (typeof FOOD_IDS)[number] | "none";

// Below this confidence the answer counts as "none" (tuned in docs/model-test.md).
export const MIN_CONFIDENCE = 0.7;

export const PHOTO_PROMPT = `You are a careful British food expert. Look at the photo and decide whether the main food in it is one of these four foods. Describe-by-look guide:

pork-pie: a pork pie. A small savoury meat pie with a thick, sturdy baked pastry case, golden-brown to pale brown, usually with a flat or slightly domed top, round or squarish, often with crimped edges. Often photographed whole on a plate or cut in half to show a pink-grey chopped pork filling (sometimes with clear jelly). If a pie like this is the main food, answer pork-pie even when it sits on a plate with sides such as beans, salad or pickle, and even when it is cut in halves or wedges. Not a sweet pie, not a sausage roll, not a pasty, not a quiche.
blue-stilton: a blue cheese. Creamy pale-yellow cheese with blue-green veins running through it, often a wedge or crumbly chunk, sometimes with a rough brown rind. It must show blue veins.
melton-hunt-cake: a rich, dark, dense fruit cake, packed with raisins, sultanas and currants, often a loaf shape or a slice, sometimes with a plain top. A fruit cake with marzipan or white icing counts if a cut slice shows the dark fruit inside. Not a sponge cake, not a cake with cream or without visible dried fruit.
red-leicester: a hard cheese that is orange all the way through (deep orange to orange-red), usually a block, wedge or slices, with a firm, slightly crumbly texture and no blue veins. It must look orange (a pale orange slice on a cracker still counts), not cream, white or plain yellow.

Judge the named food itself, not the plate around it. If the photo shows anything else (another food, a drink, people, a place, an object, a different cheese or pie or cake), the answer is "none". If the photo is blurry, dark or you are unsure, the answer is "none".

Reply with JSON only, no other words, no markdown:
{"food": "pork-pie" | "blue-stilton" | "melton-hunt-cake" | "red-leicester" | "none", "confidence": a number from 0 to 1}`;
