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
  EnvelopeDispatchSignatoryResult,
  EnvelopeSignatoryRecord,
  SignatoryDraft,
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
  // Keep batch size conservative (4) so security rule lookups stay well under Firestore's 20-lookup batch ceiling
  const BATCH_SIZE = 4;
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
    const safeSignerIndex =
      typeof s.signerIndex === "number" && Number.isFinite(s.signerIndex)
        ? Math.max(1, Math.min(5, Math.round(s.signerIndex)))
        : 1;

    return {
      id,
      label: String(s.label || `Signature ${idx + 1}`).trim().slice(0, 120) || `Signature ${idx + 1}`,
      pageNumber: safePage,
      signerIndex: safeSignerIndex,
      optional: Boolean(s.optional),
      x: Number(safeX.toFixed(4)),
      y: Number(safeY.toFixed(4)),
      width: Number(safeW.toFixed(4)),
      height: Number(safeH.toFixed(4)),
    };
  });
}

async function postSealInvitesRequest(params: {
  currentUser: NonNullable<typeof auth.currentUser>;
  items: Array<Record<string, unknown>>;
}): Promise<Record<string, string>> {
  if (params.items.length === 0) return {};
  try {
    let idToken = await params.currentUser.getIdToken();
    let res = await fetch("/api/signing/seal-invites", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ items: params.items }),
    });

    if (res.status === 401) {
      idToken = await params.currentUser.getIdToken(true);
      res = await fetch("/api/signing/seal-invites", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ items: params.items }),
      });
    }

    if (!res.ok) return {};
    const body = (await res.json().catch(() => ({}))) as {
      sealedByPrevToken?: Record<string, unknown>;
    };
    const out: Record<string, string> = {};
    if (body?.sealedByPrevToken && typeof body.sealedByPrevToken === "object") {
      for (const [k, v] of Object.entries(body.sealedByPrevToken)) {
        if (typeof v === "string" && v.length > 0 && v.length <= 2048) {
          out[k] = v;
        }
      }
    }
    return out;
  } catch {
    return {};
  }
}

