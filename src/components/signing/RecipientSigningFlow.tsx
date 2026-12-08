import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Lock, XCircle } from "lucide-react";
import {
  loadRecipientSigningSession,
  submitRecipientSignedPdf,
} from "../../lib/signingEnvelopeStore.ts";
import { assembleSignedPdf } from "../../lib/pdfSigningEngine.ts";
import type {
  AdvisorAttestationState,
  AssemblyResult,
  CapturedSignature,
  DocumentSetupState,
  SigningSessionRecord,
} from "../../types/signing.ts";
import { Step2ClientSigning } from "./Step2ClientSigning.tsx";
import { Step4FinalOutput } from "./Step4FinalOutput.tsx";

export interface RecipientSigningFlowProps {
  sessionToken: string;
  onExitToBlankWorkspace: () => void;
  isFr?: boolean;
}

export const RecipientSigningFlow: React.FC<RecipientSigningFlowProps> = ({
  sessionToken,
  onExitToBlankWorkspace,
  isFr = false,
}) => {
  const [loadState, setLoadState] = useState<
    "loading" | "ready" | "waiting" | "completed" | "revoked" | "expired" | "not_found" | "error"
  >("loading");
  const [session, setSession] = useState<SigningSessionRecord | null>(null);
  const [basePdfBytes, setBasePdfBytes] = useState<Uint8Array | null>(null);
  const [capturedBySlot, setCapturedBySlot] = useState<Record<string, CapturedSignature>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [assemblyResult, setAssemblyResult] = useState<AssemblyResult | null>(null);
  const [submitOutcome, setSubmitOutcome] = useState<{
    forwardedToNextSigner: boolean;
    advisorNotified: boolean;
    nextSignerNotified: boolean;
  }>({
    forwardedToNextSigner: false,
    advisorNotified: false,
    nextSignerNotified: false,
  });

  const activeBlobUrlRef = useRef<string | null>(null);
  const memSnapshotRef = useRef<{
    basePdfBytes: Uint8Array | null;
    assembledBytes: Uint8Array | null;
    slots: Record<string, CapturedSignature>;
  }>({
    basePdfBytes: null,
    assembledBytes: null,
    slots: {},
  });

  memSnapshotRef.current = {
    basePdfBytes,
    assembledBytes: assemblyResult?.pdfBytes || null,
    slots: capturedBySlot,
  };

  useEffect(() => {
    let active = true;
    setLoadState("loading");
    loadRecipientSigningSession(sessionToken)
      .then((res) => {
        if (!active) return;
        setLoadState(res.status);
        setSession(res.session || null);
        setBasePdfBytes(res.basePdfBytes || null);
      })
      .catch(() => {
        if (!active) return;
        setLoadState("error");
      });

    return () => {
      active = false;
    };
  }, [sessionToken]);

  useEffect(() => {
    return () => {
      const snap = memSnapshotRef.current;
      snap.basePdfBytes?.fill(0);
      snap.assembledBytes?.fill(0);
      Object.values(snap.slots).forEach((s) => s.pngBytes.fill(0));
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };
  }, []);

  const handleConfirmSlotSignature = (slotId: string, captured: CapturedSignature) => {
    setCapturedBySlot((prev) => ({ ...prev, [slotId]: captured }));
  };

  const handleClearSlotSignature = (slotId: string) => {
    const oldCap = capturedBySlot[slotId];
    setCapturedBySlot((prev) => {
      const next = { ...prev };
      delete next[slotId];
      return next;
    });
    if (oldCap) {
      queueMicrotask(() => oldCap.pngBytes.fill(0));
    }
  };

  const handleWipeSession = () => {
    basePdfBytes?.fill(0);
    assemblyResult?.pdfBytes.fill(0);
    Object.values(capturedBySlot).forEach((s) => s.pngBytes.fill(0));
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }
    setBasePdfBytes(null);
    setAssemblyResult(null);
    setCapturedBySlot({});
    onExitToBlankWorkspace();
  };

  if (loadState === "loading") {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-md p-8 text-center space-y-2">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-[#0f2942] rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium text-slate-700">
          {isFr ? "Chargement sécurisé du document à signer..." : "Loading prepared document for signature..."}
        </p>
      </div>
    );
  }

  if (loadState === "waiting" && session) {
    const order = session.signerOrder || 2;
    const total = session.totalSigners || 2;
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-md p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-[#0f2942] font-semibold text-base">
          <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            {isFr
              ? `En attente du signataire précédent (${order} sur ${total})`
              : `Waiting for Previous Signatory (${order} of ${total})`}
          </span>
        </div>
        <p className="text-sm font-medium text-slate-800">
          {session.carrierName} · {session.formCode} · {session.clientDisplayName}
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          {isFr
            ? "Ce document suit un ordre de signature séquentiel. Votre lien personnel s'ouvrira automatiquement dès que le signataire précédent aura terminé sa partie, et une confirmation vous sera envoyée par courriel."
            : "This document follows a sequential signing order. Your private link will unlock automatically as soon as the preceding signatory completes their turn, and you will be notified by email."}
        </p>
      </div>
    );
  }

  if (loadState === "completed" && session && !assemblyResult) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-md p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-emerald-700 font-semibold text-base">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            {isFr ? "Ce formulaire a déjà été signé" : "This Signing Step Has Already Been Completed"}
          </span>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          {isFr
            ? `Vos signatures pour ${session.formCode} (${session.carrierName}) ont déjà été enregistrées. Pour protéger votre confidentialité, ce lien à usage unique est maintenant verrouillé.`
            : `Your signatures for ${session.formCode} (${session.carrierName}) have already been recorded. To protect privacy, this single-use link is now locked.`}
        </p>
        {session.signedSha256Hex && (
          <p className="p-3 bg-slate-50 border border-slate-200 rounded font-mono text-[11px] text-slate-700 break-all tabular-nums">
            SHA-256: {session.signedSha256Hex}
          </p>
        )}
      </div>
    );
  }

  if (loadState === "revoked" || loadState === "expired" || loadState === "not_found" || loadState === "error") {
    const isExpired = loadState === "expired";
    const isRevoked = loadState === "revoked";
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-md p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-rose-700 font-semibold text-base">
          {isExpired ? (
            <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {isExpired
              ? isFr
                ? "Ce lien de signature a expiré"
                : "This Signing Link Has Expired"
              : isRevoked
                ? isFr
                  ? "Ce lien de signature a été révoqué"
                  : "This Signing Link Was Revoked"
                : isFr
                  ? "Lien invalide, expiré ou révoqué"
                  : "Signing Link Unavailable"}
          </span>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          {isFr
            ? "Ce lien de signature est invalide, a expiré ou a été révoqué. Demandez simplement à votre conseiller de vous générer un nouveau lien."
            : "This signing link is invalid, has expired, or has been revoked. Please contact your advisor to request a fresh signing link."}
        </p>
      </div>
    );
  }

  if (!session) return null;

  const isForwarded = Boolean(session.nextSessionToken);
  const signerStepText =
    (session.totalSigners || 1) > 1
      ? isFr
        ? `Signataire ${session.signerOrder || 1} sur ${session.totalSigners}`
        : `Signatory ${session.signerOrder || 1} of ${session.totalSigners}`
      : null;

  const virtualSetup: DocumentSetupState = {
    carrierPreset: "Other",
    customCarrierName: session.carrierName,
    formCode: session.formCode,
    contractNumber: "",
    clientNames: session.clientDisplayName,
    signingMode: "client-link",
    includeAdvisorAttestation: false,
    pdfSource: "uploaded",
    pdfFileName: `${session.formCode}.pdf`,
    pageCount: session.pageCount,
  };

  if (assemblyResult) {
    return (
      <div className="space-y-6">
        <div
          role="status"
          className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-md text-sm text-emerald-950"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">
              {submitOutcome.forwardedToNextSigner
                ? isFr
                  ? "Document signé transmis au signataire suivant"
                  : "Signed Document Forwarded to Next Signatory"
                : isFr
                  ? "Document signé transmis avec succès à votre conseiller"
                  : "Signed Document Successfully Returned to Your Advisor"}
            </p>
            <p className="text-xs text-emerald-900">
              {submitOutcome.forwardedToNextSigner
                ? submitOutcome.nextSignerNotified
                  ? isFr
                    ? "Le signataire suivant vient de recevoir son courriel d'invitation pour compléter le document. Vous pouvez enregistrer votre copie ci-dessous avant de fermer."
                    : "The next signatory has been emailed their invitation with your signed PDF. Download your personal copy below before closing."
                  : isFr
                    ? "Vos signatures sont enregistrées et l'étape suivante est désormais prête pour le prochain signataire. Téléchargez votre copie ci-dessous avant de fermer."
                    : "Your signatures are saved and the next signatory's link is now unlocked. Download your personal copy below before closing."
                : submitOutcome.advisorNotified
                  ? isFr
                    ? "Votre conseiller a reçu une confirmation automatique. Vous pouvez enregistrer votre copie ci-dessous avant de fermer."
                    : "Your advisor has been notified and can access the signed PDF immediately. Download your personal copy below before closing."
                  : isFr
                    ? "Votre document signé est maintenant disponible dans l'espace de votre conseiller. Enregistrez votre copie ci-dessous avant de fermer."
                    : "Your signed PDF has been securely returned to your advisor's portal. Download your personal copy below before closing."}
            </p>
          </div>
        </div>

        <Step4FinalOutput
          setup={virtualSetup}
          result={assemblyResult}
          onBack={() => {}}
          onWipeSession={handleWipeSession}
          hideBackButton={true}
          isFr={isFr}
        />
      </div>
    );
  }

  if (!basePdfBytes) return null;

  const emptyAttestation: AdvisorAttestationState = {
    advisorName: "",
    idVerifiedInPerson: false,
    attestationDate: new Date().toISOString().slice(0, 10),
    verificationMethod: "",
    signature: null,
  };

  const handleRecipientFinish = async () => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const assembled = await assembleSignedPdf({
        basePdfBytes,
        setup: virtualSetup,
        slots: session.slots,
        capturedBySlot,
        attestation: emptyAttestation,
      });

      const signedSlotCount = session.slots.filter((s) => Boolean(capturedBySlot[s.id])).length;
      const submitRes = await submitRecipientSignedPdf({
        session,
        pdfBytes: assembled.pdfBytes,
        sha256Hex: assembled.sha256Hex,
        fileName: assembled.fileName,
        signedSlotCount,
        isFr,
      });

      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      }
      const blob = new Blob([new Uint8Array(assembled.pdfBytes)], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);
      activeBlobUrlRef.current = blobUrl;

      setSubmitOutcome({
        forwardedToNextSigner: submitRes.forwardedToNextSigner,
        advisorNotified: submitRes.advisorNotified,
        nextSignerNotified: submitRes.nextSignerNotified,
      });
      setAssemblyResult({
        pdfBytes: assembled.pdfBytes,
        blobUrl,
        fileName: assembled.fileName,
        sha256Hex: assembled.sha256Hex,
        totalPages: assembled.totalPages,
        assembledAtIso: new Date().toISOString(),
      });
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err: any) {
      setSubmitError(
        err?.message ||
          (isFr
            ? "Impossible d'envoyer le document signé. Veuillez réessayer."
            : "Could not submit signed document. Please retry.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-md p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0f2942]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {signerStepText
                ? isFr
                  ? `Séance de signature à distance · ${signerStepText}`
                  : `Prepared Remote Signing Request · ${signerStepText}`
                : isFr
                  ? "Séance de signature à distance préparée"
                  : "Prepared Remote Signing Request"}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            {session.carrierName} · {session.formCode} · {session.clientDisplayName}
          </p>
          {session.instructions && (
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              {session.instructions}
            </p>
          )}
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500">
          {isFr ? "Expire le :" : "Expires:"}{" "}
          {new Date(session.expiresAtIso).toLocaleDateString(isFr ? "fr-CA" : "en-CA")}
        </p>
      </div>

      {submitError && (
        <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-md text-sm text-rose-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <Step2ClientSigning
        setup={virtualSetup}
        slots={session.slots}
        basePdfBytes={basePdfBytes}
        capturedBySlot={capturedBySlot}
        onConfirmSlotSignature={handleConfirmSlotSignature}
        onClearSlotSignature={handleClearSlotSignature}
        onBack={handleWipeSession}
        onFinishSigning={handleRecipientFinish}
        isAssembling={submitting}
        backLabel={isFr ? "Quitter" : "Exit"}
        finishLabel={
          isForwarded
            ? isFr
              ? "Signer et transmettre au suivant"
              : "Sign & Forward to Next Signatory"
            : isFr
              ? "Signer et retourner au conseiller"
              : "Sign & Return to Advisor"
        }
        assemblingLabel={
          isForwarded
            ? isFr
              ? "Transmission au signataire suivant..."
              : "Forwarding to Next Signatory..."
            : isFr
              ? "Envoi du PDF signé..."
              : "Returning Signed PDF..."
        }
        isFr={isFr}
      />
    </div>
  );
};
