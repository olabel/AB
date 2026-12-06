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
  SignatureSlotConfig,
} from "../../types/signing.ts";

export interface RemoteDispatchModalProps {
  isOpen: boolean;
  setup: DocumentSetupState;
  slots: SignatureSlotConfig[];
  basePdfBytes: Uint8Array | null;
  onClose: () => void;
  onOpenAdminInbox: () => void;
  isFr?: boolean;
}

export const RemoteDispatchModal: React.FC<RemoteDispatchModalProps> = ({
  isOpen,
  setup,
  slots,
  basePdfBytes,
  onClose,
  onOpenAdminInbox,
  isFr = false,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientNote, setRecipientNote] = useState("");
  const [expiryDays, setExpiryDays] = useState(7);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showNewTabOption, setShowNewTabOption] = useState<boolean>(() =>
    isRunningInEmbeddedIframe()
  );
  const [dispatchResult, setDispatchResult] = useState<EnvelopeDispatchResult | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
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
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        setDispatchResult(null);
        setErrorMsg(null);
        setRecipientEmail("");
        setRecipientNote("");
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const isAdmin = isAuthorizedSigningAdmin(user);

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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim())) {
      setErrorMsg(
        isFr
          ? "Veuillez saisir une adresse courriel valide pour le destinataire."
          : "Please enter a valid recipient email address."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await createAndDispatchEnvelope({
        setup,
        slots,
        basePdfBytes,
        recipientEmail,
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

  const handleCopyUrl = () => {
    if (!dispatchResult) return;
    const markCopied = () => {
      setCopiedLink(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedLink(false), 2500);
    };
    const fallbackCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = dispatchResult.signingUrl;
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
      navigator.clipboard.writeText(dispatchResult.signingUrl).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  const handleResetAndClose = () => {
    setDispatchResult(null);
    setErrorMsg(null);
    setRecipientEmail("");
    setRecipientNote("");
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispatch-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-md shadow-xl overflow-hidden my-auto">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">
              {getResolvedCarrierName(setup)} · {setup.formCode || (isFr ? "Document" : "Document")}
            </p>
            <h3 id="dispatch-dialog-title" className="text-base sm:text-lg font-semibold text-slate-900">
              {isFr ? "Envoyer le formulaire au destinataire" : "Send Form to Recipient for Signature"}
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

        <div className="p-5 sm:p-6 space-y-5">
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
                      {isFr
                        ? `Un courriel contenant le lien unique de signature vient d'être envoyé à ${recipientEmail}.`
                        : `An invitation email with the unique signing link was sent to ${recipientEmail}.`}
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
                          ? "L'envoi automatique par serveur est inactif. Utilisez « Envoyer par messagerie » ou copiez le lien ci-dessous pour le transmettre au destinataire."
                          : "Server email auto-dispatch did not send. Click Open in Email App or copy the signing link below to send it directly.")}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  {isFr ? "Lien unique du destinataire" : "Recipient Tokenized Signing Link"}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={dispatchResult.signingUrl}
                    className="flex-1 min-h-[42px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md text-slate-900 select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <a
                  href={buildSigningMailtoHref({
                    recipientEmail,
                    recipientName: setup.clientNames,
                    carrierName: getResolvedCarrierName(setup),
                    formCode: setup.formCode,
                    signingUrl: dispatchResult.signingUrl,
                    instructions: recipientNote,
                    expiresAtIso: dispatchResult.expiresAtIso,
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
                  {isFr ? "Signataire :" : "Recipient:"}{" "}
                  <strong className="text-slate-900">{setup.clientNames}</strong> ·{" "}
                  <span className="font-mono tabular-nums">
                    {setup.pageCount} {setup.pageCount === 1 ? "page" : "pages"} · {slots.length}{" "}
                    {slots.length === 1 ? (isFr ? "signature" : "box") : isFr ? "signatures" : "boxes"}
                  </span>
                </span>
                <span className="text-slate-500 font-mono">{user?.email}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="dispatch-email" className="block text-sm font-medium text-slate-800">
                    {isFr ? "Courriel du destinataire" : "Recipient Email Address"}
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="dispatch-email"
                      type="email"
                      required
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dispatch-expiry" className="block text-sm font-medium text-slate-800">
                    {isFr ? "Validité du lien" : "Link Expiry"}
                  </label>
                  <select
                    id="dispatch-expiry"
                    value={expiryDays}
                    onChange={(e) => setExpiryDays(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                  >
                    <option value={3}>{isFr ? "3 jours" : "3 days"}</option>
                    <option value={7}>{isFr ? "7 jours" : "7 days"}</option>
                    <option value={14}>{isFr ? "14 jours" : "14 days"}</option>
                    <option value={30}>{isFr ? "30 jours" : "30 days"}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="dispatch-note" className="block text-sm font-medium text-slate-800">
                  {isFr ? "Instructions pour le signataire (optionnel)" : "Instructions for Recipient (Optional)"}
                </label>
                <textarea
                  id="dispatch-note"
                  rows={2}
                  maxLength={500}
                  value={recipientNote}
                  onChange={(e) => setRecipientNote(e.target.value)}
                  placeholder={
                    isFr
                      ? "ex. Veuillez vérifier les bénéficiaires à la page 2 puis signer avec votre doigt."
                      : "e.g. Please review beneficiary details on page 2 and sign inside the highlighted boxes."
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
                />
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