export async function createAndDispatchEnvelope(params: {
  setup: DocumentSetupState;
  slots: SignatureSlotConfig[];
  basePdfBytes: Uint8Array;
  recipientEmail?: string;
  signatories?: SignatoryDraft[];
  recipientNote: string;
  expiryDays: number;
  isFr?: boolean;
}): Promise<EnvelopeDispatchResult> {
  await validateFirestoreConnection();

  const currentUser = auth.currentUser;
  if (!isAuthorizedSigningAdmin(currentUser) || !currentUser) {
    throw new Error("Authorized admin Google sign-in is required to dispatch a signing link.");
  }

  const fallbackName = params.setup.clientNames.trim().slice(0, 160) || "Signing Client";
  const rawSignatories: SignatoryDraft[] =
    params.signatories && params.signatories.length > 0
      ? params.signatories.slice(0, 5)
      : [
          {
            order: 1,
            name: fallbackName,
            email: params.recipientEmail || "",
          },
        ];

  const normalizedSignatories = rawSignatories.map((sig, idx) => {
    const email = String(sig.email || "").trim().toLowerCase().slice(0, 120);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(
        params.isFr
          ? `Veuillez saisir un courriel valide pour le signataire ${idx + 1}.`
          : `Please enter a valid email address for Signatory ${idx + 1}.`
      );
    }
    const name =
      String(sig.name || "").trim().slice(0, 160) ||
      (rawSignatories.length === 1 ? fallbackName : `Signatory ${idx + 1}`);
    return {
      order: idx + 1,
      name,
      email,
    };
  });

  const totalSigners = normalizedSignatories.length;
  const verifiedPageCount = await inspectPdfPageCount(params.basePdfBytes);
  const safePageCount = Math.max(1, Math.min(MAX_PDF_PAGES, verifiedPageCount));
  const sanitizedSlots = sanitizeSlotsForDispatch(params.slots, safePageCount);

  if (sanitizedSlots.length === 0) {
    throw new Error("At least one signature box must be placed before dispatching.");
  }

  // Partition signature slots per signatory
  const slotsPerSignatory: SignatureSlotConfig[][] = normalizedSignatories.map((sig) => {
    if (totalSigners === 1) {
      return sanitizedSlots;
    }
    return sanitizedSlots.filter((slot) => (slot.signerIndex || 1) === sig.order);
  });

  if (totalSigners > 1) {
    const missingIdx = slotsPerSignatory.findIndex((list) => list.length === 0);
    if (missingIdx >= 0) {
      throw new Error(
        params.isFr
          ? `Assignez au moins une zone de signature au signataire ${missingIdx + 1} (${normalizedSignatories[missingIdx].name}).`
          : `Assign at least one signature box to Signatory ${missingIdx + 1} (${normalizedSignatories[missingIdx].name}).`
      );
    }
  }

  const carrierName = getResolvedCarrierName(params.setup).slice(0, 120) || "Carrier Form";
  const formCode = params.setup.formCode.trim().slice(0, 120) || "Untitled Form";
  const clientNamesSummary = (
    params.setup.clientNames.trim() ||
    normalizedSignatories.map((s) => s.name).join(" & ")
  ).slice(0, 160);
  const instructions = params.recipientNote.trim().slice(0, 500);
  const safeExpiryDays = Math.max(1, Math.min(30, Math.round(params.expiryDays || 7)));

  const chunks = await splitAndPrepareChunks(params.basePdfBytes);
  const envelopeId = `env_${Date.now()}_${generateRandomId(9)}`;
  const sessionTokens = normalizedSignatories.map(() => generateRandomId(36));
  const expiresAtDate = new Date(Date.now() + safeExpiryDays * 86_400_000);
  const expiresAtTs = Timestamp.fromDate(expiresAtDate);
  const expiresAtIso = expiresAtDate.toISOString();

  const basePath = params.isFr ? "/fr/sign" : "/sign";
  const signingUrls = sessionTokens.map(
    (tok) => `${window.location.origin}${basePath}?session=${encodeURIComponent(tok)}`
  );

  // Encrypt future sequential invites server-side so no email PII touches signing_sessions
  const sealItems =
    totalSigners > 1
      ? normalizedSignatories.slice(0, -1).map((sig, idx) => {
          const nextSig = normalizedSignatories[idx + 1];
          return {
            prevSessionToken: sessionTokens[idx],
            nextSessionToken: sessionTokens[idx + 1],
            recipientEmail: nextSig.email,
            recipientName: nextSig.name,
            carrierName,
            formCode,
            signingUrl: signingUrls[idx + 1],
            instructions,
            expiresAtIso,
            language: params.isFr ? "fr" : "en",
            signerOrder: nextSig.order,
            totalSigners,
            _prevName: sig.name,
          };
        })
      : [];

  const sealedByPrevToken =
    sealItems.length > 0
      ? await postSealInvitesRequest({ currentUser, items: sealItems })
      : {};

  // 1. Create capability-token scoped sessions (Signatory 1 pending, Signatory 2..N waiting)
  const createdTokens: string[] = [];
  try {
    for (let idx = 0; idx < totalSigners; idx++) {
      const sig = normalizedSignatories[idx];
      const tok = sessionTokens[idx];
      const sessionPayload: Record<string, unknown> = {
        envelopeId,
        adminUid: currentUser.uid,
        carrierName,
        formCode,
        clientDisplayName: sig.name,
        instructions,
        pageCount: safePageCount,
        basePdfChunkCount: idx === 0 ? chunks.length : 0,
        slots: slotsPerSignatory[idx],
        status: idx === 0 ? "pending" : "waiting",
        signerOrder: sig.order,
        totalSigners,
        expiresAt: expiresAtTs,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (idx > 0) {
        sessionPayload.prevSessionToken = sessionTokens[idx - 1];
      }
      if (idx < totalSigners - 1) {
        sessionPayload.nextSessionToken = sessionTokens[idx + 1];
        if (sealedByPrevToken[tok]) {
          sessionPayload.nextSealedInvite = sealedByPrevToken[tok];
        }
      }

      const sessionPath = `signing_sessions/${tok}`;
      try {
        await setDoc(doc(db, "signing_sessions", tok), sessionPayload);
        createdTokens.push(tok);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, sessionPath);
      }
    }

    // 2. Upload base PDF chunks for Signatory 1
    await writeChunkSubcollection(sessionTokens[0], "base_chunks", chunks);

    // 3. Create admin-private envelope record
    const signatoryRecords: EnvelopeSignatoryRecord[] = normalizedSignatories.map((sig, idx) => ({
      order: sig.order,
      name: sig.name,
      email: sig.email,
      sessionToken: sessionTokens[idx],
      status: idx === 0 ? "pending" : "waiting",
      emailSent: false,
    }));

    const envelopePath = `signing_envelopes/${envelopeId}`;
    const envelopePayload: Record<string, unknown> = {
      adminUid: currentUser.uid,
      adminEmail: (currentUser.email || "").toLowerCase().slice(0, 120),
      sessionToken: sessionTokens[0],
      carrierName,
      formCode,
      clientNames: clientNamesSummary,
      recipientEmail: normalizedSignatories[0].email,
      status: "pending",
      emailSent: false,
      totalSigners,
      currentSignerOrder: 1,
      signatories: signatoryRecords,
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
        doc(db, "signing_sessions", sessionTokens[0], "base_chunks", `chunk_${ch.index}`)
      );
      await deleteDocRefsBatched(chunkRefs);
    } catch {
      // Best-effort subcollection rollback
    }
    await Promise.all(
      createdTokens.map((tok) => deleteDoc(doc(db, "signing_sessions", tok)).catch(() => {}))
    );
    throw err;
  }

  // 4. Ask server to email Signatory 1 via Resend
  const inviteDispatch = await postSigningInviteRequest({
    currentUser,
    payload: {
      recipientEmail: normalizedSignatories[0].email,
      recipientName: normalizedSignatories[0].name,
      carrierName,
      formCode,
      signingUrl: signingUrls[0],
      instructions,
      expiresAtIso,
      language: params.isFr ? "fr" : "en",
      signerOrder: 1,
      totalSigners,
    },
  });

  if (inviteDispatch.emailSent) {
    try {
      await updateDoc(doc(db, "signing_envelopes", envelopeId), {
        emailSent: true,
        signatories: normalizedSignatories.map((sig, idx) => ({
          order: sig.order,
          name: sig.name,
          email: sig.email,
          sessionToken: sessionTokens[idx],
          status: idx === 0 ? "pending" : "waiting",
          emailSent: idx === 0,
        })),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal metadata update
    }
  }

  const dispatchSignatories: EnvelopeDispatchSignatoryResult[] = normalizedSignatories.map(
    (sig, idx) => ({
      order: sig.order,
      name: sig.name,
      email: sig.email,
      sessionToken: sessionTokens[idx],
      signingUrl: signingUrls[idx],
      status: idx === 0 ? "pending" : "waiting",
      emailSent: idx === 0 ? inviteDispatch.emailSent : false,
      emailMessage: idx === 0 ? inviteDispatch.message : undefined,
    })
  );

  return {
    envelopeId,
    sessionToken: sessionTokens[0],
    signingUrl: signingUrls[0],
    emailSent: inviteDispatch.emailSent,
    emailMessage: inviteDispatch.message,
    expiresAtIso,
    signatories: dispatchSignatories,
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
  signerOrder?: number;
  totalSigners?: number;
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
    signerOrder = 1,
    totalSigners = 1,
    isFr,
  } = params;
  const parsedExp = expiresAtIso ? new Date(expiresAtIso) : null;
  const expiryText =
    parsedExp && !Number.isNaN(parsedExp.getTime())
      ? parsedExp.toLocaleDateString(isFr ? "fr-CA" : "en-CA")
      : "";

  const stepTag =
    totalSigners > 1
      ? isFr
        ? ` (Signataire ${signerOrder}/${totalSigners})`
        : ` (Signatory ${signerOrder} of ${totalSigners})`
      : "";

  const subject = isFr
    ? `Signature demandee${stepTag} : ${formCode} (${carrierName})`
    : `Signature Requested${stepTag}: ${formCode} (${carrierName})`;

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

function parseEnvelopeSignatories(raw: unknown): EnvelopeSignatoryRecord[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  return raw.slice(0, 5).map((item: any, idx) => ({
    order: typeof item?.order === "number" ? item.order : idx + 1,
    name: String(item?.name || `Signatory ${idx + 1}`),
    email: String(item?.email || ""),
    sessionToken: String(item?.sessionToken || ""),
    status: (item?.status as EnvelopeSignatoryRecord["status"]) || (idx === 0 ? "pending" : "waiting"),
    emailSent: Boolean(item?.emailSent),
    completedAtIso: item?.completedAtIso ? String(item.completedAtIso) : undefined,
    signedSha256Hex: item?.signedSha256Hex ? String(item.signedSha256Hex) : undefined,
    signedSlotCount: typeof item?.signedSlotCount === "number" ? item.signedSlotCount : undefined,
  }));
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
    const signatories = parseEnvelopeSignatories(d.signatories);
    const totalSigners =
      typeof d.totalSigners === "number"
        ? d.totalSigners
        : signatories
          ? signatories.length
          : 1;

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
      totalSigners,
      currentSignerOrder:
        typeof d.currentSignerOrder === "number" ? d.currentSignerOrder : 1,
      signatories,
      expiresAtIso: timestampToIso(d.expiresAt),
      createdAtIso: timestampToIso(d.createdAt),
      updatedAtIso: timestampToIso(d.updatedAt),
      completedAtIso: d.completedAt ? timestampToIso(d.completedAt) : undefined,
      signedSha256Hex: d.signedSha256Hex ? String(d.signedSha256Hex) : undefined,
      signedPdfChunkCount:
        typeof d.signedPdfChunkCount === "number" ? d.signedPdfChunkCount : undefined,
      signedFileName: d.signedFileName ? String(d.signedFileName) : undefined,
    };

    // Sync active multi-signatory or single-signatory session progress
    if (rec.status === "pending" && rec.signatories && rec.signatories.length > 1) {
      try {
        let changed = false;
        const updatedSigs: EnvelopeSignatoryRecord[] = [];
        let lastSessionData: Record<string, any> | null = null;

        for (const sig of rec.signatories) {
          const sSnap = await getDoc(doc(db, "signing_sessions", sig.sessionToken));
          if (sSnap.exists()) {
            const sd = sSnap.data();
            lastSessionData = sd;
            const liveStatus = (sd.status as EnvelopeSignatoryRecord["status"]) || sig.status;
            const nextSig: EnvelopeSignatoryRecord = { ...sig };
            if (liveStatus !== sig.status) {
              nextSig.status = liveStatus;
              changed = true;
            }
            if (liveStatus === "completed") {
              if (!nextSig.completedAtIso && sd.signedAt) {
                nextSig.completedAtIso = timestampToIso(sd.signedAt);
                changed = true;
              }
              if (typeof sd.signedSha256Hex === "string" && nextSig.signedSha256Hex !== sd.signedSha256Hex) {
                nextSig.signedSha256Hex = sd.signedSha256Hex;
                changed = true;
              }
              if (typeof sd.signedSlotCount === "number" && nextSig.signedSlotCount !== sd.signedSlotCount) {
                nextSig.signedSlotCount = sd.signedSlotCount;
                changed = true;
              }
            }
            updatedSigs.push(nextSig);
          } else {
            updatedSigs.push(sig);
          }
        }

        const activeSig = updatedSigs.find((s) => s.status === "pending");
        const nextCurrentOrder = activeSig ? activeSig.order : updatedSigs.length;
        if (nextCurrentOrder !== rec.currentSignerOrder) {
          changed = true;
        }

        const allCompleted = updatedSigs.every((s) => s.status === "completed");
        if (allCompleted && lastSessionData) {
          const syncPatch: Record<string, unknown> = {
            status: "completed",
            currentSignerOrder: updatedSigs.length,
            signatories: updatedSigs,
            updatedAt: serverTimestamp(),
            completedAt: lastSessionData.signedAt || serverTimestamp(),
          };
          if (
            typeof lastSessionData.signedSha256Hex === "string" &&
            /^[a-f0-9]{64}$/.test(lastSessionData.signedSha256Hex)
          ) {
            syncPatch.signedSha256Hex = lastSessionData.signedSha256Hex;
            rec.signedSha256Hex = lastSessionData.signedSha256Hex;
          }
          if (
            typeof lastSessionData.signedPdfChunkCount === "number" &&
            Number.isInteger(lastSessionData.signedPdfChunkCount) &&
            lastSessionData.signedPdfChunkCount >= 1 &&
            lastSessionData.signedPdfChunkCount <= MAX_CHUNKS
          ) {
            syncPatch.signedPdfChunkCount = lastSessionData.signedPdfChunkCount;
            rec.signedPdfChunkCount = lastSessionData.signedPdfChunkCount;
          }
          if (typeof lastSessionData.signedFileName === "string") {
            const safeName = sanitizePdfFileName(
              lastSessionData.signedFileName,
              `${rec.formCode}-Signed.pdf`
            );
            syncPatch.signedFileName = safeName;
            rec.signedFileName = safeName;
          }
          rec.status = "completed";
          rec.currentSignerOrder = updatedSigs.length;
          rec.signatories = updatedSigs;
          rec.completedAtIso = lastSessionData.signedAt
            ? timestampToIso(lastSessionData.signedAt)
            : new Date().toISOString();
          await updateDoc(doc(db, "signing_envelopes", rec.id), syncPatch);
        } else if (changed) {
          rec.currentSignerOrder = nextCurrentOrder;
          rec.signatories = updatedSigs;
          await updateDoc(doc(db, "signing_envelopes", rec.id), {
            currentSignerOrder: nextCurrentOrder,
            signatories: updatedSigs,
            updatedAt: serverTimestamp(),
          });
        }
      } catch {
        // Non-fatal sync attempt
      }
    } else if (rec.status === "pending" && rec.sessionToken) {
      try {
        const sessionSnap = await getDoc(doc(db, "signing_sessions", rec.sessionToken));
        if (sessionSnap.exists()) {
          const sd = sessionSnap.data();
          if (sd.status === "completed") {
            const updatedSingleSigs = rec.signatories?.map((s) => ({
              ...s,
              status: "completed" as const,
              completedAtIso: sd.signedAt ? timestampToIso(sd.signedAt) : new Date().toISOString(),
              signedSha256Hex: typeof sd.signedSha256Hex === "string" ? sd.signedSha256Hex : undefined,
            }));
            const syncPatch: Record<string, unknown> = {
              status: "completed",
              updatedAt: serverTimestamp(),
              completedAt: sd.signedAt || serverTimestamp(),
            };
            if (updatedSingleSigs) {
              syncPatch.signatories = updatedSingleSigs;
              rec.signatories = updatedSingleSigs;
            }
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

export function getActiveSignatoryForEnvelope(envelope: SigningEnvelopeRecord): {
  order: number;
  total: number;
  name: string;
  email: string;
  sessionToken: string;
  emailSent: boolean;
} {
  if (envelope.signatories && envelope.signatories.length > 0) {
    const active =
      envelope.signatories.find((s) => s.status === "pending") ||
      envelope.signatories[envelope.signatories.length - 1];
    return {
      order: active.order,
      total: envelope.totalSigners || envelope.signatories.length,
      name: active.name,
      email: active.email,
      sessionToken: active.sessionToken,
      emailSent: active.emailSent,
    };
  }
  return {
    order: 1,
    total: 1,
    name: envelope.clientNames,
    email: envelope.recipientEmail,
    sessionToken: envelope.sessionToken,
    emailSent: envelope.emailSent,
  };
}

export async function downloadAdminSignedPdf(envelope: SigningEnvelopeRecord): Promise<{
  pdfBytes: Uint8Array;
  fileName: string;
  sha256Hex: string;
}> {
  const completedSignatories = (
    envelope.signatories?.filter((s) => s.status === "completed") || []
  ).sort((a, b) => a.order - b.order);
  const targetToken =
    completedSignatories.length > 0
      ? completedSignatories[completedSignatories.length - 1].sessionToken
      : envelope.signatories?.[envelope.signatories.length - 1]?.sessionToken || envelope.sessionToken;

  const sessionPath = `signing_sessions/${targetToken}`;
  let sessionSnap;
  try {
    sessionSnap = await getDoc(doc(db, "signing_sessions", targetToken));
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

  const pdfBytes = await downloadAndVerifyChunks(targetToken, "signed_chunks", chunkCount);

  const actualHash = await computeBytesSha256(pdfBytes);
  if (!expectedHash || actualHash !== expectedHash) {
    pdfBytes.fill(0);
    throw new Error("Signed PDF SHA-256 verification mismatch.");
  }

  await inspectPdfPageCount(pdfBytes);

  return {
    pdfBytes,
    fileName,
    sha256Hex: actualHash,
  };
}

function collectEnvelopeSessionTokens(envelope: SigningEnvelopeRecord): string[] {
  const set = new Set<string>();
  if (envelope.sessionToken) set.add(envelope.sessionToken);
  if (envelope.signatories) {
    for (const s of envelope.signatories) {
      if (s.sessionToken) set.add(s.sessionToken);
    }
  }
  return Array.from(set);
}

export async function updateAdminEnvelopeStatus(
  envelope: SigningEnvelopeRecord,
  nextStatus: "revoked" | "archived"
): Promise<void> {
  const envPath = `signing_envelopes/${envelope.id}`;
  const envPatch: Record<string, unknown> = {
    status: nextStatus,
    updatedAt: serverTimestamp(),
  };
  if (nextStatus === "revoked" && envelope.signatories) {
    envPatch.signatories = envelope.signatories.map((s) =>
      s.status === "completed" ? s : { ...s, status: "revoked" as const }
    );
  }

  try {
    await updateDoc(doc(db, "signing_envelopes", envelope.id), envPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, envPath);
  }

  if (nextStatus === "revoked") {
    const tokens = collectEnvelopeSessionTokens(envelope);
    for (const tok of tokens) {
      const sessPath = `signing_sessions/${tok}`;
      try {
        await updateDoc(doc(db, "signing_sessions", tok), {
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
}

export async function deleteAdminEnvelope(envelope: SigningEnvelopeRecord): Promise<void> {
  const tokens = collectEnvelopeSessionTokens(envelope);
  for (const tok of tokens) {
    try {
      const baseSnap = await getDocs(collection(db, "signing_sessions", tok, "base_chunks"));
      if (!baseSnap.empty) {
        await deleteDocRefsBatched(baseSnap.docs.map((ch) => ch.ref));
      }
      const signedSnap = await getDocs(collection(db, "signing_sessions", tok, "signed_chunks"));
      if (!signedSnap.empty) {
        await deleteDocRefsBatched(signedSnap.docs.map((ch) => ch.ref));
      }
      await deleteDoc(doc(db, "signing_sessions", tok));
    } catch (error: any) {
      if (error?.code !== "not-found") {
        handleFirestoreError(error, OperationType.DELETE, `signing_sessions/${tok}`);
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
  isFr: boolean,
  targetSessionToken?: string
): Promise<{
  emailSent: boolean;
  message?: string;
  recipientEmail: string;
  recipientName: string;
  signingUrl: string;
  signerOrder: number;
  totalSigners: number;
}> {
  const currentUser = auth.currentUser;
  if (!isAuthorizedSigningAdmin(currentUser) || !currentUser) {
    throw new Error("Admin sign-in required.");
  }

  const active = getActiveSignatoryForEnvelope(envelope);
  const matchedSig =
    targetSessionToken && envelope.signatories
      ? envelope.signatories.find((s) => s.sessionToken === targetSessionToken)
      : undefined;

  const targetToken = matchedSig?.sessionToken || active.sessionToken;
  const targetEmail = matchedSig?.email || active.email;
  const targetName = matchedSig?.name || active.name;
  const signerOrder = matchedSig?.order || active.order;
  const totalSigners = envelope.totalSigners || envelope.signatories?.length || 1;

  const basePath = isFr ? "/fr/sign" : "/sign";
  const signingUrl = `${window.location.origin}${basePath}?session=${encodeURIComponent(
    targetToken
  )}`;

  const dispatch = await postSigningInviteRequest({
    currentUser,
    payload: {
      recipientEmail: targetEmail,
      recipientName: targetName,
      carrierName: envelope.carrierName,
      formCode: envelope.formCode,
      signingUrl,
      instructions: envelope.recipientNote || "",
      expiresAtIso: envelope.expiresAtIso,
      language: isFr ? "fr" : "en",
      signerOrder,
      totalSigners,
    },
  });

  if (dispatch.emailSent) {
    const patch: Record<string, unknown> = {
      emailSent: true,
      updatedAt: serverTimestamp(),
    };
    if (envelope.signatories) {
      patch.signatories = envelope.signatories.map((s) =>
        s.sessionToken === targetToken ? { ...s, emailSent: true } : s
      );
    }
    await updateDoc(doc(db, "signing_envelopes", envelope.id), patch);
  }

  return {
    emailSent: dispatch.emailSent,
    message: dispatch.message,
    recipientEmail: targetEmail,
    recipientName: targetName,
    signingUrl,
    signerOrder,
    totalSigners,
  };
}

export async function loadRecipientSigningSession(sessionToken: string): Promise<{
  status: "ready" | "waiting" | "completed" | "revoked" | "expired" | "not_found";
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
    signerOrder: typeof d.signerOrder === "number" ? d.signerOrder : 1,
    totalSigners: typeof d.totalSigners === "number" ? d.totalSigners : 1,
    prevSessionToken: d.prevSessionToken ? String(d.prevSessionToken) : undefined,
    nextSessionToken: d.nextSessionToken ? String(d.nextSessionToken) : undefined,
    nextSealedInvite: d.nextSealedInvite ? String(d.nextSealedInvite) : undefined,
    expiresAtIso,
    signedPdfChunkCount:
      typeof d.signedPdfChunkCount === "number" ? d.signedPdfChunkCount : undefined,
    signedSha256Hex: d.signedSha256Hex ? String(d.signedSha256Hex) : undefined,
    signedFileName: d.signedFileName ? sanitizePdfFileName(String(d.signedFileName)) : undefined,
    signedSlotCount: typeof d.signedSlotCount === "number" ? d.signedSlotCount : undefined,
  };

  if (session.status === "waiting") {
    return { status: "waiting", session };
  }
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
}): Promise<{
  returnedToAdmin: boolean;
  forwardedToNextSigner: boolean;
  advisorNotified: boolean;
  nextSignerNotified: boolean;
}> {
  const { session, pdfBytes, sha256Hex, fileName, signedSlotCount } = params;
  const safeFileName = sanitizePdfFileName(fileName, `${session.formCode}-Signed.pdf`);
  const chunks = await splitAndPrepareChunks(pdfBytes);

  await writeChunkSubcollection(session.sessionToken, "signed_chunks", chunks);

  const safeSlotCount = Math.max(1, Math.min(25, Math.round(signedSlotCount)));
  const hasNextSigner = Boolean(
    session.nextSessionToken && /^[a-zA-Z0-9_-]{32,128}$/.test(session.nextSessionToken)
  );

  const sessionPath = `signing_sessions/${session.sessionToken}`;
  if (hasNextSigner && session.nextSessionToken) {
    // Stage cumulative signed PDF into next signatory's base_chunks before atomic handoff
    await writeChunkSubcollection(session.nextSessionToken, "base_chunks", chunks);

    const handoffBatch = writeBatch(db);
    handoffBatch.update(doc(db, "signing_sessions", session.sessionToken), {
      status: "completed",
      signedPdfChunkCount: chunks.length,
      signedSha256Hex: sha256Hex,
      signedFileName: safeFileName,
      signedSlotCount: safeSlotCount,
      signedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    handoffBatch.update(doc(db, "signing_sessions", session.nextSessionToken), {
      status: "pending",
      basePdfChunkCount: chunks.length,
      updatedAt: serverTimestamp(),
    });

    try {
      await handoffBatch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, sessionPath);
    }
  } else {
    try {
      await updateDoc(doc(db, "signing_sessions", session.sessionToken), {
        status: "completed",
        signedPdfChunkCount: chunks.length,
        signedSha256Hex: sha256Hex,
        signedFileName: safeFileName,
        signedSlotCount: safeSlotCount,
        signedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, sessionPath);
    }
  }

  // Non-blocking notification to next signatory or advisor inbox
  let advisorNotified = false;
  let nextSignerNotified = false;
  try {
    const res = await fetch("/api/signing/notify-completed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionToken: session.sessionToken,
        signedSha256Hex: sha256Hex,
        ...(session.nextSealedInvite ? { nextSealedInvite: session.nextSealedInvite } : {}),
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok) {
      if (hasNextSigner) {
        nextSignerNotified = Boolean(body?.emailSent || body?.nextSignerNotified);
      } else {
        advisorNotified = Boolean(body?.emailSent || body?.advisorNotified);
      }
    }
  } catch {
    advisorNotified = false;
    nextSignerNotified = false;
  }

  return {
    returnedToAdmin: !hasNextSigner,
    forwardedToNextSigner: hasNextSigner,
    advisorNotified,
    nextSignerNotified,
  };
}
