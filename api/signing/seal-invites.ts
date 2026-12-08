import { handleSigningSealInvites } from "../../src/server/signingApiHandlers.ts";

export default async function handler(req: any, res: any) {
  return handleSigningSealInvites(req, res);
}
