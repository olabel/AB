import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { siteConfig } from "../config/site.ts";
import { checkIpRateLimit } from "../services/contactEmailService.ts";
import { isOriginAuthorized, resolveClientIp } from "./apiHandlers.ts";

const SIGNING_ADMIN_EMAIL = (process.env.SIGNING_ADMIN_EMAIL || "olabel@gmail.com")
  .trim()
  .toLowerCase();

const GOOGLE_SECURE_TOKEN_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

interface FirebaseClientConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

interface SealedInvitePayload {
  e: string; // recipientEmail
  n: string; // recipientName
  c: string; // carrierName
  f: string; // formCode
  u: string; // signingUrl
  i: string; // instructions
  x: string; // expiresAtIso
  l: "en" | "fr"; // language
  o: number; // signerOrder
  t: number; // totalSigners
  nt: string; // nextSessionToken
}

const notifiedTokensCache = new Map<string, number>();

let cachedGoogleCerts: {
  certs: Record<string, string>;
  fetchedAtMs: number;
  expiresAtMs: number;
} | null = null;

function getFirebaseClientConfig(): FirebaseClientConfig {
  const candidates = [path.resolve(process.cwd(), "firebase-applet-config.json")];
  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    candidates.push(path.resolve(dir, "../../firebase-applet-config.json"));
  } catch {
    // Ignore import.meta.url resolution issues
  }

  for (const configPath of candidates) {
    if (!fs.existsSync(configPath)) continue;
    try {
      const cfg = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      if (typeof cfg.projectId === "string" && cfg.projectId.trim()) {
        return {
          projectId: cfg.projectId.trim(),
          apiKey: typeof cfg.apiKey === "string" ? cfg.apiKey.trim() : "",
          firestoreDatabaseId:
            typeof cfg.firestoreDatabaseId === "string" && cfg.firestoreDatabaseId.trim()
              ? cfg.firestoreDatabaseId.trim()
              : "(default)",
        };
      }
    } catch {
      // Try next candidate
    }
  }
  return {
    projectId: (process.env.FIREBASE_PROJECT_ID || "gen-lang-client-0965908297").trim(),
    apiKey: (process.env.FIREBASE_WEB_API_KEY || "").trim(),
    firestoreDatabaseId: (
      process.env.FIREBASE_DATABASE_ID ||
      "ai-studio-ahmedbello-3f199e5d-2f68-40ab-9178-afc5562b8889"
    ).trim(),
  };
}

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) return 3600;
  const match = /max-age=(\d+)/i.exec(cacheControl);
  if (!match) return 3600;
  const parsed = Number(match[1]);
  if (!Number.isFinite(parsed)) return 3600;
  return Math.max(60, Math.min(86400, parsed));
}

