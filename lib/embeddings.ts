import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import { adminClient } from "@/lib/quota";

// Amazon Nova multimodal embeddings. 1024 numbers per vector: a good size for 29 lessons.
export const EMBEDDING_MODEL_ID = process.env.EMBEDDING_MODEL_ID ?? "amazon.nova-2-multimodal-embeddings-v1:0";
export const EMBEDDING_DIMENSION = 1024;

let runtime: BedrockRuntimeClient | undefined;

/** Turns text into a vector. `purpose` is GENERIC_INDEX for stored lessons and TEXT_RETRIEVAL for a search. */
export async function embedText(text: string, purpose: "GENERIC_INDEX" | "TEXT_RETRIEVAL"): Promise<number[]> {
  runtime ??= new BedrockRuntimeClient({
    region: process.env.BEDROCK_REGION ?? process.env.AWS_REGION ?? "us-east-1",
    credentials: fromNodeProviderChain(),
  });
  const res = await runtime.send(
    new InvokeModelCommand({
      modelId: EMBEDDING_MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify({
        taskType: "SINGLE_EMBEDDING",
        singleEmbeddingParams: {
          embeddingPurpose: purpose,
          embeddingDimension: EMBEDDING_DIMENSION,
          text: { truncationMode: "END", value: text },
        },
      }),
    }),
  );
  const parsed = JSON.parse(new TextDecoder().decode(res.body)) as { embeddings?: { embedding?: number[] }[] };
  const v = parsed.embeddings?.[0]?.embedding;
  if (!Array.isArray(v) || v.length !== EMBEDDING_DIMENSION) throw new Error("bad-embedding");
  return v;
}

export interface LessonMatch {
  id: string;
  distance: number;
}

/** The closest Pie Shop lesson to the text, or null if there are none. Cosine distance: 0 is the same. */
export async function matchLesson(text: string): Promise<LessonMatch | null> {
  const vector = await embedText(text, "TEXT_RETRIEVAL");
  const { data, error } = await adminClient().rpc("match_lesson", { p_embedding: `[${vector.join(",")}]` });
  if (error) throw new Error("match-failed");
  const row = Array.isArray(data) ? data[0] : null;
  if (!row || typeof row.id !== "string" || typeof row.distance !== "number") return null;
  return { id: row.id, distance: row.distance };
}
