import React, { useEffect, useRef, useState } from "react";
import {
  Send,
  X,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  Lock,
  ExternalLink,
  Mail,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import type { User } from "firebase/auth";
import {
  formatSigningAuthErrorMessage,
  getStandaloneSigningUrl,
  isAuthorizedSigningAdmin,
  isRunningInEmbeddedIframe,
  SIGNING_ADMIN_EMAIL,
  signInSigningAdminWithGoogle,
  signOutSigningAdmin,
  subscribeSigningAuth,
} from "../../lib/firebaseClient.ts";
import {
  buildSigningMailtoHref,
  createAndDispatchEnvelope,
} from "../../lib/signingEnvelopeStore.ts";
import { getResolvedCarrierName } from "../../lib/pdfSigningEngine.ts";
import type {
  DocumentSetupState,
  EnvelopeDispatchResult,
  SignatoryDraft,
  SignatureSlotConfig,
} from "../../types/signing.ts";

export interface RemoteDispatchModalProps {
  isOpen: boolean;
  setup: DocumentSetupState;
  slots: SignatureSlotConfig[];
  basePdfBytes: Uint8Array | null;
  onUpdateSlot?: (id: string, patch: Partial<SignatureSlotConfig>) => void;
  onClose: () => void;
  onOpenAdminInbox: () => void;
  isFr?: boolean;
}

function buildInitialSignatories(
  setup: DocumentSetupState,
  slots: SignatureSlotConfig[]
): SignatoryDraft[] {
  const maxSigner = Math.min(
    5,
    Math.max(1, ...slots.map((s) => (typeof s.signerIndex === "number" ? s.signerIndex : 1)))
  );
  const splitNames = setup.clientNames
    .split(/\s*(?:&|,|\band\b|\bet\b)\s*/i)
    .map((n) => n.trim())
    .filter(Boolean);

  return Array.from({ length: maxSigner }, (_, idx) => ({
    order: idx + 1,
    name:
      maxSigner === 1
        ? setup.clientNames.trim()
        : splitNames[idx] || "",
    email: "",
  }));
}

export const RemoteDispatchModal: React.FC<RemoteDispatchModalProps> = ({
  isOpen,
  setup,
  slots,
  basePdfBytes,
  onUpdateSlot,
  onClose,
  onOpenAdminInbox,
  isFr = false,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [signatories, setSignatories] = useState<SignatoryDraft[]>(() =>
    buildInitialSignatories(setup, slots)
  );
  const [recipientNote, setRecipientNote] = useState("");
  const [expiryDays, setExpiryDays] = useState(7);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showNewTabOption, setShowNewTabOption] = useState<boolean>(() =>
    isRunningInEmbeddedIframe()
  );
  const [dispatchResult, setDispatchResult] = useState<EnvelopeDispatchResult | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = subscribeSigningAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => {
      unsub();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isOpen && !dispatchResult) {
      setSignatories(buildInitialSignatories(setup, slots));
    }
    // Reset cleanly when modal re-opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleResetAndClose = () => {
    setDispatchResult(null);
    setErrorMsg(null);
    setCopiedToken(null);
    setRecipientNote("");
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        setDispatchResult(null);
        setErrorMsg(null);
        setCopiedToken(null);
        setRecipientNote("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const isAdmin = isAuthorizedSigningAdmin(user);
  const isMultiSignatory = signatories.length > 1;

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setAuthBusy(true);
    try {
      await signInSigningAdminWithGoogle();
    } catch (err) {
      const formatted = formatSigningAuthErrorMessage(err, isFr);
      setErrorMsg(formatted.message);
      if (formatted.showNewTabOption) {
        setShowNewTabOption(true);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAddSignatory = () => {
    if (signatories.length >= 5) return;
    setErrorMsg(null);
    const nextOrder = signatories.length + 1;
    setSignatories((prev) => [
      ...prev,
      {
        order: nextOrder,
        name: "",
        email: "",
      },
    ]);
  };

  const handleRemoveSignatory = (orderToRemove: number) => {
    if (signatories.length <= 1) return;
    setErrorMsg(null);
    // Reassign slots belonging to removed or shifted signatories cleanly
    if (onUpdateSlot) {
      for (const slot of slots) {
        const cur = slot.signerIndex || 1;
        if (cur === orderToRemove) {
          onUpdateSlot(slot.id, { signerIndex: 1 });
        } else if (cur > orderToRemove) {
          onUpdateSlot(slot.id, { signerIndex: cur - 1 });
        }
      }
    }
    setSignatories((prev) =>
      prev
        .filter((s) => s.order !== orderToRemove)
        .map((s, idx) => ({ ...s, order: idx + 1 }))
    );
  };

  const handleUpdateSignatory = (order: number, patch: Partial<SignatoryDraft>) => {
    setSignatories((prev) =>
      prev.map((s) => (s.order === order ? { ...s, ...patch } : s))
    );
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!basePdfBytes) {
      setErrorMsg(
        isFr
          ? "Chargez d'abord un document PDF de base."
          : "Load or upload a base PDF document first."
      );
      return;
    }
    if (!setup.formCode.trim() || !setup.clientNames.trim()) {
      setErrorMsg(
        isFr
          ? "Complétez le code du formulaire et le nom du client avant d'envoyer."
          : "Enter the Form Code and Client Full Name(s) before sending."
      );
      return;
    }

    for (const sig of signatories) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sig.email.trim())) {
        setErrorMsg(
          isFr
            ? `Veuillez saisir une adresse courriel valide pour le signataire ${sig.order}.`
            : `Please enter a valid email address for Signatory ${sig.order}.`
        );
        return;
      }
      if (isMultiSignatory) {
        const assignedCount = slots.filter((s) => (s.signerIndex || 1) === sig.order).length;
        if (assignedCount === 0) {
          setErrorMsg(
            isFr
              ? `Assignez au moins une zone de signature au signataire ${sig.order}.`
              : `Assign at least one signature box to Signatory ${sig.order}.`
          );
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const res = await createAndDispatchEnvelope({
        setup,
        slots,
        basePdfBytes,
        signatories,
        recipientNote,
        expiryDays,
        isFr,
      });
      setDispatchResult(res);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (isFr
            ? "Impossible de créer la demande de signature à distance."
            : "Unable to dispatch remote signing envelope.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyUrl = (url: string, tokenKey: string) => {
    const markCopied = () => {
      setCopiedToken(tokenKey);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedToken(null), 2500);
    };
    const fallbackCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        markCopied();
      } catch {
        // Manual selection fallback remains available in input
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  const firstSignatory = dispatchResult?.signatories?.[0];
  const queuedSignatories = dispatchResult?.signatories?.slice(1) || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispatch-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-md shadow-xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {getResolvedCarrierName(setup)} · {setup.formCode || (isFr ? "Document" : "Document")}
            </p>
            <h3 id="dispatch-dialog-title" className="text-base sm:text-lg font-semibold text-slate-900">
              {isFr ? "Envoyer le formulaire pour signature" : "Send Form for Remote Signature"}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label={isFr ? "Fermer" : "Close dialog"}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {!authReady ? (
            <div className="py-8 text-center text-sm text-slate-500">
              {isFr ? "Vérification de la session administrateur..." : "Checking admin session..."}
            </div>
          ) : !isAdmin ? (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-2 text-sm text-slate-700">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Lock className="w-4 h-4 text-[#0f2942]" aria-hidden="true" />
                  <span>
                    {isFr ? "Connexion administrateur requise" : "Admin Sign-In Required"}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  {isFr
                    ? `Connectez-vous avec votre compte Google administrateur autorisé (${SIGNING_ADMIN_EMAIL}) pour stocker les demandes de signature chiffrées par jeton et recevoir les documents retournés.`
                    : `Sign in with the authorized admin Google account (${SIGNING_ADMIN_EMAIL}) to issue tokenized signing links and receive completed PDFs back into your dashboard.`}
                </p>
              </div>

              {user && !isAdmin && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-md text-xs text-amber-900 flex items-center justify-between gap-3">
                  <span>
                    {isFr
                      ? `Compte connecté (${user.email}) non autorisé comme administrateur.`
                      : `Signed in as ${user.email}, which is not authorized for admin dispatch.`}
                  </span>
                  <button
                    type="button"
                    onClick={() => signOutSigningAdmin()}
                    className="underline font-medium shrink-0 cursor-pointer"
                  >
                    {isFr ? "Changer" : "Switch Account"}
                  </button>
                </div>
              )}

              {errorMsg && (
                <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-start gap-2 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleGoogleSignIn}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#0f2942] hover:bg-[#163859] text-white disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {authBusy
                      ? isFr
                        ? "Connexion..."
                        : "Signing In..."
                      : isFr
                        ? "Se connecter avec Google (Admin)"
                        : "Sign In with Google (Admin)"}
                  </span>
                </button>

                {showNewTabOption && (
                  <a
                    href={getStandaloneSigningUrl(isFr ? "/fr/sign?mode=client" : "/sign?mode=client")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-slate-600" aria-hidden="true" />
                    <span>
                      {isFr ? "Ouvrir dans un nouvel onglet pour se connecter" : "Open Portal in New Tab to Sign In"}
                    </span>
                  </a>
                )}
              </div>
            </div>
          ) : dispatchResult ? (
            <div className="space-y-5">
              {dispatchResult.emailSent ? (
                <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-md text-sm text-emerald-950">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      {isFr
                        ? "Demande créée et courriel d'invitation envoyé"
                        : "Signing Request Created & Invitation Email Sent"}
                    </p>
                    <p className="text-xs text-emerald-900">
                      {queuedSignatories.length > 0
                        ? isFr
                          ? `Le premier lien vient d'être envoyé à ${firstSignatory?.email || signatories[0]?.email}. Les signataires suivants recevront automatiquement leur invitation avec les signatures accumulées.`
                          : `Signatory 1's invitation was sent to ${firstSignatory?.email || signatories[0]?.email}. Subsequent signatories will automatically receive the signed PDF in sequence.`
                        : isFr
                          ? `Un courriel contenant le lien unique de signature vient d'être envoyé à ${firstSignatory?.email || signatories[0]?.email}.`
                          : `An invitation email with the unique signing link was sent to ${firstSignatory?.email || signatories[0]?.email}.`}
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-300 rounded-md text-sm text-amber-950"
                >
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1.5">
                    <p className="font-semibold">
                      {isFr
                        ? "Lien créé — le courriel automatique n'a pas pu être envoyé"
                        : "Signing Link Created — Automatic Email Was Not Sent"}
                    </p>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {dispatchResult.emailMessage ||
                        (isFr
                          ? "L'envoi automatique par serveur est inactif. Utilisez « Ouvrir dans la messagerie » ou copiez le lien ci-dessous."
                          : "Server email auto-dispatch did not send. Click Open in Email App or copy the signing link below.")}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  {queuedSignatories.length > 0
                    ? isFr
                      ? `Lien actif — Signataire 1 (${firstSignatory?.name})`
                      : `Active Link — Signatory 1 (${firstSignatory?.name})`
                    : isFr
                      ? "Lien unique du destinataire"
                      : "Recipient Tokenized Signing Link"}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={dispatchResult.signingUrl}
                    className="flex-1 min-h-[42px] px-3 py-2 text-base sm:text-xs font-mono bg-slate-50 border border-slate-300 rounded-md text-slate-900 select-all"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(dispatchResult.signingUrl, dispatchResult.sessionToken)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedToken === dispatchResult.sessionToken ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>{isFr ? "Copié" : "Copied"}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isFr ? "Copier" : "Copy Link"}</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                  {isFr ? "Expire le :" : "Expires:"}{" "}
                  {new Date(dispatchResult.expiresAtIso).toLocaleDateString(isFr ? "fr-CA" : "en-CA")} ·{" "}
                  {slots.length} {isFr ? "zones placées" : "placed slot(s)"}
                </p>
              </div>

              {queuedSignatories.length > 0 && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-2.5">
                  <p className="text-xs font-semibold text-slate-800 uppercase tracking-wider">
                    {isFr ? "File séquentielle préparée" : "Queued Sequential Signatories"}
                  </p>
                  <div className="divide-y divide-slate-200">
                    {queuedSignatories.map((sig) => (
                      <div key={sig.sessionToken} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {sig.order}. {sig.name}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono truncate">
                            {sig.email} · {isFr ? "En attente du signataire précédent" : `Locked until Signatory ${sig.order - 1} signs`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(sig.signingUrl, sig.sessionToken)}
                          className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedToken === sig.sessionToken ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
                              <span>{isFr ? "Copié" : "Copied"}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{isFr ? "Lien" : "Copy Link"}</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <a
                  href={buildSigningMailtoHref({
                    recipientEmail: firstSignatory?.email || signatories[0]?.email || "",
                    recipientName: firstSignatory?.name || setup.clientNames,
                    carrierName: getResolvedCarrierName(setup),
                    formCode: setup.formCode,
                    signingUrl: dispatchResult.signingUrl,
                    instructions: recipientNote,
                    expiresAtIso: dispatchResult.expiresAtIso,
                    signerOrder: 1,
                    totalSigners: dispatchResult.signatories?.length || 1,
                    isFr,
                  })}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Mail className="w-4 h-4 text-[#0f2942]" aria-hidden="true" />
                  <span>{isFr ? "Ouvrir dans la messagerie" : "Open in Email App"}</span>
                </a>

                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      handleResetAndClose();
                      onOpenAdminInbox();
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>{isFr ? "Boîte d'envoi" : "Admin Inbox"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="min-h-[44px] inline-flex items-center justify-center px-5 py-2 text-sm font-semibold rounded-md bg-[#0f2942] hover:bg-[#163859] text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isFr ? "Terminer" : "Done"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {isFr ? "Dossier :" : "Document:"}{" "}
                  <strong className="text-slate-900">{setup.clientNames}</strong> ·{" "}
                  <span className="font-mono tabular-nums">
                    {setup.pageCount} {setup.pageCount === 1 ? "page" : "pages"} · {slots.length}{" "}
                    {slots.length === 1 ? (isFr ? "signature" : "box") : isFr ? "signatures" : "boxes"}
                  </span>
                </span>
                <span className="text-slate-500 font-mono">{user?.email}</span>
              </div>

              {/* Signatories Builder (1..5 sequential signers) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#0f2942]" aria-hidden="true" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                      {isMultiSignatory
                        ? isFr
                          ? `Signataires séquentiels (${signatories.length}/5)`
                          : `Sequential Signatories (${signatories.length}/5)`
                        : isFr
                          ? "Destinataire"
                          : "Recipient"}
                    </span>
                  </div>
                  {signatories.length < 5 && (
                    <button
                      type="button"
                      onClick={handleAddSignatory}
                      className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border border-slate-300 bg-white text-[#0f2942] hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isFr ? "Ajouter un signataire" : "Add Signatory"}</span>
                    </button>
                  )}
                </div>

                {isMultiSignatory && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-2 leading-relaxed">
                    {isFr
                      ? "Signature séquentielle : chaque personne reçoit son propre lien privé dans l'ordre et transmet automatiquement le PDF cumulatif au signataire suivant."
                      : "Sequential handoff: Signatory 1 receives their link now. Once signed, Signatory 2 automatically receives the updated PDF with Signatory 1's signatures intact."}
                  </p>
                )}

                <div className="space-y-3">
                  {signatories.map((sig) => {
                    const assignedSlots = isMultiSignatory
                      ? slots.filter((s) => (s.signerIndex || 1) === sig.order)
                      : slots;

                    return (
                      <div
                        key={sig.order}
                        className="p-3.5 border border-slate-200 rounded-md bg-white space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0f2942]">
                            {isMultiSignatory
                              ? isFr
                                ? `Signataire ${sig.order} sur ${signatories.length}`
                                : `Signatory ${sig.order} of ${signatories.length}`
                              : isFr
                                ? "Destinataire principal"
                                : "Primary Recipient"}
                          </span>
                          <div className="flex items-center gap-2">
                            {isMultiSignatory && (
                              <span
                                className={`text-[11px] font-mono tabular-nums ${
                                  assignedSlots.length === 0 ? "text-rose-700 font-semibold" : "text-slate-500"
                                }`}
                              >
                                {assignedSlots.length}{" "}
                                {assignedSlots.length === 1
                                  ? isFr
                                    ? "zone assignée"
                                    : "box assigned"
                                  : isFr
                                    ? "zones assignées"
                                    : "boxes assigned"}
                              </span>
                            )}
                            {signatories.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveSignatory(sig.order)}
                                aria-label={isFr ? `Retirer signataire ${sig.order}` : `Remove signatory ${sig.order}`}
                                className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded border border-slate-200 text-slate-500 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label
                              htmlFor={`sig-name-${sig.order}`}
                              className="block text-xs font-medium text-slate-700"
                            >
                              {isFr ? "Nom complet" : "Full Name"}
                            </label>
                            <input
                              id={`sig-name-${sig.order}`}
                              type="text"
                              value={sig.name}
                              onChange={(e) =>
                                handleUpdateSignatory(sig.order, { name: e.target.value })
                              }
                              placeholder={
                                isMultiSignatory
                                  ? isFr
                                    ? `Nom du signataire ${sig.order}`
                                    : `Signatory ${sig.order} Name`
                                  : "e.g. Alexandria Martin"
                              }
                              className="w-full min-h-[40px] px-3 py-1.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor={`sig-email-${sig.order}`}
                              className="block text-xs font-medium text-slate-700"
                            >
                              {isFr ? "Adresse courriel" : "Email Address"}
                            </label>
                            <div className="relative">
                              <Mail
                                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                              />
                              <input
                                id={`sig-email-${sig.order}`}
                                type="email"
                                required
                                value={sig.email}
                                onChange={(e) =>
                                  handleUpdateSignatory(sig.order, { email: e.target.value })
                                }
                                placeholder="client@example.com"
                                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 text-base sm:text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                              />
                            </div>
                          </div>
                        </div>

                        {isMultiSignatory && onUpdateSlot && (
                          <div className="space-y-1.5 pt-1">
                            <span className="block text-[11px] font-medium text-slate-600">
                              {isFr
                                ? "Zones de signature attribuées à ce signataire :"
                                : "Assign signature boxes to this signatory:"}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {slots.map((slot) => {
                                const isAssigned = (slot.signerIndex || 1) === sig.order;
                                return (
                                  <button
                                    key={slot.id}
                                    type="button"
                                    onClick={() =>
                                      onUpdateSlot(slot.id, { signerIndex: sig.order })
                                    }
                                    className={`min-h-[30px] px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                                      isAssigned
                                        ? "bg-[#0f2942] border-[#0f2942] text-white"
                                        : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100"
                                    }`}
                                  >
                                    {slot.label} (p.{slot.pageNumber})
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="dispatch-note" className="block text-sm font-medium text-slate-800">
                    {isFr ? "Instructions (optionnel)" : "Instructions for Recipients (Optional)"}
                  </label>
                  <textarea
                    id="dispatch-note"
                    rows={2}
                    maxLength={500}
                    value={recipientNote}
                    onChange={(e) => setRecipientNote(e.target.value)}
                    placeholder={
                      isFr
                        ? "ex. Veuillez vérifier les bénéficiaires à la page 2 puis signer."
                        : "e.g. Please review beneficiary details on page 2 and sign inside your boxes."
                    }
                    className="w-full px-3 py-2 text-base sm:text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dispatch-expiry" className="block text-sm font-medium text-slate-800">
                    {isFr ? "Validité des liens" : "Link Expiry"}
                  </label>
                  <select
                    id="dispatch-expiry"
                    value={expiryDays}
                    onChange={(e) => setExpiryDays(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                  >
                    <option value={3}>{isFr ? "3 jours" : "3 days"}</option>
                    <option value={7}>{isFr ? "7 jours" : "7 days"}</option>
                    <option value={14}>{isFr ? "14 jours" : "14 days"}</option>
                    <option value={30}>{isFr ? "30 jours" : "30 days"}</option>
                  </select>
                </div>
              </div>

              {errorMsg && (
                <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isFr ? "Annuler" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 text-sm font-semibold rounded-md bg-[#0f2942] hover:bg-[#163859] text-white disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? isFr
                        ? "Préparation et envoi..."
                        : "Creating & Uploading..."
                      : isMultiSignatory
                        ? isFr
                          ? "Créer la chaîne et envoyer au signataire 1"
                          : "Create Chain & Email Signatory 1"
                        : isFr
                          ? "Créer le lien et envoyer"
                          : "Create Link & Send"}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
