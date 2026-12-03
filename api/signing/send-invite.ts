import { handleSigningSendInvite } from "../../src/server/signingApiHandlers.ts";

export default async function handler(req: any, res: any) {
  return handleSigningSendInvite(req, res);
}
