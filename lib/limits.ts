import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

export const DAILY_TOTAL = 200;
export const DAILY_PER_VISITOR = 20;

// Server only. Signed with the app's AWS role (service_role), never in browser code.
const admin = createClient(process.env.AMPLIFY_BACKEND_URL!, {
  awsCredentialsProvider: fromNodeProviderChain(),
});

// One database call checks and counts together, so two requests at once cannot beat a limit.
export async function allow(visitorId: string): Promise<boolean> {
  const { data, error } = await admin.rpc("take_photo_check", {
    p_visitor: visitorId,
    p_visitor_limit: DAILY_PER_VISITOR,
    p_total_limit: DAILY_TOTAL,
  });
  if (error) throw new Error("limit-check-failed");
  return data === true;
}
