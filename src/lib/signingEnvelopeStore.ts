import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentReference,
} from "firebase/firestore";
import {
  auth,
  db,
  handleFirestoreError,
  isAuthorizedSigningAdmin,
  OperationType,
  validateFirestoreConnection,
} from "./firebaseClient.ts";
import {
  assertValidPdfBytes,
  computeBytesSha256,
  getResolvedCarrierName,
  inspectPdfPageCount,
  MAX_PDF_BYTES,
  MAX_PDF_PAGES,
} from "./pdfSigningEngine.ts";
import type {
  DocumentSetupState,
  EnvelopeDispatchResult,
  SignatureSlotConfig,
  SigningEnvelopeRecord,
  SigningSessionRecord,
} from "../types/signing.ts";

const RAW_CHUNK_BYTES = 450_000;
const MAX_CHUNKS = 80;

export function sanitizePdfFileName(raw: string, fallback = "Signed-Document.pdf"): string {
  const cleaned = String(raw || "")
    .replace(/[\u0000-\u001F\u007F/\\<>:"|?*]+/g, "-")
    .replace(/[^a-zA-Z0-9._\- ]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 155);
  const stem = cleaned.replace(/\.pdf$/i, "").trim();
  const base = stem || fallback.replace(/\.pdf$/i, "") || "Document";
  return `${base.slice(0, 155)}.pdf`;
}

function generateRandomId(byteLength: number): string {
  const arr = new Uint8Array(byteLength);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(arr);
  } else {
    throw new Error("Cryptographic random generator is unavailable in this browser.");
  }
  let base64 = "";
  for (let i = 0; i < arr.length; i++) {
    base64 += String.fromCharCode(arr[i]);
  }
  return btoa(base64).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const sliceLen = 0x2000;
  for (let i = 0; i < bytes.length; i += sliceLen) {
    const chunk = bytes.subarray(i, i + sliceLen);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToUint8(b64: string): Uint8Array {
  let binary: string;
  try {
    binary = atob(b64);
  } catch {
    throw new Error("Malformed base64 chunk data.");
  }
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function timestampToIso(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (ts && typeof ts === "object" && "toDate" in ts && typeof (ts as any).toDate === "function") {
    return (ts as any).toDate().toISOString();
  }
  if (typeof ts === "string") return ts;
  return new Date().toISOString();
}

async function splitAndPrepareChunks(pdfBytes: Uint8Array): Promise<
  Array<{
    index: number;
    dataB64: string;
    sha256Hex: string;
  }>
> {
  assertValidPdfBytes(pdfBytes);
  const totalChunks = Math.ceil(pdfBytes.byteLength / RAW_CHUNK_BYTES);
  if (totalChunks < 1 || totalChunks > MAX_CHUNKS) {
    throw new Error("PDF exceeds the safe size limit for remote signing transfer.");
  }
  const chunks: Array<{ index: number; dataB64: string; sha256Hex: string }> = [];
  for (let i = 0; i < totalChunks; i++) {
    const start = i * RAW_CHUNK_BYTES;
    const end = Math.min(pdfBytes.byteLength, start + RAW_CHUNK_BYTES);
    const slice = pdfBytes.subarray(start, end);
    const sha256Hex = await computeBytesSha256(slice);
    chunks.push({
      index: i,
      dataB64: uint8ToBase64(slice),
      sha256Hex,
    });
  }
  return chunks;
}

async function writeChunkSubcollection(
  sessionToken: string,
  subcollectionName: "base_chunks" | "signed_chunks",
  chunks: Array<{ index: number; dataB64: string; sha256Hex: string }>
): Promise<void> {
  const BATCH_SIZE = 6;
  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const group = chunks.slice(i, i + BATCH_SIZE);
    for (const chunk of group) {
      const chunkRef = doc(db, "signing_sessions", sessionToken, subcollectionName, `chunk_${chunk.index}`);
      batch.set(chunkRef, {
        index: chunk.index,
        dataB64: chunk.dataB64,
        sha256Hex: chunk.sha256Hex,
      });
    }
    const path = `signing_sessions/${sessionToken}/${subcollectionName}`;
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

async function deleteDocRefsBatched(refs: DocumentReference[]): Promise<void> {
  const BATCH_SIZE = 200;
  for (let i = 0; i < refs.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const slice = refs.slice(i, i + BATCH_SIZE);
    for (const ref of slice) {
      batch.delete(ref);
    }
    await batch.commit();
  }
}

async function downloadAndVerifyChunks(
  sessionToken: string,
  subcollectionName: "base_chunks" | "signed_chunks",
  chunkCount: number
): Promise<Uint8Array> {
  if (!Number.isInteger(chunkCount) || chunkCount < 1 || chunkCount > MAX_CHUNKS) {
    throw new Error("Invalid PDF chunk count.");
  }
  const arrays: Uint8Array[] = [];
  let totalBytes = 0;

  for (let i = 0; i < chunkCount; i++) {
    const path = `signing_sessions/${sessionToken}/${subcollectionName}/chunk_${i}`;
    let snap;
    try {
      snap = await getDoc(doc(db, "signing_sessions", sessionToken, subcollectionName, `chunk_${i}`));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
    if (!snap.exists()) {
      throw new Error(`Missing PDF data chunk ${i + 1} of ${chunkCount}.`);
    }
    const data = snap.data() as { index?: unknown; dataB64?: unknown; sha256Hex?: unknown };
    if (
      data.index !== i ||
      typeof data.dataB64 !== "string" ||
      typeof data.sha256Hex !== "string"
    ) {
      throw new Error("Corrupted PDF chunk payload.");
    }
    const chunkBytes = base64ToUint8(data.dataB64);
    if (totalBytes + chunkBytes.byteLength > MAX_PDF_BYTES) {
      throw new Error("PDF exceeds the 25 MB safe reconstruction limit.");
    }
    const digest = await computeBytesSha256(chunkBytes);
    if (digest !== data.sha256Hex) {
      throw new Error("PDF chunk integrity verification failed.");
    }
    arrays.push(chunkBytes);
    totalBytes += chunkBytes.byteLength;
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const arr of arrays) {
    combined.set(arr, offset);
    offset += arr.byteLength;
  }
  assertValidPdfBytes(combined);
  return combined;
}

function sanitizeSlotsForDispatch(
  slots: SignatureSlotConfig[],
  pageCount: number
): SignatureSlotConfig[] {
  const seenIds = new Set<string>();
  return slots.slice(0, 25).map((s, idx) => {
    const rawId = String(s.id || `slot_${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
    const id = seenIds.has(rawId) || !rawId ? `slot_${idx + 1}_${generateRandomId(4)}` : rawId;
    seenIds.add(id);

    const safeW = Number.isFinite(s.width) ? Math.max(0.04, Math.min(0.95, s.width)) : 0.35;
    const safeH = Number.isFinite(s.height) ? Math.max(0.03, Math.min(0.6, s.height)) : 0.08;
    const safeX = Number.isFinite(s.x) ? Math.max(0, Math.min(1 - safeW, s.x)) : 0.08;
    const safeY = Number.isFinite(s.y) ? Math.max(0, Math.min(1 - safeH, s.y)) : 0.72;
    const safePage = Number.isFinite(s.pageNumber)
      ? Math.max(1, Math.min(pageCount, Math.round(s.pageNumber)))
      : 1;

    return {
      id,
      label: String(s.label || `Signature ${idx + 1}`).trim().slice(0, 120) || `Signature ${idx + 1}`,
      pageNumber: safePage,
      optional: Boolean(s.optional),
      x: Number(safeX.toFixed(4)),
      y: Number(safeY.toFixed(4)),
      width: Number(safeW.toFixed(4)),
      height: Number(safeH.toFixed(4)),
    };
  });
}

export async function createAndDispatchEnvelope(params: {
  setup: DocumentSetupState;
  slots: SignatureSlotConfig[];
  basePdfBytes: Uint8Array;
  recipientEmail: string;
  recipientNote: string;
  expiryDays: number;
  isFr?: boolean;
}): Promise<EnvelopeDispatchResult> {
  await validateFirestoreConnection();

  const currentUser = auth.currentUser;
  if (!isAuthorizedSigningAdmin(currentUser) || !currentUser) {
    throw new Error("Authorized admin Google sign-in is required to dispatch a signing link.");
  }

  const trimmedEmail = params.recipientEmail.trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error("Please enter a valid recipient email address.");
  }

  const verifiedPageCount = await inspectPdfPageCount(params.basePdfBytes);
  const safePageCount = Math.max(1, Math.min(MAX_PDF_PAGES, verifiedPageCount));
  const sanitizedSlots = sanitizeSlotsForDispatch(params.slots, safePageCount);

  if (sanitizedSlots.length === 0) {
    throw new Error("At least one signature box must be placed before dispatching.");
  }

  const carrierName = getResolvedCarrierName(params.setup).slice(0, 120) || "Carrier Form";
  const formCode = params.setup.formCode.trim().slice(0, 120) || "Untitled Form";
  const clientNames = params.setup.clientNames.trim().slice(0, 160) || "Signing Client";
  const instructions = params.recipientNote.trim().slice(0, 500);
  const safeExpiryDays = Math.max(1, Math.min(30, Math.round(params.expiryDays || 7)));

  const chunks = await splitAndPrepareChunks(params.basePdfBytes);
  const envelopeId = `env_${Date.now()}_${generateRandomId(9)}`;
  const sessionToken = generateRandomId(36); // 48 URL-safe chars (~288 bits)
  const expiresAtDate = new Date(Date.now() + safeExpiryDays * 86_400_000);
  const expiresAtTs = Timestamp.fromDate(expiresAtDate);

  // 1. Create capability-token scoped session (no email or contract PII)
  const sessionPath = `signing_sessions/${sessionToken}`;
  try {
    await setDoc(doc(db, "signing_sessions", sessionToken), {
      envelopeId,
      adminUid: currentUser.uid,
      carrierName,
      formCode,
      clientDisplayName: clientNames,
      instructions,
      pageCount: safePageCount,
      basePdfChunkCount: chunks.length,
      slots: sanitizedSlots,
      status: "pending",
      expiresAt: expiresAtTs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, sessionPath);
  }

  // 2. Upload base PDF chunks & 3. Create admin-private envelope record (clean rollback of subcollection + session on failure)
  try {
    await writeChunkSubcollection(sessionToken, "base_chunks", chunks);

    const envelopePath = `signing_envelopes/${envelopeId}`;
    const envelopePayload: Record<string, unknown> = {
      adminUid: currentUser.uid,
      adminEmail: (currentUser.email || "").toLowerCase().slice(0, 120),
      sessionToken,
      carrierName,
      formCode,
      clientNames,
      recipientEmail: trimmedEmail,
      status: "pending",
      emailSent: false,
      expiresAt: expiresAtTs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.setup.contractNumber.trim()) {
      envelopePayload.contractNumber = params.setup.contractNumber.trim().slice(0, 80);
    }
    if (instructions) {
      envelopePayload.recipientNote = instructions;
    }

    try {
      await setDoc(doc(db, "signing_envelopes", envelopeId), envelopePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, envelopePath);
    }
  } catch (err) {
    try {
      const chunkRefs = chunks.map((ch) =>
        doc(db, "signing_sessions", sessionToken, "base_chunks", `chunk_${ch.index}`)
      );
      await deleteDocRefsBatched(chunkRefs);
    } catch {
      // Best-effort subcollection rollback
    }
    await deleteDoc(doc(db, "signing_sessions", sessionToken)).catch(() => {});
    throw err;
  }

  const basePath = params.isFr ? "/fr/sign" : "/sign";
  const signingUrl = `${window.location.origin}${basePath}?session=${encodeURIComponent(sessionToken)}`;

  // 4. Ask server to email recipient via Resend (non-blocking if email service isn't configured)
  const inviteDispatch = await postSigningInviteRequest({
    currentUser,
    payload: {
      recipientEmail: trimmedEmail,
      recipientName: clientNames,
      carrierName,
      formCode,
      signingUrl,
      instructions,
      expiresAtIso: expiresAtDate.toISOString(),
      language: params.isFr ? "fr" : "en",
    },
  });

  if (inviteDispatch.emailSent) {
    try {
      await updateDoc(doc(db, "signing_envelopes", envelopeId), {
        emailSent: true,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal metadata update
    }
  }

  return {
    envelopeId,
    sessionToken,
    signingUrl,
    emailSent: inviteDispatch.emailSent,
    emailMessage: inviteDispatch.message,
    expiresAtIso: expiresAtDate.toISOString(),
  };
}

async function postSigningInviteRequest(params: {
  currentUser: NonNullable<typeof auth.currentUser>;
  payload: Record<string, unknown>;
}): Promise<{ emailSent: boolean; message: string }> {
  try {
    let idToken = await params.currentUser.getIdToken();
    let res = await fetch("/api/signing/send-invite", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(params.payload),
    });

    if (res.status === 401) {
      idToken = await params.currentUser.getIdToken(true);
      res = await fetch("/api/signing/send-invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(params.payload),
      });
    }

    const body = (await res.json().catch(() => ({}))) as {
      emailSent?: boolean;
      message?: string;
      error?: string;
    };

    if (!res.ok) {
      return {
        emailSent: false,
        message:
          body?.message ||
          (body?.error
            ? `Email request rejected (${body.error}).`
            : `Email request failed (HTTP ${res.status}).`),
      };
    }

    return {
      emailSent: Boolean(body?.emailSent),
      message:
        typeof body?.message === "string" && body.message.trim()
          ? body.message
          : body?.emailSent
            ? "Invitation email sent."
            : "Email service unavailable; use Open in Email App or Copy Link.",
    };
  } catch (err: any) {
    return {
      emailSent: false,
      message: err?.message
        ? `Network error contacting email service (${err.message}).`
        : "Network error contacting email service.",
    };
  }
}

export function buildSigningMailtoHref(params: {
  recipientEmail: string;
  recipientName?: string;
  carrierName: string;
  formCode: string;
  signingUrl: string;
  instructions?: string;
  expiresAtIso?: string;
  isFr?: boolean;
}): string {
  const {
    recipientEmail,
    recipientName,
    carrierName,
    formCode,
    signingUrl,
    instructions,
    expiresAtIso,
    isFr,
  } = params;
  const parsedExp = expiresAtIso ? new Date(expiresAtIso) : null;
  const expiryText =
    parsedExp && !Number.isNaN(parsedExp.getTime())
      ? parsedExp.toLocaleDateString(isFr ? "fr-CA" : "en-CA")
      : "";

  const subject = isFr
    ? `Signature demandee : ${formCode} (${carrierName})`
    : `Signature Requested: ${formCode} (${carrierName})`;

  const lines = isFr
    ? [
        `Bonjour${recipientName ? ` ${recipientName}` : ""},`,
        "",
        `Votre document (${carrierName} — ${formCode}) est pret pour votre signature manuscrite en ligne :`,
        signingUrl,
        ...(instructions ? ["", `Note : ${instructions}`] : []),
        ...(expiryText ? ["", `Ce lien expire le ${expiryText}.`] : []),
        "",
        "Cordialement,",
        "Ahmed Bello",
      ]
    : [
        `Hello${recipientName ? ` ${recipientName}` : ""},`,
        "",
        `Your document (${carrierName} — ${formCode}) is ready for your hand-drawn signature:`,
        signingUrl,
        ...(instructions ? ["", `Note: ${instructions}`] : []),
        ...(expiryText ? ["", `This private link expires on ${expiryText}.`] : []),
        "",
        "Warm regards,",
        "Ahmed Bello",
      ];

  const cleanEmail = encodeURIComponent(recipientEmail.trim());
  return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export async function listAndSyncAdminEnvelopes(): Promise<SigningEnvelopeRecord[]> {
  await validateFirestoreConnection();
  const currentUser = auth.currentUser;
  if (!isAuthorizedSigningAdmin(currentUser) || !currentUser) {
    throw new Error("Admin authentication required.");
  }

  const q = query(
    collection(db, "signing_envelopes"),
    orderBy("createdAt", "desc"),
    limit(50)
  );

  let snap;
  try {
    snap = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "signing_envelopes");
  }

  const records: SigningEnvelopeRecord[] = [];
  for (const docSnap of snap.docs) {
    const d = docSnap.data();
    const rec: SigningEnvelopeRecord = {
      id: docSnap.id,
      adminUid: String(d.adminUid || ""),
      adminEmail: String(d.adminEmail || ""),
      sessionToken: String(d.sessionToken || ""),
      carrierName: String(d.carrierName || ""),
      formCode: String(d.formCode || ""),
      contractNumber: d.contractNumber ? String(d.contractNumber) : undefined,
      clientNames: String(d.clientNames || ""),
      recipientEmail: String(d.recipientEmail || ""),
      recipientNote: d.recipientNote ? String(d.recipientNote) : undefined,
      status: (d.status as SigningEnvelopeRecord["status"]) || "pending",
      emailSent: Boolean(d.emailSent),
      expiresAtIso: timestampToIso(d.expiresAt),
      createdAtIso: timestampToIso(d.createdAt),
      updatedAtIso: timestampToIso(d.updatedAt),
      completedAtIso: d.completedAt ? timestampToIso(d.completedAt) : undefined,
      signedSha256Hex: d.signedSha256Hex ? String(d.signedSha256Hex) : undefined,
      signedPdfChunkCount:
        typeof d.signedPdfChunkCount === "number" ? d.signedPdfChunkCount : undefined,
      signedFileName: d.signedFileName ? String(d.signedFileName) : undefined,
    };

    // Sync completed status from the isolated signing_session when still marked pending
    if (rec.status === "pending" && rec.sessionToken) {
      try {
        const sessionSnap = await getDoc(doc(db, "signing_sessions", rec.sessionToken));
        if (sessionSnap.exists()) {
          const sd = sessionSnap.data();
          if (sd.status === "completed") {
            const syncPatch: Record<string, unknown> = {
              status: "completed",
              updatedAt: serverTimestamp(),
              completedAt: sd.signedAt || serverTimestamp(),
            };
            if (typeof sd.signedSha256Hex === "string" && /^[a-f0-9]{64}$/.test(sd.signedSha256Hex)) {
              syncPatch.signedSha256Hex = sd.signedSha256Hex;
              rec.signedSha256Hex = sd.signedSha256Hex;
            }
            if (
              typeof sd.signedPdfChunkCount === "number" &&
              Number.isInteger(sd.signedPdfChunkCount) &&
              sd.signedPdfChunkCount >= 1 &&
              sd.signedPdfChunkCount <= MAX_CHUNKS
            ) {
              syncPatch.signedPdfChunkCount = sd.signedPdfChunkCount;
              rec.signedPdfChunkCount = sd.signedPdfChunkCount;
            }
            if (typeof sd.signedFileName === "string") {
              const safeName = sanitizePdfFileName(sd.signedFileName, `${rec.formCode}-Signed.pdf`);
              syncPatch.signedFileName = safeName;
              rec.signedFileName = safeName;
            }
            rec.status = "completed";
            rec.completedAtIso = sd.signedAt ? timestampToIso(sd.signedAt) : new Date().toISOString();
            await updateDoc(doc(db, "signing_envelopes", rec.id), syncPatch);
          }
        }
      } catch {
        // Non-fatal sync attempt
      }
    }

    records.push(rec);
  }

  return records;
}

export async function downloadAdminSignedPdf(envelope: SigningEnvelopeRecord): Promise<{
  pdfBytes: Uint8Array;
  fileName: string;
  sha256Hex: string;
}> {
  const sessionPath = `signing_sessions/${envelope.sessionToken}`;
  let sessionSnap;
  try {
    sessionSnap = await getDoc(doc(db, "signing_sessions", envelope.sessionToken));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, sessionPath);
  }
  if (!sessionSnap.exists()) {
    throw new Error("Signing session record no longer exists.");
  }
  const sd = sessionSnap.data();
  const chunkCount = Number(sd.signedPdfChunkCount || envelope.signedPdfChunkCount || 0);
  const expectedHash = String(sd.signedSha256Hex || envelope.signedSha256Hex || "");
  const fileName = sanitizePdfFileName(
    String(sd.signedFileName || envelope.signedFileName || `${envelope.formCode}-Signed.pdf`)
  );

  const pdfBytes = await downloadAndVerifyChunks(
    envelope.sessionToken,
    "signed_chunks",
    chunkCount
  );

  const actualHash = await computeBytesSha256(pdfBytes);
  if (!expectedHash || actualHash !== expectedHash) {
    pdfBytes.fill(0);
    throw new Error("Signed PDF SHA-256 verification mismatch.");
  }

  // Verify the reconstructed payload actually parses cleanly as an unencrypted PDF
  await inspectPdfPageCount(pdfBytes);

  return {
    pdfBytes,
    fileName,
    sha256Hex: actualHash,
  };
}

export async function updateAdminEnvelopeStatus(
  envelope: SigningEnvelopeRecord,
  nextStatus: "revoked" | "archived"
): Promise<void> {
  const envPath = `signing_envelopes/${envelope.id}`;
  try {
    await updateDoc(doc(db, "signing_envelopes", envelope.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, envPath);
  }

  if (nextStatus === "revoked" && envelope.sessionToken) {
    const sessPath = `signing_sessions/${envelope.sessionToken}`;
    try {
      await updateDoc(doc(db, "signing_sessions", envelope.sessionToken), {
        status: "revoked",
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      if (error?.code !== "not-found") {
        handleFirestoreError(error, OperationType.UPDATE, sessPath);
      }
    }
  }
}

export async function deleteAdminEnvelope(envelope: SigningEnvelopeRecord): Promise<void> {
  if (envelope.sessionToken) {
    try {
      const baseSnap = await getDocs(
        collection(db, "signing_sessions", envelope.sessionToken, "base_chunks")
      );
      if (!baseSnap.empty) {
        await deleteDocRefsBatched(baseSnap.docs.map((ch) => ch.ref));
      }
      const signedSnap = await getDocs(
        collection(db, "signing_sessions", envelope.sessionToken, "signed_chunks")
      );
      if (!signedSnap.empty) {
        await deleteDocRefsBatched(signedSnap.docs.map((ch) => ch.ref));
      }
      await deleteDoc(doc(db, "signing_sessions", envelope.sessionToken));
    } catch (error: any) {
      if (error?.code !== "not-found") {
        handleFirestoreError(error, OperationType.DELETE, `signing_sessions/${envelope.sessionToken}`);
      }
    }
  }
  try {
    await deleteDoc(doc(db, "signing_envelopes", envelope.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `signing_envelopes/${envelope.id}`);
  }
}

export async function resendAdminInviteEmail(
  envelope: SigningEnvelopeRecord,
  isFr: boolean
): Promise<{ emailSent: boolean; message?: string }> {
  const currentUser = auth.currentUser;
  if (!isAuthorizedSigningAdmin(currentUser) || !currentUser) {
    throw new Error("Admin sign-in required.");
  }
  const basePath = isFr ? "/fr/sign" : "/sign";
  const signingUrl = `${window.location.origin}${basePath}?session=${encodeURIComponent(
    envelope.sessionToken
  )}`;
  const dispatch = await postSigningInviteRequest({
    currentUser,
    payload: {
      recipientEmail: envelope.recipientEmail,
      recipientName: envelope.clientNames,
      carrierName: envelope.carrierName,
      formCode: envelope.formCode,
      signingUrl,
      instructions: envelope.recipientNote || "",
      expiresAtIso: envelope.expiresAtIso,
      language: isFr ? "fr" : "en",
    },
  });
  if (dispatch.emailSent) {
    await updateDoc(doc(db, "signing_envelopes", envelope.id), {
      emailSent: true,
      updatedAt: serverTimestamp(),
    });
  }
  return { emailSent: dispatch.emailSent, message: dispatch.message };
}

export async function loadRecipientSigningSession(sessionToken: string): Promise<{
  status: "ready" | "completed" | "revoked" | "expired" | "not_found";
  session?: SigningSessionRecord;
  basePdfBytes?: Uint8Array;
}> {
  await validateFirestoreConnection();
  if (!/^[a-zA-Z0-9_-]{32,128}$/.test(sessionToken)) {
    return { status: "not_found" };
  }

  let snap;
  try {
    snap = await getDoc(doc(db, "signing_sessions", sessionToken));
  } catch {
    return { status: "not_found" };
  }
  if (!snap.exists()) {
    return { status: "not_found" };
  }

  const d = snap.data();
  const expiresAtIso = timestampToIso(d.expiresAt);
  if (new Date(expiresAtIso).getTime() <= Date.now()) {
    return { status: "expired" };
  }

  const pageCount = Math.max(1, Math.min(MAX_PDF_PAGES, Number(d.pageCount || 1)));
  const rawSlots = Array.isArray(d.slots) ? (d.slots as SignatureSlotConfig[]) : [];
  const validSlots = sanitizeSlotsForDispatch(rawSlots, pageCount);

  const session: SigningSessionRecord = {
    sessionToken,
    envelopeId: String(d.envelopeId || ""),
    adminUid: String(d.adminUid || ""),
    carrierName: String(d.carrierName || ""),
    formCode: String(d.formCode || ""),
    clientDisplayName: String(d.clientDisplayName || ""),
    instructions: String(d.instructions || ""),
    pageCount,
    basePdfChunkCount: Number(d.basePdfChunkCount || 0),
    slots: validSlots,
    status: (d.status as SigningSessionRecord["status"]) || "pending",
    expiresAtIso,
    signedPdfChunkCount:
      typeof d.signedPdfChunkCount === "number" ? d.signedPdfChunkCount : undefined,
    signedSha256Hex: d.signedSha256Hex ? String(d.signedSha256Hex) : undefined,
    signedFileName: d.signedFileName ? sanitizePdfFileName(String(d.signedFileName)) : undefined,
    signedSlotCount: typeof d.signedSlotCount === "number" ? d.signedSlotCount : undefined,
  };

  if (session.status === "completed") {
    return { status: "completed", session };
  }
  if (session.status === "revoked") {
    return { status: "revoked", session };
  }

  if (session.slots.length === 0) {
    return { status: "not_found" };
  }

  const basePdfBytes = await downloadAndVerifyChunks(
    sessionToken,
    "base_chunks",
    session.basePdfChunkCount
  );

  return {
    status: "ready",
    session,
    basePdfBytes,
  };
}

export async function submitRecipientSignedPdf(params: {
  session: SigningSessionRecord;
  pdfBytes: Uint8Array;
  sha256Hex: string;
  fileName: string;
  signedSlotCount: number;
  isFr?: boolean;
}): Promise<{ returnedToAdmin: boolean; advisorNotified: boolean }> {
  const { session, pdfBytes, sha256Hex, fileName, signedSlotCount } = params;
  const safeFileName = sanitizePdfFileName(fileName, `${session.formCode}-Signed.pdf`);
  const chunks = await splitAndPrepareChunks(pdfBytes);

  await writeChunkSubcollection(session.sessionToken, "signed_chunks", chunks);

  const sessionPath = `signing_sessions/${session.sessionToken}`;
  try {
    await updateDoc(doc(db, "signing_sessions", session.sessionToken), {
      status: "completed",
      signedPdfChunkCount: chunks.length,
      signedSha256Hex: sha256Hex,
      signedFileName: safeFileName,
      signedSlotCount: Math.max(1, Math.min(25, Math.round(signedSlotCount))),
      signedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, sessionPath);
  }

  // Non-blocking notification email to advisor (server independently verifies Firestore session state)
  let advisorNotified = false;
  try {
    const res = await fetch("/api/signing/notify-completed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionToken: session.sessionToken,
        signedSha256Hex: sha256Hex,
      }),
    });
    const body = await res.json().catch(() => ({}));
    advisorNotified = Boolean(res.ok && body?.emailSent);
  } catch {
    advisorNotified = false;
  }

  return { returnedToAdmin: true, advisorNotified };
}
