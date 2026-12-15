// Makes one embedding per Pie Shop message and upserts it into public.lesson_embeddings as service_role.
// Run after any change to content/messages.json:
//   AMPLIFY_BACKEND_URL=<backend url> AWS_REGION=us-east-1 node scripts/seed-embeddings.mjs
// Locally the URL is the one `aws amplifygen3 local run` prints (no AWS credentials needed for the database;
// the embedding call still needs AWS credentials with bedrock:InvokeModel).
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

const here = dirname(fileURLToPath(import.meta.url));
const messages = JSON.parse(readFileSync(join(here, "..", "content", "messages.json"), "utf8"));

const url = process.env.AMPLIFY_BACKEND_URL;
if (!url) {
  console.error("Set AMPLIFY_BACKEND_URL to the backend URL.");
  process.exit(1);
}
const modelId = process.env.EMBEDDING_MODEL_ID ?? "amazon.nova-2-multimodal-embeddings-v1:0";
const region = process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "us-east-1";
const DIMENSION = 1024;

const runtime = new BedrockRuntimeClient({ region, credentials: fromNodeProviderChain() });
const db = createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });

async function embed(text) {
  const res = await runtime.send(
    new InvokeModelCommand({
      modelId,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        taskType: "SINGLE_EMBEDDING",
        singleEmbeddingParams: {
          embeddingPurpose: "GENERIC_INDEX",
          embeddingDimension: DIMENSION,
          text: { truncationMode: "END", value: text },
        },
      }),
    }),
  );
  const v = JSON.parse(new TextDecoder().decode(res.body)).embeddings?.[0]?.embedding;
  if (!Array.isArray(v) || v.length !== DIMENSION) throw new Error("bad embedding");
  return v;
}

// What a lesson "means": the message itself and what it teaches, so a new message of the same kind is close to it.
function lessonText(m) {
  return [m.from, m.subject, m.body, m.impersonates ? `Pretends to be ${m.impersonates}.` : "", ...(m.redFlags ?? []), m.lesson]
    .filter(Boolean)
    .join("\n");
}

const rows = [];
for (const m of messages) {
  rows.push({ id: m.id, embedding: `[${(await embed(lessonText(m))).join(",")}]` });
  console.log("embedded", m.id);
}

const { error } = await db.from("lesson_embeddings").upsert(rows, { onConflict: "id" });
if (error) {
  console.error("upsert failed:", error.message ?? error);
  process.exit(1);
}

// Remove lessons that are no longer in the content.
const ids = rows.map((r) => r.id);
const del = await db.from("lesson_embeddings").delete().not("id", "in", `(${ids.map((i) => `"${i}"`).join(",")})`);
if (del.error) {
  console.error("cleanup failed:", del.error.message ?? del.error);
  process.exit(1);
}
console.log(`Seeded ${rows.length} lessons.`);
