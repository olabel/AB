import { getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import path from "path";
import { siteConfig } from "../config/site.ts";
import { checkIpRateLimit } from "../services/contactEmailService.ts";
import { isOriginAuthorized, resolveClientIp } from "./apiHandlers.ts";

const SIGNING_ADMIN_EMAIL = (process.env.SIGNING_ADMIN_EMAIL || "olabel@gmail.com")
  .trim()
  .toLowerCase();

interface FirebaseClientConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const notifiedTokensCache = new Map<string, number>();

function getFirebaseClientConfig(): FirebaseClientConfig {
  const configPath = path.resolve(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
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
      // Fallback below
    }
  }
  return {
    projectId: "gen-lang-client-0965908297",
    apiKey: "",
    firestoreDatabaseId: "ai-studio-ahmedbello-3f199e5d-2f68-40ab-9178-afc5562b8889",
  };
}

function getAuthVerifier() {
  const { projectId } = getFirebaseClientConfig();
  const app = getApps().length > 0 ? getApp() : initializeApp({ projectId });
  return getAuth(app);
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

/**
 * Verifies a completed signing session directly via the Firestore REST API using
 * the public Firebase Web API key (enforcing deployed firestore.rules without requiring Admin SDK IAM).
 */
async function fetchCompletedSessionVerification(
  sessionToken: string,
  expectedSha256Hex: string
): Promise<
  | { verified: true; carrierName: string; formCode: string; clientDisplayName: string }
  | { verified: false; reason: string }
> {
  const cfg = getFirebaseClientConfig();
  if (!cfg.apiKey) {
    return { verified: false, reason: "firebase_api_key_unavailable" };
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
      return { verified: false, reason: "session_not_found_or_denied" };
    }
    const docJson = (await response.json()) as {
      fields?: Record<string, { stringValue?: string }>;
    };
    const fields = docJson?.fields || {};
    const status = fields.status?.stringValue || "";
    const storedHash = (fields.signedSha256Hex?.stringValue || "").toLowerCase();

    if (status !== "completed" || storedHash !== expectedSha256Hex) {
      return { verified: false, reason: "session_not_completed_or_hash_mismatch" };
    }

    return {
      verified: true,
      carrierName: stripHeaderBreaks(fields.carrierName?.stringValue || "Carrier", 120),
      formCode: stripHeaderBreaks(fields.formCode?.stringValue || "Document", 120),
      clientDisplayName: stripHeaderBreaks(fields.clientDisplayName?.stringValue || "Client", 160),
    };
  } catch {
    return { verified: false, reason: "session_verification_unavailable" };
  } finally {
    clearTimeout(timeoutId);
  }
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
    decoded = await getAuthVerifier().verifyIdToken(idToken);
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
  const parsedExp = expiresAtIso ? new Date(expiresAtIso) : null;
  const expiryText =
    parsedExp && !Number.isNaN(parsedExp.getTime())
      ? parsedExp.toLocaleDateString(isFr ? "fr-CA" : "en-CA")
      : "";

  const subject = stripHeaderBreaks(
    isFr
      ? `Signature demandée : ${formCode} (${carrierName})`
      : `Signature Requested: ${formCode} (${carrierName})`,
    180
  );

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 24px; line-height: 1.6;">
      <p style="font-size: 13px; color: #475569; margin: 0 0 8px;">Ahmed Bello · Licensed Financial Solutions</p>
      <h1 style="font-size: 20px; margin: 0 0 16px; color: #0f2942;">${escapeHtml(subject)}</h1>
      <p>${isFr ? `Bonjour ${escapeHtml(recipientName || "")},` : `Hello ${escapeHtml(recipientName || "")},`}</p>
      <p>${
        isFr
          ? `Un document (${escapeHtml(carrierName)} — ${escapeHtml(formCode)}) est prêt pour votre signature manuscrite en ligne.`
          : `A document (${escapeHtml(carrierName)} — ${escapeHtml(formCode)}) is ready for your hand-drawn signature.`
      }</p>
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
      <p style="font-size: 12px; color: #64748b;">
        ${
          isFr
            ? `Ce lien personnel et chiffré expire le ${escapeHtml(expiryText)}.`
            : `This private tokenized link expires on ${escapeHtml(expiryText)}.`
        }
      </p>
    </div>
  `;

  const text = `${subject}\n\n${canonicalSigningUrl}\n\n${instructions ? `Note: ${instructions}\n` : ""}${expiryText ? `Expires: ${expiryText}` : ""}`;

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
 * against Firestore before notifying the advisor's inbox.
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
  if (!resendKey) {
    return res.status(200).json({ success: true, emailSent: false });
  }

  if (!recordNotificationSent(sessionToken)) {
    return res.status(200).json({ success: true, emailSent: false, duplicate: true });
  }

  const safeBaseUrl =
    origin && isOriginAuthorized(origin, reqHost)
      ? origin.replace(/\/+$/, "")
      : (cleanEnvValue(process.env.APP_URL) || "https://www.ahmedbello.com").replace(/\/+$/, "");
  const inboxUrl = `${safeBaseUrl}/sign?admin=inbox`;

  const fromEmail = cleanEnvValue(process.env.CONTACT_FROM_EMAIL) || siteConfig.defaultFromEmail;
  const rawAdvisorTargets = cleanEnvValue(process.env.CONTACT_TO_EMAIL) || SIGNING_ADMIN_EMAIL;
  const toAdvisor =
    rawAdvisorTargets
      .split(/[,;\s]+/)
      .map((e) => e.trim())
      .find((e) => e.includes("@")) || SIGNING_ADMIN_EMAIL;
  const subject = stripHeaderBreaks(
    `Signed Form Returned: ${sessionCheck.formCode} — ${sessionCheck.clientDisplayName}`,
    180
  );

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 24px; line-height: 1.6;">
      <h2 style="font-size: 18px; color: #0f2942; margin: 0 0 12px;">${escapeHtml(subject)}</h2>
      <p>A client has signed and submitted a prepared PDF back to your portal inbox.</p>
      <ul style="padding-left: 18px; font-size: 14px;">
        <li><strong>Carrier:</strong> ${escapeHtml(sessionCheck.carrierName)}</li>
        <li><strong>Form:</strong> ${escapeHtml(sessionCheck.formCode)}</li>
        <li><strong>Client:</strong> ${escapeHtml(sessionCheck.clientDisplayName)}</li>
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
    return res.status(200).json({ success: true, emailSent: sendRes.ok });
  } catch {
    return res.status(200).json({ success: true, emailSent: false });
  }
}
