import { createHash, createHmac, randomUUID, type Hash, type Hmac } from "node:crypto";
import { SignatureV4 } from "@smithy/signature-v4";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

// Server only. Signs a short-lived WebSocket URL for one call on the AgentCore Runtime
// (API InvokeAgentRuntimeWithWebSocketStream, SigV4 query auth, service "bedrock-agentcore").
// The signer needs bedrock-agentcore:InvokeAgentRuntimeWithWebSocketStream on the runtime
// and its DEFAULT endpoint. The browser gets only the URL, never AWS keys.

// The service rejects a presigned URL valid for more than 300 seconds. The URL is only used
// to open the socket; the open call itself can then run up to the agent's 3-minute limit.
export const URL_EXPIRES_SECONDS = 60;

type SourceData = string | ArrayBuffer | ArrayBufferView;
const bytes = (d: SourceData) =>
  typeof d === "string" ? d : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d);

class NodeSha256 {
  private h: Hash | Hmac;
  constructor(secret?: SourceData) {
    this.h = secret ? createHmac("sha256", bytes(secret)) : createHash("sha256");
  }
  update(data: SourceData) {
    this.h.update(bytes(data));
  }
  async digest(): Promise<Uint8Array> {
    return new Uint8Array(this.h.digest());
  }
  reset() {
    throw new Error("not supported");
  }
}

export function callConfig() {
  const runtimeArn = process.env.AGENTCORE_RUNTIME_ARN;
  const region = process.env.AGENTCORE_REGION ?? "us-east-1";
  if (!runtimeArn) throw new Error("no-runtime-arn");
  return { runtimeArn, region };
}

export async function signCallUrl(): Promise<{ url: string; sessionId: string; expiresIn: number }> {
  const { runtimeArn, region } = callConfig();
  const sessionId = randomUUID(); // 36 chars; the service needs at least 33
  const hostname = `bedrock-agentcore.${region}.amazonaws.com`;
  const signer = new SignatureV4({
    service: "bedrock-agentcore",
    region,
    credentials: fromNodeProviderChain(),
    sha256: NodeSha256,
  });
  const signed = await signer.presign(
    {
      method: "GET",
      protocol: "https:",
      hostname,
      path: `/runtimes/${encodeURIComponent(runtimeArn)}/ws`,
      query: { qualifier: "DEFAULT", "X-Amzn-Bedrock-AgentCore-Runtime-Session-Id": sessionId },
      headers: { host: hostname },
    },
    { expiresIn: URL_EXPIRES_SECONDS },
  );
  const qs = Object.entries(signed.query ?? {})
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  return { url: `wss://${hostname}${signed.path}?${qs}`, sessionId, expiresIn: URL_EXPIRES_SECONDS };
}