async function fetchGooglePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && cachedGoogleCerts && cachedGoogleCerts.expiresAtMs > now) {
    return cachedGoogleCerts.certs;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(GOOGLE_SECURE_TOKEN_CERTS_URL, {
      method: "GET",
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Google certs HTTP ${response.status}`);
    }
    const certs = (await response.json()) as Record<string, string>;
    if (!certs || typeof certs !== "object" || Object.keys(certs).length === 0) {
      throw new Error("Empty Google public certificates response");
    }
    const maxAgeSec = parseMaxAgeSeconds(response.headers.get("cache-control"));
    cachedGoogleCerts = {
      certs,
      fetchedAtMs: now,
      expiresAtMs: now + maxAgeSec * 1000,
    };
    return certs;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function verifyFirebaseIdToken(idToken: string): Promise<{
  uid: string;
  email: string;
  email_verified: boolean;
}> {
  if (!idToken || idToken.length > 8192) {
    throw new Error("invalid_token_length");
  }
  const parts = idToken.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error("malformed_jwt");
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, "base64url").toString("utf8")) as {
    alg?: string;
    kid?: string;
  };
  if (header?.alg !== "RS256" || typeof header?.kid !== "string" || !header.kid || header.kid.length > 128) {
    throw new Error("invalid_jwt_header");
  }

  const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
  };

  const { projectId } = getFirebaseClientConfig();
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    !payload ||
    typeof payload.exp !== "number" ||
    payload.exp <= nowSec ||
    typeof payload.iat !== "number" ||
    payload.iat > nowSec + 300 ||
    typeof payload.auth_time !== "number" ||
    payload.auth_time > nowSec + 300 ||
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    typeof payload.sub !== "string" ||
    !payload.sub ||
    payload.sub.length > 128
  ) {
    throw new Error("invalid_jwt_claims");
  }

  let certs = await fetchGooglePublicCerts(false);
  let certPem = certs[header.kid];
  if (!certPem && cachedGoogleCerts && Date.now() - cachedGoogleCerts.fetchedAtMs > 60_000) {
    certs = await fetchGooglePublicCerts(true);
    certPem = certs[header.kid];
  }
  if (typeof certPem !== "string" || !certPem.includes("-----BEGIN CERTIFICATE-----")) {
    throw new Error("unknown_key_id");
  }

  const publicKey = crypto.createPublicKey(certPem);
  const signatureBytes = Buffer.from(sigB64, "base64url");
  const signedData = Buffer.from(`${headerB64}.${payloadB64}`, "utf8");
  const isSignatureValid = crypto.verify("RSA-SHA256", signedData, publicKey, signatureBytes);
  if (!isSignatureValid) {
    throw new Error("invalid_jwt_signature");
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : "",
    email_verified: Boolean(payload.email_verified),
  };
}

function escapeHtml(raw: string): string {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderBreaks(raw: string, maxLen = 120): string {
  return String(raw || "")
    .replace(/[\r\n\0]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function cleanEnvValue(raw?: string): string {
  return String(raw || "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .trim();
}

function getInviteSealingKey(): Buffer | null {
  const secret = cleanEnvValue(
    process.env.SIGNING_INVITE_SECRET ||
      process.env.SESSION_SECRET ||
      process.env.TOKEN_SECRET ||
      process.env.RESEND_API_KEY ||
      process.env.RESENT_API_KEY
  );
  if (!secret) return null;
  return crypto
    .createHash("sha256")
    .update(`ahmedbello-signing-invite-v1:${secret}`, "utf8")
    .digest();
}

function sealFutureInvite(payload: SealedInvitePayload, prevSessionToken: string): string | null {
  const key = getInviteSealingKey();
  if (!key) return null;

  const trimmedPayload: SealedInvitePayload = {
    ...payload,
    i: payload.i.slice(0, 320),
  };

  let serialized = JSON.stringify(trimmedPayload);
  if (serialized.length > 1300) {
    trimmedPayload.i = trimmedPayload.i.slice(0, 120);
    serialized = JSON.stringify(trimmedPayload);
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(prevSessionToken, "utf8"));
  const encrypted = Buffer.concat([cipher.update(serialized, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  const token = `v1.${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
  return token.length <= 2048 ? token : null;
}

function unsealFutureInvite(sealed: string, prevSessionToken: string): SealedInvitePayload | null {
  const key = getInviteSealingKey();
  if (!key || !sealed || sealed.length > 2048) return null;
  const parts = sealed.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;

  try {
    const iv = Buffer.from(parts[1], "base64url");
    const tag = Buffer.from(parts[2], "base64url");
    const ciphertext = Buffer.from(parts[3], "base64url");
    if (iv.length !== 12 || tag.length !== 16) return null;

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(Buffer.from(prevSessionToken, "utf8"));
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
    const parsed = JSON.parse(decrypted) as Partial<SealedInvitePayload>;
    if (
      typeof parsed?.e !== "string" ||
      typeof parsed?.u !== "string" ||
      typeof parsed?.nt !== "string" ||
      typeof parsed?.c !== "string" ||
      typeof parsed?.f !== "string"
    ) {
      return null;
    }
    return {
      e: parsed.e.trim().toLowerCase().slice(0, 120),
      n: stripHeaderBreaks(parsed.n || "", 160),
      c: stripHeaderBreaks(parsed.c, 120),
      f: stripHeaderBreaks(parsed.f, 120),
      u: parsed.u.trim(),
      i: typeof parsed.i === "string" ? parsed.i.trim().slice(0, 500) : "",
      x: typeof parsed.x === "string" ? parsed.x.trim().slice(0, 40) : "",
      l: parsed.l === "fr" ? "fr" : "en",
      o: typeof parsed.o === "number" ? parsed.o : 2,
      t: typeof parsed.t === "number" ? parsed.t : 2,
      nt: parsed.nt.trim(),
    };
  } catch {
    return null;
  }
}

function resolveRequestHost(req: any): string | undefined {
  const rawForwarded = req.headers?.["x-forwarded-host"];
  const forwardedHost = Array.isArray(rawForwarded)
    ? rawForwarded[0]
    : typeof rawForwarded === "string"
      ? rawForwarded.split(",")[0].trim()
      : "";
  if (forwardedHost) return forwardedHost;
  return req.get ? req.get("host") : req.headers?.["host"];
}

function applyCorsHeaders(req: any, res: any): void {
  const reqHost = resolveRequestHost(req);
  const origin = req.headers?.["origin"] as string | undefined;
  if (res.setHeader) {
    res.setHeader("Vary", "Origin");
    if (origin && isOriginAuthorized(origin, reqHost)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }
  }
}

function buildCanonicalSigningUrl(rawUrl: string, reqHost?: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (!isOriginAuthorized(parsed.origin, reqHost)) return null;
    const allowedPaths = ["/sign", "/fr/sign", "/client-signature", "/fr/client-signature"];
    if (!allowedPaths.includes(parsed.pathname)) return null;
    const token = parsed.searchParams.get("session") || "";
    if (!/^[a-zA-Z0-9_-]{32,128}$/.test(token)) return null;
    return `${parsed.origin}${parsed.pathname}?session=${encodeURIComponent(token)}`;
  } catch {
    return null;
  }
}

async function fetchFirestoreSessionDoc(sessionToken: string): Promise<{
  ok: boolean;
  fields?: Record<string, { stringValue?: string; integerValue?: string }>;
}> {
  const cfg = getFirebaseClientConfig();
  if (!cfg.apiKey) {
    return { ok: false };
  }

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    cfg.projectId
  )}/databases/${encodeURIComponent(
    cfg.firestoreDatabaseId
  )}/documents/signing_sessions/${encodeURIComponent(sessionToken)}?key=${encodeURIComponent(
    cfg.apiKey
  )}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(endpoint, {
      method: "GET",
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false };
    }
    const docJson = (await response.json()) as {
      fields?: Record<string, { stringValue?: string; integerValue?: string }>;
    };
    return { ok: true, fields: docJson?.fields || {} };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Verifies a completed signing session directly via the Firestore REST API using
 * the public Firebase Web API key (enforcing deployed firestore.rules without requiring Admin SDK IAM).
 */
async function fetchCompletedSessionVerification(
  sessionToken: string,
  expectedSha256Hex: string
): Promise<
  | {
      verified: true;
      carrierName: string;
      formCode: string;
      clientDisplayName: string;
      signerOrder: number;
      totalSigners: number;
      nextSessionToken: string;
      nextSealedInvite: string;
    }
  | { verified: false; reason: string }
> {
  const docRes = await fetchFirestoreSessionDoc(sessionToken);
  if (!docRes.ok || !docRes.fields) {
    return { verified: false, reason: "session_not_found_or_denied" };
  }

  const fields = docRes.fields;
  const status = fields.status?.stringValue || "";
  const storedHash = (fields.signedSha256Hex?.stringValue || "").toLowerCase();

  if (status !== "completed" || storedHash !== expectedSha256Hex) {
    return { verified: false, reason: "session_not_completed_or_hash_mismatch" };
  }

  const signerOrderRaw = Number(fields.signerOrder?.integerValue || 1);
  const totalSignersRaw = Number(fields.totalSigners?.integerValue || 1);

  return {
    verified: true,
    carrierName: stripHeaderBreaks(fields.carrierName?.stringValue || "Carrier", 120),
    formCode: stripHeaderBreaks(fields.formCode?.stringValue || "Document", 120),
    clientDisplayName: stripHeaderBreaks(fields.clientDisplayName?.stringValue || "Client", 160),
    signerOrder: Number.isFinite(signerOrderRaw) ? Math.max(1, Math.min(5, signerOrderRaw)) : 1,
    totalSigners: Number.isFinite(totalSignersRaw) ? Math.max(1, Math.min(5, totalSignersRaw)) : 1,
    nextSessionToken: (fields.nextSessionToken?.stringValue || "").trim(),
    nextSealedInvite: (fields.nextSealedInvite?.stringValue || "").trim(),
  };
}

function recordNotificationSent(sessionToken: string): boolean {
  const now = Date.now();
  if (notifiedTokensCache.has(sessionToken)) {
    return false;
  }
  if (notifiedTokensCache.size >= 1000) {
    const oldestKey = notifiedTokensCache.keys().next().value;
    if (oldestKey) notifiedTokensCache.delete(oldestKey);
  }
  notifiedTokensCache.set(sessionToken, now);
  return true;
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: boolean; status: number; detail?: string }> {
  const payload: Record<string, unknown> = {
    from: params.from,
    to: [params.to],
    subject: params.subject,
    html: params.html,
    text: params.text,
  };
  if (params.replyTo) {
    payload.reply_to = params.replyTo;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.ok) {
    return { ok: true, status: response.status };
  }

  let detail = `HTTP ${response.status}`;
  try {
    const errJson = (await response.json()) as { message?: string; name?: string };
    if (typeof errJson?.message === "string" && errJson.message.trim()) {
      detail = errJson.message.trim().slice(0, 220);
    }
  } catch {
    // Keep HTTP status detail
  }
  console.warn(`[SIGNING RESEND ERROR] HTTP ${response.status} to ${params.to}: ${detail}`);
  return { ok: false, status: response.status, detail };
}

function buildInviteEmailContent(params: {
  recipientName: string;
  carrierName: string;
  formCode: string;
  canonicalSigningUrl: string;
  instructions: string;
  expiresAtIso: string;
  isFr: boolean;
  signerOrder?: number;
  totalSigners?: number;
  isSequentialHandoff?: boolean;
}) {
  const {
    recipientName,
    carrierName,
    formCode,
    canonicalSigningUrl,
    instructions,
    expiresAtIso,
    isFr,
    signerOrder = 1,
    totalSigners = 1,
    isSequentialHandoff = false,
  } = params;

  const parsedExp = expiresAtIso ? new Date(expiresAtIso) : null;
  const expiryText =
    parsedExp && !Number.isNaN(parsedExp.getTime())
      ? parsedExp.toLocaleDateString(isFr ? "fr-CA" : "en-CA")
      : "";

  const stepSuffix =
    totalSigners > 1
      ? isFr
        ? ` (Signataire ${signerOrder} sur ${totalSigners})`
        : ` (Signatory ${signerOrder} of ${totalSigners})`
      : "";

  const subject = stripHeaderBreaks(
    isFr
      ? `Signature demandée${stepSuffix} : ${formCode} (${carrierName})`
      : `Signature Requested${stepSuffix}: ${formCode} (${carrierName})`,
    180
  );

  const bodyLead = isSequentialHandoff
    ? isFr
      ? `Le signataire précédent a complété sa partie du document (${escapeHtml(carrierName)} — ${escapeHtml(formCode)}). C'est maintenant votre tour d'apposer votre signature manuscrite.`
      : `The previous signatory has completed their portion of (${escapeHtml(carrierName)} — ${escapeHtml(formCode)}). It is now your turn to apply your hand-drawn signature.`
    : isFr
      ? `Un document (${escapeHtml(carrierName)} — ${escapeHtml(formCode)}) est prêt pour votre signature manuscrite en ligne.`
      : `A document (${escapeHtml(carrierName)} — ${escapeHtml(formCode)}) is ready for your hand-drawn signature.`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 24px; line-height: 1.6;">
      <p style="font-size: 13px; color: #475569; margin: 0 0 8px;">Ahmed Bello · Licensed Financial Solutions${stepSuffix ? ` · ${escapeHtml(stepSuffix.trim())}` : ""}</p>
      <h1 style="font-size: 20px; margin: 0 0 16px; color: #0f2942;">${escapeHtml(subject)}</h1>
      <p>${isFr ? `Bonjour ${escapeHtml(recipientName || "")},` : `Hello ${escapeHtml(recipientName || "")},`}</p>
      <p>${bodyLead}</p>
      ${
        instructions
          ? `<div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px 16px; border-radius: 6px; margin: 16px 0; font-size: 13px;">${escapeHtml(instructions)}</div>`
          : ""
      }
      <p style="margin: 24px 0;">
        <a href="${escapeHtml(canonicalSigningUrl)}" style="display: inline-block; background: #0f2942; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 22px; border-radius: 6px;">
          ${isFr ? "Ouvrir et signer le document" : "Review & Sign Document"}
        </a>
      </p>
      ${
        expiryText
          ? `<p style="font-size: 12px; color: #64748b;">
              ${
                isFr
                  ? `Ce lien personnel et chiffré expire le ${escapeHtml(expiryText)}.`
                  : `This private tokenized link expires on ${escapeHtml(expiryText)}.`
              }
            </p>`
          : ""
      }
    </div>
  `;

  const text = `${subject}\n\n${canonicalSigningUrl}\n\n${instructions ? `Note: ${instructions}\n` : ""}${expiryText ? `Expires: ${expiryText}` : ""}`;

  return { subject, html, text };
}

/**
 * POST /api/signing/seal-invites
 * Authenticated Admin-only endpoint encrypting future sequential signatory invites
 * with AES-256-GCM bound to prevSessionToken so no email PII is stored in signing_sessions.
 */
export async function handleSigningSealInvites(req: any, res: any) {
  applyCorsHeaders(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader?.("Allow", "POST, OPTIONS");
    return res.status(405).json({ success: false, error: "method_not_allowed" });
  }

  const reqHost = resolveRequestHost(req);
  const origin = req.headers?.["origin"] as string | undefined;
  const referer = req.headers?.["referer"] as string | undefined;
  if (origin && !isOriginAuthorized(origin, reqHost)) {
    return res.status(403).json({ success: false, error: "unauthorized_origin" });
  }
  if (!origin && referer && !isOriginAuthorized(referer, reqHost)) {
    return res.status(403).json({ success: false, error: "unauthorized_origin" });
  }

  const clientIp = resolveClientIp(req);
  if (!checkIpRateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: "rate_limit_exceeded" });
  }

  const authHeader = String(req.headers?.["authorization"] || "");
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: "missing_bearer_token" });
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ success: false, error: "empty_token" });
  }

  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(idToken);
  } catch {
    return res.status(401).json({ success: false, error: "invalid_token" });
  }

  if (!decoded.email_verified || decoded.email?.toLowerCase() !== SIGNING_ADMIN_EMAIL) {
    return res.status(403).json({ success: false, error: "forbidden_admin_only" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ success: false, error: "invalid_json" });
    }
  }
  body = body || {};

  const items = Array.isArray(body.items) ? body.items : null;
  if (!items || items.length === 0 || items.length > 4) {
    return res.status(400).json({ success: false, error: "invalid_seal_items" });
  }

  if (!getInviteSealingKey()) {
    return res.status(200).json({
      success: true,
      sealingEnabled: false,
      sealedByPrevToken: {},
    });
  }

  const sealedByPrevToken: Record<string, string> = {};
  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== "object") {
      return res.status(400).json({ success: false, error: "invalid_seal_item" });
    }
    const prevSessionToken = typeof rawItem.prevSessionToken === "string" ? rawItem.prevSessionToken.trim() : "";
    const nextSessionToken = typeof rawItem.nextSessionToken === "string" ? rawItem.nextSessionToken.trim() : "";
    const recipientEmail =
      typeof rawItem.recipientEmail === "string" ? rawItem.recipientEmail.trim().toLowerCase().slice(0, 120) : "";
    const recipientName =
      typeof rawItem.recipientName === "string" ? stripHeaderBreaks(rawItem.recipientName, 160) : "";
    const carrierName =
      typeof rawItem.carrierName === "string" ? stripHeaderBreaks(rawItem.carrierName, 120) : "";
    const formCode =
      typeof rawItem.formCode === "string" ? stripHeaderBreaks(rawItem.formCode, 120) : "";
    const signingUrl =
      typeof rawItem.signingUrl === "string" ? buildCanonicalSigningUrl(rawItem.signingUrl.trim(), reqHost) : null;
    const instructions =
      typeof rawItem.instructions === "string" ? rawItem.instructions.trim().slice(0, 500) : "";
    const expiresAtIso =
      typeof rawItem.expiresAtIso === "string" ? rawItem.expiresAtIso.trim().slice(0, 40) : "";
    const language: "en" | "fr" = rawItem.language === "fr" ? "fr" : "en";
    const signerOrder = Number(rawItem.signerOrder || 2);
    const totalSigners = Number(rawItem.totalSigners || 2);

    if (
      !/^[a-zA-Z0-9_-]{32,128}$/.test(prevSessionToken) ||
      !/^[a-zA-Z0-9_-]{32,128}$/.test(nextSessionToken) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail) ||
      !carrierName ||
      !formCode ||
      !signingUrl
    ) {
      return res.status(400).json({ success: false, error: "invalid_seal_item_fields" });
    }

    const sealed = sealFutureInvite(
      {
        e: recipientEmail,
        n: recipientName,
        c: carrierName,
        f: formCode,
        u: signingUrl,
        i: instructions,
        x: expiresAtIso,
        l: language,
        o: Math.max(2, Math.min(5, Math.round(signerOrder))),
        t: Math.max(2, Math.min(5, Math.round(totalSigners))),
        nt: nextSessionToken,
      },
      prevSessionToken
    );

    if (sealed) {
      sealedByPrevToken[prevSessionToken] = sealed;
    }
  }

  return res.status(200).json({
    success: true,
    sealingEnabled: true,
    sealedByPrevToken,
  });
}

/**
 * POST /api/signing/send-invite
 * Authenticated Admin-only endpoint verifying Firebase Auth ID token
 * (no IAM roles required) and dispatching a clean signing invitation via Resend.
 */
export async function handleSigningSendInvite(req: any, res: any) {
  applyCorsHeaders(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader?.("Allow", "POST, OPTIONS");
    return res.status(405).json({ success: false, error: "method_not_allowed" });
  }

  const reqHost = resolveRequestHost(req);
  const origin = req.headers?.["origin"] as string | undefined;
  const referer = req.headers?.["referer"] as string | undefined;
  if (origin && !isOriginAuthorized(origin, reqHost)) {
    return res.status(403).json({ success: false, error: "unauthorized_origin" });
  }
  if (!origin && referer && !isOriginAuthorized(referer, reqHost)) {
    return res.status(403).json({ success: false, error: "unauthorized_origin" });
  }

  const clientIp = resolveClientIp(req);
  if (!checkIpRateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: "rate_limit_exceeded" });
  }

  const authHeader = String(req.headers?.["authorization"] || "");
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, error: "missing_bearer_token" });
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return res.status(401).json({ success: false, error: "empty_token" });
  }

  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(idToken);
  } catch {
    return res.status(401).json({ success: false, error: "invalid_token" });
  }

  if (!decoded.email_verified || decoded.email?.toLowerCase() !== SIGNING_ADMIN_EMAIL) {
    return res.status(403).json({ success: false, error: "forbidden_admin_only" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ success: false, error: "invalid_json" });
    }
  }
  body = body || {};

  if (
    typeof body.recipientEmail !== "string" ||
    typeof body.formCode !== "string" ||
    typeof body.carrierName !== "string" ||
    typeof body.signingUrl !== "string"
  ) {
    return res.status(400).json({ success: false, error: "invalid_invite_payload" });
  }

  const recipientEmail = body.recipientEmail.trim().toLowerCase().slice(0, 120);
  const recipientName =
    typeof body.recipientName === "string" ? stripHeaderBreaks(body.recipientName, 160) : "";
  const carrierName = stripHeaderBreaks(body.carrierName, 120);
  const formCode = stripHeaderBreaks(body.formCode, 120);
  const canonicalSigningUrl = buildCanonicalSigningUrl(body.signingUrl.trim(), reqHost);
  const instructions =
    typeof body.instructions === "string" ? body.instructions.trim().slice(0, 500) : "";
  const expiresAtIso =
    typeof body.expiresAtIso === "string" ? body.expiresAtIso.trim().slice(0, 40) : "";
  const isFr = body.language === "fr";
  const signerOrder =
    typeof body.signerOrder === "number" && Number.isFinite(body.signerOrder)
      ? Math.max(1, Math.min(5, Math.round(body.signerOrder)))
      : 1;
  const totalSigners =
    typeof body.totalSigners === "number" && Number.isFinite(body.totalSigners)
      ? Math.max(1, Math.min(5, Math.round(body.totalSigners)))
      : 1;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail) || !formCode || !carrierName) {
    return res.status(400).json({ success: false, error: "invalid_invite_payload" });
  }

  if (!canonicalSigningUrl) {
    return res.status(400).json({ success: false, error: "invalid_signing_url" });
  }

  const resendKey = cleanEnvValue(process.env.RESEND_API_KEY || process.env.RESENT_API_KEY);
  if (!resendKey) {
    console.warn("[SIGNING INVITE]: RESEND_API_KEY is not configured; returning manual link fallback.");
    return res.status(200).json({
      success: true,
      emailSent: false,
      reason: "resend_not_configured",
      message:
        "Server email delivery (RESEND_API_KEY) is not configured in this environment. Use Open in Email App or Copy Link below.",
    });
  }

  const fromEmail = cleanEnvValue(process.env.CONTACT_FROM_EMAIL) || siteConfig.defaultFromEmail;
  const replyToEmail = cleanEnvValue(process.env.SIGNING_REPLY_TO_EMAIL) || SIGNING_ADMIN_EMAIL;

  const { subject, html, text } = buildInviteEmailContent({
    recipientName,
    carrierName,
    formCode,
    canonicalSigningUrl,
    instructions,
    expiresAtIso,
    isFr,
    signerOrder,
    totalSigners,
  });

  try {
    const sendRes = await sendViaResend({
      apiKey: resendKey,
      from: fromEmail,
      to: recipientEmail,
      replyTo: replyToEmail,
      subject,
      html,
      text,
    });
    return res.status(200).json({
      success: true,
      emailSent: sendRes.ok,
      reason: sendRes.ok ? undefined : `resend_http_${sendRes.status}`,
      message: sendRes.ok
        ? "Invitation email sent."
        : `Email provider rejected delivery (${sendRes.detail || `HTTP ${sendRes.status}`}). Share via Open in Email App or Copy Link.`,
    });
  } catch (err: any) {
    console.warn("[SIGNING INVITE FETCH ERROR]:", err?.message || err);
    return res.status(200).json({
      success: true,
      emailSent: false,
      reason: "resend_network_error",
      message: "Email delivery service unreachable; share via Open in Email App or Copy Link.",
    });
  }
}

/**
 * POST /api/signing/notify-completed
 * Origin-checked, rate-limited notification endpoint verifying session completion
 * against Firestore. If nextSessionToken exists, verifies it unlocked to 'pending'
 * and emails the next sequential signatory using the sealed invite; otherwise
 * notifies the advisor's inbox that all signatories have finished.
 */
export async function handleSigningNotifyCompleted(req: any, res: any) {
  applyCorsHeaders(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader?.("Allow", "POST, OPTIONS");
    return res.status(405).json({ success: false, error: "method_not_allowed" });
  }

  const reqHost = resolveRequestHost(req);
  const origin = req.headers?.["origin"] as string | undefined;
  const referer = req.headers?.["referer"] as string | undefined;
  const isOriginValid =
    (origin && isOriginAuthorized(origin, reqHost)) ||
    (referer && isOriginAuthorized(referer, reqHost));

  if (!isOriginValid) {
    return res.status(403).json({ success: false, error: "unauthorized_origin" });
  }

  const clientIp = resolveClientIp(req);
  if (!checkIpRateLimit(clientIp)) {
    return res.status(429).json({ success: false, error: "rate_limit_exceeded" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ success: false, error: "invalid_json" });
    }
  }
  body = body || {};

  if (typeof body.sessionToken !== "string" || typeof body.signedSha256Hex !== "string") {
    return res.status(400).json({ success: false, error: "invalid_completion_payload" });
  }

  const sessionToken = body.sessionToken.trim();
  const signedSha256Hex = body.signedSha256Hex.trim().toLowerCase();

  if (!/^[a-zA-Z0-9_-]{32,128}$/.test(sessionToken) || !/^[a-f0-9]{64}$/.test(signedSha256Hex)) {
    return res.status(400).json({ success: false, error: "invalid_completion_payload" });
  }

  const sessionCheck = await fetchCompletedSessionVerification(sessionToken, signedSha256Hex);
  if (!sessionCheck.verified) {
    return res.status(403).json({ success: false, error: sessionCheck.reason });
  }

  const resendKey = cleanEnvValue(process.env.RESEND_API_KEY || process.env.RESENT_API_KEY);
  const fromEmail = cleanEnvValue(process.env.CONTACT_FROM_EMAIL) || siteConfig.defaultFromEmail;
  const replyToEmail = cleanEnvValue(process.env.SIGNING_REPLY_TO_EMAIL) || SIGNING_ADMIN_EMAIL;

  // Multi-signatory sequential handoff: email Signatory k+1 when nextSessionToken unlocked cleanly
  if (sessionCheck.nextSessionToken && /^[a-zA-Z0-9_-]{32,128}$/.test(sessionCheck.nextSessionToken)) {
    const nextDoc = await fetchFirestoreSessionDoc(sessionCheck.nextSessionToken);
    const nextStatus = nextDoc.ok ? nextDoc.fields?.status?.stringValue : "";
    if (nextStatus !== "pending") {
      return res.status(200).json({
        success: true,
        handedOff: false,
        emailSent: false,
        nextSignerNotified: false,
      });
    }

    if (!recordNotificationSent(sessionToken)) {
      return res.status(200).json({
        success: true,
        handedOff: true,
        emailSent: false,
        nextSignerNotified: false,
        duplicate: true,
      });
    }

    if (!resendKey) {
      return res.status(200).json({
        success: true,
        handedOff: true,
        emailSent: false,
        nextSignerNotified: false,
      });
    }

    const sealedRaw =
      sessionCheck.nextSealedInvite ||
      (typeof body.nextSealedInvite === "string" ? body.nextSealedInvite.trim() : "");
    const unsealed = sealedRaw ? unsealFutureInvite(sealedRaw, sessionToken) : null;

    if (!unsealed || unsealed.nt !== sessionCheck.nextSessionToken) {
      return res.status(200).json({
        success: true,
        handedOff: true,
        emailSent: false,
        nextSignerNotified: false,
      });
    }

    const canonicalUrl = buildCanonicalSigningUrl(unsealed.u, reqHost);
    if (!canonicalUrl) {
      return res.status(200).json({
        success: true,
        handedOff: true,
        emailSent: false,
        nextSignerNotified: false,
      });
    }

    const { subject, html, text } = buildInviteEmailContent({
      recipientName: unsealed.n,
      carrierName: unsealed.c,
      formCode: unsealed.f,
      canonicalSigningUrl: canonicalUrl,
      instructions: unsealed.i,
      expiresAtIso: unsealed.x,
      isFr: unsealed.l === "fr",
      signerOrder: unsealed.o,
      totalSigners: unsealed.t,
      isSequentialHandoff: true,
    });

    try {
      const sendRes = await sendViaResend({
        apiKey: resendKey,
        from: fromEmail,
        to: unsealed.e,
        replyTo: replyToEmail,
        subject,
        html,
        text,
      });
      return res.status(200).json({
        success: true,
        handedOff: true,
        emailSent: sendRes.ok,
        nextSignerNotified: sendRes.ok,
      });
    } catch {
      return res.status(200).json({
        success: true,
        handedOff: true,
        emailSent: false,
        nextSignerNotified: false,
      });
    }
  }

  // Final signatory (or single signatory): notify advisor inbox
  if (!resendKey) {
    return res.status(200).json({ success: true, handedOff: false, emailSent: false });
  }

  if (!recordNotificationSent(sessionToken)) {
    return res.status(200).json({ success: true, handedOff: false, emailSent: false, duplicate: true });
  }

  const safeBaseUrl =
    origin && isOriginAuthorized(origin, reqHost)
      ? origin.replace(/\/+$/, "")
      : (cleanEnvValue(process.env.APP_URL) || "https://www.ahmedbello.com").replace(/\/+$/, "");
  const inboxUrl = `${safeBaseUrl}/sign?admin=inbox`;

  const rawAdvisorTargets = cleanEnvValue(process.env.CONTACT_TO_EMAIL) || SIGNING_ADMIN_EMAIL;
  const toAdvisor =
    rawAdvisorTargets
      .split(/[,;\s]+/)
      .map((e) => e.trim())
      .find((e) => e.includes("@")) || SIGNING_ADMIN_EMAIL;

  const multiSignerBadge =
    sessionCheck.totalSigners > 1
      ? ` (All ${sessionCheck.totalSigners} Signatories Completed)`
      : "";

  const subject = stripHeaderBreaks(
    `Signed Form Returned: ${sessionCheck.formCode} — ${sessionCheck.clientDisplayName}${multiSignerBadge}`,
    180
  );

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 24px; line-height: 1.6;">
      <h2 style="font-size: 18px; color: #0f2942; margin: 0 0 12px;">${escapeHtml(subject)}</h2>
      <p>${
        sessionCheck.totalSigners > 1
          ? `All ${sessionCheck.totalSigners} signatories have sequentially signed and returned the cumulative PDF to your portal inbox.`
          : "A client has signed and submitted a prepared PDF back to your portal inbox."
      }</p>
      <ul style="padding-left: 18px; font-size: 14px;">
        <li><strong>Carrier:</strong> ${escapeHtml(sessionCheck.carrierName)}</li>
        <li><strong>Form:</strong> ${escapeHtml(sessionCheck.formCode)}</li>
        <li><strong>Client / Signer:</strong> ${escapeHtml(sessionCheck.clientDisplayName)}</li>
        <li><strong>SHA-256:</strong> <code>${escapeHtml(signedSha256Hex)}</code></li>
      </ul>
      <p style="margin: 20px 0;">
        <a href="${escapeHtml(inboxUrl)}" style="display: inline-block; background: #0f2942; color: #ffffff; text-decoration: none; font-weight: 600; padding: 10px 18px; border-radius: 6px;">
          Open Admin Signing Inbox
        </a>
      </p>
    </div>
  `;

  const textBody = `${subject}\nSHA-256: ${signedSha256Hex}\nOpen inbox: ${inboxUrl}`;

  try {
    let sendRes = await sendViaResend({
      apiKey: resendKey,
      from: fromEmail,
      to: toAdvisor,
      subject,
      html,
      text: textBody,
    });
    if (!sendRes.ok && fromEmail !== "Ahmed Bello Notifications <onboarding@resend.dev>") {
      sendRes = await sendViaResend({
        apiKey: resendKey,
        from: "Ahmed Bello Notifications <onboarding@resend.dev>",
        to: toAdvisor,
        subject,
        html,
        text: textBody,
      });
    }
    return res.status(200).json({
      success: true,
      handedOff: false,
      emailSent: sendRes.ok,
      advisorNotified: sendRes.ok,
    });
  } catch {
    return res.status(200).json({
      success: true,
      handedOff: false,
      emailSent: false,
      advisorNotified: false,
    });
  }
}
