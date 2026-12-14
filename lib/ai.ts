import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

// Set by the Amplify "bedrock" integration (mq_ai), pinned to Nova 2 Lite.
const bedrock = createAmazonBedrock({
  region: process.env.BEDROCK_REGION,
  credentialProvider: fromNodeProviderChain(),
});

export const model = bedrock(process.env.BEDROCK_MODEL_ID ?? "us.amazon.nova-2-lite-v1:0");
