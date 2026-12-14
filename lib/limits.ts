import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

export const DAILY_TOTAL = 200;
export const DAILY_PER_VISITOR = 20;

// Server only. Signed with the app's AWS role (service_role), never in browser code.
// Created on first use, so the build (which has no backend URL) does not need it.
let admin: ReturnType<typeof createClient> | undefined;
function client() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url) throw new Error("no-backend-url");
  admin ??= createClient(url, { awsCredentialsProvider: fromNodeProviderChain() });
  return admin;
}

// One database call checks and counts together, so two requests at once cannot beat a limit.
export async function allow(visitorId: string): Promise<boolean> {
  const { data, error } = await client().rpc("take_photo_check", {
    p_visitor: visitorId,
    p_visitor_limit: DAILY_PER_VISITOR,
    p_total_limit: DAILY_TOTAL,
  });
  if (error) throw new Error("limit-check-failed");
  return data === true;
}
