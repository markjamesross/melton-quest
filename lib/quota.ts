import { createHash } from "node:crypto";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

// Server only. Signed with the app's AWS role (service_role), never in browser code.
// Created on first use, so the build (which has no backend URL) does not need it.
let admin: ReturnType<typeof createClient> | undefined;
export function adminClient() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url) throw new Error("no-backend-url");
  admin ??= createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });
  return admin;
}

/** A hash of today's date and the visitor's address. It changes every day and holds no personal data. */
export function visitorHash(req: Request): string {
  // CloudFront sets this header itself, so a visitor cannot fake it (x-forwarded-for can be faked).
  // Format: "1.2.3.4:5678" or "[2001:db8::1]:5678".
  const viewer = req.headers.get("cloudfront-viewer-address") ?? "unknown";
  const ip = viewer.slice(0, viewer.lastIndexOf(":") > 0 ? viewer.lastIndexOf(":") : undefined);
  const salt = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/**
 * Takes one use of the counter `key` (for example "msg") if both daily limits allow it.
 * One database call checks and counts together, so two requests at once cannot beat a limit.
 */
export async function takeQuota(key: string, visitor: string, perVisitor: number, total: number): Promise<boolean> {
  const { data, error } = await adminClient().rpc("take_quota", {
    p_key: key,
    p_visitor: visitor,
    p_visitor_limit: perVisitor,
    p_total_limit: total,
  });
  if (error) throw new Error("limit-check-failed");
  return data === true;
}
