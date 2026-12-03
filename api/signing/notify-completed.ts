import { handleSigningNotifyCompleted } from "../../src/server/signingApiHandlers.ts";

export default async function handler(req: any, res: any) {
  return handleSigningNotifyCompleted(req, res);
}
