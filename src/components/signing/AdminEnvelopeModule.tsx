import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Archive,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Lock,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  XCircle,
  AlertCircle,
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
  deleteAdminEnvelope,
  downloadAdminSignedPdf,
  getActiveSignatoryForEnvelope,
  listAndSyncAdminEnvelopes,
  resendAdminInviteEmail,
  updateAdminEnvelopeStatus,
} from "../../lib/signingEnvelopeStore.ts";
import { inspectPdfPageCount } from "../../lib/pdfSigningEngine.ts";
import type { SigningEnvelopeRecord } from "../../types/signing.ts";
import { PdfPagePreview } from "./PdfPagePreview.tsx";

export interface AdminEnvelopeModuleProps {
  onPrepareNewForm: () => void;
  isFr?: boolean;
}

type StatusFilter = "all" | "pending" | "completed" | "closed";

export const AdminEnvelopeModule: React.FC<AdminEnvelopeModuleProps> = ({
  onPrepareNewForm,
  isFr = false,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const [envelopes, setEnvelopes] = useState<SigningEnvelopeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showNewTabOption, setShowNewTabOption] = useState<boolean>(() =>
    isRunningInEmbeddedIframe()
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [filter, setFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [failedEmailTarget, setFailedEmailTarget] = useState<{
    envelope: SigningEnvelopeRecord;
    recipientEmail: string;
    recipientName: string;
    signingUrl: string;
    signerOrder: number;
    totalSigners: number;
  } | null>(null);

  // Admin PDF inspection modal state
  const [inspectState, setInspectState] = useState<{
    envelope: SigningEnvelopeRecord;
    pdfBytes: Uint8Array;
    fileName: string;
    sha256Hex: string;
    totalPages: number;
    blobUrl: string;
    page: number;
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const inspectRef = useRef(inspectState);
  inspectRef.current = inspectState;

  const isAdmin = isAuthorizedSigningAdmin(user);

  useEffect(() => {
    const unsub = subscribeSigningAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => {
      unsub();
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (inspectRef.current) {
        URL.revokeObjectURL(inspectRef.current.blobUrl);
        inspectRef.current.pdfBytes.fill(0);
      }
    };
  }, []);

  const loadInbox = useCallback(async () => {
    if (!isAuthorizedSigningAdmin(user)) return;
    setLoading(true);
    setErrorMsg(null);
    setFailedEmailTarget(null);
    try {
      const list = await listAndSyncAdminEnvelopes();
      setEnvelopes(list);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (isFr
            ? "Impossible de charger vos demandes de signature."
            : "Unable to load signing envelopes from Firestore.")
      );
    } finally {
      setLoading(false);
    }
  }, [user, isFr]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadInbox();
    } else if (authReady && !isAdmin) {
      setEnvelopes([]);
    }
  }, [authReady, isAdmin, loadInbox]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToastMsg(null), 3500);
  };

  const handleSignIn = async () => {
    setErrorMsg(null);
    setFailedEmailTarget(null);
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

  useEffect(() => {
    if (!inspectState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        URL.revokeObjectURL(inspectState.blobUrl);
        inspectState.pdfBytes.fill(0);
        setInspectState(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectState]);

  const handleCopySessionUrl = (sessionToken: string, keyId: string) => {
    const basePath = isFr ? "/fr/sign" : "/sign";
    const url = `${window.location.origin}${basePath}?session=${encodeURIComponent(sessionToken)}`;
    const markCopied = () => {
      setCopiedKey(keyId);
      window.setTimeout(() => setCopiedKey((prev) => (prev === keyId ? null : prev)), 2200);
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
        // Clipboard unavailable
      }
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  const handleDownloadSigned = async (env: SigningEnvelopeRecord) => {
    setBusyId(env.id);
    setErrorMsg(null);
    setFailedEmailTarget(null);
    try {
      const { pdfBytes, fileName } = await downloadAdminSignedPdf(env);
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
        pdfBytes.fill(0);
      }, 2000);
      showToast(isFr ? `Téléchargement de ${fileName}` : `Downloaded ${fileName}`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to download signed PDF.");
    } finally {
      setBusyId(null);
    }
  };

  const handleInspectSigned = async (env: SigningEnvelopeRecord) => {
    setBusyId(env.id);
    setErrorMsg(null);
    setFailedEmailTarget(null);
    try {
      const { pdfBytes, fileName, sha256Hex } = await downloadAdminSignedPdf(env);
      const totalPages = await inspectPdfPageCount(pdfBytes);
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);

      if (inspectState) {
        URL.revokeObjectURL(inspectState.blobUrl);
        inspectState.pdfBytes.fill(0);
      }
      setInspectState({
        envelope: env,
        pdfBytes,
        fileName,
        sha256Hex,
        totalPages,
        blobUrl,
        page: 1,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to load signed PDF preview.");
    } finally {
      setBusyId(null);
    }
  };

  const closeInspector = () => {
    if (!inspectState) return;
    URL.revokeObjectURL(inspectState.blobUrl);
    inspectState.pdfBytes.fill(0);
    setInspectState(null);
  };

  const handleResend = async (env: SigningEnvelopeRecord, targetSessionToken?: string) => {
    setBusyId(env.id);
    setErrorMsg(null);
    setFailedEmailTarget(null);
    const active = getActiveSignatoryForEnvelope(env);
    const matchedSig =
      targetSessionToken && env.signatories
        ? env.signatories.find((s) => s.sessionToken === targetSessionToken)
        : undefined;
    const fallbackTarget = {
      sessionToken: matchedSig?.sessionToken || active.sessionToken,
      email: matchedSig?.email || active.email,
      name: matchedSig?.name || active.name,
      order: matchedSig?.order || active.order,
      total: env.totalSigners || env.signatories?.length || active.total,
    };
    try {
      const res = await resendAdminInviteEmail(env, isFr, targetSessionToken);
      if (res.emailSent) {
        showToast(
          isFr
            ? `Invitation renvoyée à ${res.recipientEmail}`
            : `Invitation email resent to ${res.recipientEmail}`
        );
        await loadInbox();
      } else {
        setFailedEmailTarget({
          envelope: env,
          recipientEmail: res.recipientEmail,
          recipientName: res.recipientName,
          signingUrl: res.signingUrl,
          signerOrder: res.signerOrder,
          totalSigners: res.totalSigners,
        });
        setErrorMsg(
          res.message ||
            (isFr
              ? "Le courriel automatique n'a pas pu être envoyé. Utilisez « Ouvrir dans l'app courriel » ou « Copier le lien »."
              : "Automatic email could not be sent. Use Open in Email App or Copy Link below.")
        );
      }
    } catch (err: any) {
      const fallbackUrl = `${window.location.origin}${isFr ? "/fr/sign" : "/sign"}?session=${encodeURIComponent(
        fallbackTarget.sessionToken
      )}`;
      setFailedEmailTarget({
        envelope: env,
        recipientEmail: fallbackTarget.email,
        recipientName: fallbackTarget.name,
        signingUrl: fallbackUrl,
        signerOrder: fallbackTarget.order,
        totalSigners: fallbackTarget.total,
      });
      setErrorMsg(err?.message || "Unable to resend invite.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (env: SigningEnvelopeRecord, next: "revoked" | "archived") => {
    setBusyId(env.id);
    setErrorMsg(null);
    setFailedEmailTarget(null);
    try {
      await updateAdminEnvelopeStatus(env, next);
      await loadInbox();
      showToast(
        next === "revoked"
          ? isFr
            ? "Lien révoqué."
            : "Signing link revoked."
          : isFr
            ? "Demande archivée."
            : "Request archived."
      );
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to update request status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (env: SigningEnvelopeRecord) => {
    setBusyId(env.id);
    setConfirmDeleteId(null);
    setErrorMsg(null);
    setFailedEmailTarget(null);
    try {
      await deleteAdminEnvelope(env);
      await loadInbox();
      showToast(isFr ? "Demande supprimée définitivement." : "Envelope permanently deleted.");
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to delete envelope.");
    } finally {
      setBusyId(null);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-8 text-center text-sm text-slate-500">
        {isFr ? "Initialisation de l'accès administrateur..." : "Checking administrator session..."}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-md p-6 sm:p-8 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0f2942]">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>
              {isFr
                ? "Boîte de réception & suivi administrateur"
                : "Admin Dispatch & Returned Forms Inbox"}
            </span>
          </div>
          <h2 className="text-xl font-semibold text-slate-900">
            {isFr
              ? "Connexion requise pour consulter les formulaires envoyés"
              : "Sign in to manage sent & returned signing forms"}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isFr
              ? `Seul le compte administrateur autorisé (${SIGNING_ADMIN_EMAIL}) peut créer des liens de signature à distance, vérifier les documents complétés et télécharger les PDF retournés.`
              : `Only the authorized advisor account (${SIGNING_ADMIN_EMAIL}) can inspect recipient invitations, revoke links, or download returned signed PDFs.`}
          </p>
        </div>

        {user && !isAdmin && (
          <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-md text-xs text-amber-900 flex items-center justify-between gap-3">
            <span>
              {isFr
                ? `Connecté avec ${user.email}. Ce compte n'est pas autorisé pour l'administration.`
                : `Signed in as ${user.email}, which does not have admin inbox permission.`}
            </span>
            <button
              type="button"
              onClick={() => signOutSigningAdmin()}
              className="underline font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFr ? "Déconnexion" : "Sign Out"}
            </button>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-start gap-2 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={authBusy}
            onClick={handleSignIn}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#0f2942] hover:bg-[#163859] text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>
              {authBusy
                ? isFr
                  ? "Connexion en cours..."
                  : "Signing In..."
                : isFr
                  ? "Se connecter avec Google"
                  : "Sign In with Google"}
            </span>
          </button>

          {showNewTabOption && (
            <a
              href={getStandaloneSigningUrl(isFr ? "/fr/sign?admin=inbox" : "/sign?admin=inbox")}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>
                {isFr ? "Ouvrir dans un nouvel onglet" : "Open in New Tab to Sign In"}
              </span>
            </a>
          )}
        </div>
      </div>
    );
  }

  const awaitingCount = envelopes.filter((e) => e.status === "pending").length;
  const completedCount = envelopes.filter((e) => e.status === "completed").length;
  const closedCount = envelopes.filter((e) => e.status === "revoked" || e.status === "archived").length;

  const normalizedQ = searchQuery.trim().toLowerCase();
  const filteredEnvelopes = envelopes.filter((env) => {
    if (filter === "pending" && env.status !== "pending") return false;
    if (filter === "completed" && env.status !== "completed") return false;
    if (filter === "closed" && env.status !== "revoked" && env.status !== "archived") return false;
    if (!normalizedQ) return true;
    const matchSignatory = env.signatories?.some(
      (s) =>
        s.name.toLowerCase().includes(normalizedQ) ||
        s.email.toLowerCase().includes(normalizedQ)
    );
    return (
      Boolean(matchSignatory) ||
      env.clientNames.toLowerCase().includes(normalizedQ) ||
      env.recipientEmail.toLowerCase().includes(normalizedQ) ||
      env.formCode.toLowerCase().includes(normalizedQ) ||
      env.carrierName.toLowerCase().includes(normalizedQ)
    );
  });

  const renderStatus = (env: SigningEnvelopeRecord) => {
    const expired = env.status === "pending" && new Date(env.expiresAtIso).getTime() <= Date.now();
    const total = env.totalSigners || env.signatories?.length || 1;
    const active = getActiveSignatoryForEnvelope(env);

    if (env.status === "completed") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {total > 1
              ? isFr
                ? `Signé (${total}/${total})`
                : `Signed (${total}/${total})`
              : isFr
                ? "Signé et retourné"
                : "Signed & Returned"}
          </span>
        </span>
      );
    }
    if (expired) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isFr ? "Expiré" : "Expired"}</span>
        </span>
      );
    }
    if (env.status === "pending") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2942]">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {total > 1
              ? isFr
                ? `Signataire ${active.order}/${total}`
                : `Awaiting Signatory ${active.order}/${total}`
              : isFr
                ? "En attente de signature"
                : "Awaiting Signature"}
          </span>
        </span>
      );
    }
    if (env.status === "revoked") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isFr ? "Révoqué" : "Revoked"}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Archive className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{isFr ? "Archivé" : "Archived"}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Admin Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-slate-500">
            {user?.email} · {isFr ? "Boîte d'envoi administrateur" : "Admin Signing Requests"}
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            {isFr ? "Formulaires envoyés et signatures retournées" : "Sent Envelopes & Returned Signatures"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadInbox}
            disabled={loading}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{isFr ? "Actualiser" : "Refresh"}</span>
          </button>

          <button
            type="button"
            onClick={onPrepareNewForm}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#0f2942] hover:bg-[#163859] text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFr ? "Préparer un formulaire" : "Prepare & Send Form"}</span>
          </button>

          <button
            type="button"
            onClick={() => signOutSigningAdmin()}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFr ? "Déconnexion" : "Sign Out"}</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">{isFr ? "Total des demandes" : "Total Requests"}</p>
          <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {envelopes.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">{isFr ? "En attente client" : "Awaiting Client"}</p>
          <p className="text-2xl font-semibold text-[#0f2942] font-mono tabular-nums mt-1">
            {awaitingCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">{isFr ? "Signés et retournés" : "Signed & Returned"}</p>
          <p className="text-2xl font-semibold text-emerald-700 font-mono tabular-nums mt-1">
            {completedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-4">
          <p className="text-xs text-slate-500">{isFr ? "Archivés / révoqués" : "Archived / Revoked"}</p>
          <p className="text-2xl font-semibold text-slate-600 font-mono tabular-nums mt-1">
            {closedCount}
          </p>
        </div>
      </div>

      {toastMsg && (
        <div role="status" className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs text-emerald-900">
          {toastMsg}
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="p-3.5 bg-amber-50 border border-amber-300 rounded-md text-xs text-amber-950 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2 flex-1 min-w-[240px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
          {failedEmailTarget && (
            <a
              href={buildSigningMailtoHref({
                recipientEmail: failedEmailTarget.recipientEmail,
                recipientName: failedEmailTarget.recipientName,
                carrierName: failedEmailTarget.envelope.carrierName,
                formCode: failedEmailTarget.envelope.formCode,
                signingUrl: failedEmailTarget.signingUrl,
                instructions: failedEmailTarget.envelope.recipientNote,
                expiresAtIso: failedEmailTarget.envelope.expiresAtIso,
                signerOrder: failedEmailTarget.signerOrder,
                totalSigners: failedEmailTarget.totalSigners,
                isFr,
              })}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0f2942] hover:bg-[#163859] text-white font-semibold whitespace-nowrap shrink-0 no-underline"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isFr ? "Ouvrir dans l'app courriel" : "Open in Email App"}</span>
            </a>
          )}
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md border border-slate-200">
          {(
            [
              ["all", isFr ? "Toutes" : "All"],
              ["pending", isFr ? "En attente" : "Awaiting"],
              ["completed", isFr ? "Retournées" : "Returned"],
              ["closed", isFr ? "Fermées" : "Closed"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === key
                  ? "bg-white text-[#0f2942] border border-slate-200 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isFr ? "Rechercher client, courriel, formulaire..." : "Search client, email, form..."
            }
            className="w-full min-h-[40px] pl-9 pr-3 py-1.5 text-base sm:text-xs bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:border-[#0f2942]"
          />
        </div>
      </div>

      {/* Table / List */}
      <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
        {loading && envelopes.length === 0 ? (
          <div className="divide-y divide-slate-200">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="p-4 flex items-center justify-between gap-4 animate-pulse">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-48 bg-slate-200 rounded" />
                  <div className="h-3 w-64 bg-slate-100 rounded" />
                </div>
                <div className="h-8 w-28 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : filteredEnvelopes.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              {envelopes.length === 0
                ? isFr
                  ? "Aucun formulaire envoyé pour le moment."
                  : "No signing requests dispatched yet."
                : isFr
                  ? "Aucun résultat ne correspond à ce filtre."
                  : "No requests match your current search or filter."}
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {isFr
                ? "Préparez un document PDF dans l'espace de signature, placez vos zones de signature, puis cliquez sur « Envoyer au destinataire »."
                : "Configure a base PDF and signature boxes in Prepare & Sign, then click Send to Recipient to generate a tracked signing link."}
            </p>
            {envelopes.length === 0 && (
              <button
                type="button"
                onClick={onPrepareNewForm}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#0f2942] text-white hover:bg-[#163859] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isFr ? "Préparer un premier formulaire" : "Prepare First Form"}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">{isFr ? "Client & destinataires" : "Client & Signatories"}</th>
                  <th className="py-3 px-4">{isFr ? "Document" : "Document"}</th>
                  <th className="py-3 px-4">{isFr ? "Statut" : "Status"}</th>
                  <th className="py-3 px-4">{isFr ? "Dates" : "Dates"}</th>
                  <th className="py-3 px-4 text-right">{isFr ? "Actions" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredEnvelopes.map((env) => {
                  const isBusy = busyId === env.id;
                  const activeSig = getActiveSignatoryForEnvelope(env);
                  const hasMultiple = Boolean(env.signatories && env.signatories.length > 1);
                  const isExpired =
                    env.status === "pending" && new Date(env.expiresAtIso).getTime() <= Date.now();

                  return (
                    <tr key={env.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="py-3.5 px-4 align-top space-y-1">
                        <p className="font-semibold text-slate-900 text-sm">{env.clientNames}</p>
                        {hasMultiple && env.signatories ? (
                          <div className="space-y-1 pt-0.5">
                            {env.signatories.map((sig) => (
                              <div key={sig.sessionToken} className="flex items-center gap-1.5 text-[11px]">
                                <span
                                  className={`font-mono font-semibold ${
                                    sig.status === "completed"
                                      ? "text-emerald-700"
                                      : sig.status === "pending"
                                        ? "text-[#0f2942]"
                                        : "text-slate-400"
                                  }`}
                                >
                                  S{sig.order}
                                </span>
                                <span className="text-slate-700 truncate max-w-[130px]">{sig.name}</span>
                                <span className="text-slate-500 font-mono truncate max-w-[160px]">
                                  {sig.email}
                                </span>
                                {sig.status === "completed" ? (
                                  <Check className="w-3 h-3 text-emerald-700 shrink-0" aria-hidden="true" />
                                ) : env.status === "pending" && !isExpired ? (
                                  <button
                                    type="button"
                                    onClick={() => handleCopySessionUrl(sig.sessionToken, sig.sessionToken)}
                                    title={isFr ? `Copier lien S${sig.order}` : `Copy link for Signatory ${sig.order}`}
                                    className="text-[10px] underline text-[#0f2942] hover:text-slate-900 cursor-pointer shrink-0"
                                  >
                                    {copiedKey === sig.sessionToken
                                      ? isFr
                                        ? "Copié"
                                        : "Copied"
                                      : isFr
                                        ? "Lien"
                                        : "Link"}
                                  </button>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-slate-600 font-mono text-[11px]">{env.recipientEmail}</p>
                        )}
                        {env.contractNumber && (
                          <p className="text-slate-400 font-mono text-[11px]">#{env.contractNumber}</p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-medium text-slate-800">{env.carrierName}</p>
                        <p className="text-slate-500 font-mono text-[11px]">{env.formCode}</p>
                        {env.signedSha256Hex && (
                          <p className="text-emerald-700 font-mono tabular-nums text-[10px] mt-0.5">
                            SHA-256: {env.signedSha256Hex.slice(0, 12)}…
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div>{renderStatus(env)}</div>
                        {env.status === "pending" && !isExpired && (
                          <p
                            className={`text-[11px] mt-1 ${
                              activeSig.emailSent ? "text-emerald-700" : "text-amber-700"
                            }`}
                          >
                            {activeSig.emailSent
                              ? isFr
                                ? "Courriel envoyé"
                                : "Email sent"
                              : activeSig.order > 1
                                ? isFr
                                  ? "Auto-notifié / renvoi dispo"
                                  : "Handoff active"
                                : isFr
                                  ? "Courriel non envoyé automatiquement"
                                  : "Email not auto-sent"}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top font-mono tabular-nums text-[11px] text-slate-600 whitespace-nowrap">
                        <p>
                          {isFr ? "Envoyé :" : "Sent:"}{" "}
                          {new Date(env.createdAtIso).toLocaleDateString(isFr ? "fr-CA" : "en-CA")}
                        </p>
                        {env.completedAtIso ? (
                          <p className="text-emerald-700">
                            {isFr ? "Signé :" : "Signed:"}{" "}
                            {new Date(env.completedAtIso).toLocaleDateString(isFr ? "fr-CA" : "en-CA")}
                          </p>
                        ) : (
                          <p className="text-slate-400">
                            {isFr ? "Expire :" : "Exp:"}{" "}
                            {new Date(env.expiresAtIso).toLocaleDateString(isFr ? "fr-CA" : "en-CA")}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {env.status === "completed" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleInspectSigned(env)}
                                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isFr ? "Voir" : "Inspect"}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDownloadSigned(env)}
                                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0f2942] text-white hover:bg-[#163859] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isFr ? "Télécharger" : "Download PDF"}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusChange(env, "archived")}
                                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isFr ? "Archiver" : "Archive"}</span>
                              </button>
                            </>
                          )}

                          {env.status === "pending" && (
                            <>
                              {!isExpired && (
                                <>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleCopySessionUrl(activeSig.sessionToken, env.id)}
                                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                  >
                                    {copiedKey === env.id ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                                        <span>{isFr ? "Copié" : "Copied"}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>{isFr ? "Copier le lien" : "Copy Link"}</span>
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleResend(env, activeSig.sessionToken)}
                                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                  >
                                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{isFr ? "Renvoyer" : "Resend"}</span>
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusChange(env, "revoked")}
                                className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{isFr ? "Révoquer" : "Revoke"}</span>
                              </button>
                            </>
                          )}

                          {(env.status === "revoked" || env.status === "archived") && (
                            <>
                              {env.signedPdfChunkCount && env.signedPdfChunkCount > 0 ? (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDownloadSigned(env)}
                                  className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                >
                                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{isFr ? "PDF" : "Download PDF"}</span>
                                </button>
                              ) : null}
                              {confirmDeleteId === env.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleDelete(env)}
                                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-700 text-white hover:bg-rose-800 font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{isFr ? "Confirmer" : "Confirm Delete"}</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="min-h-[34px] px-2 py-1 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    {isFr ? "Annuler" : "Cancel"}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(env.id)}
                                  className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>{isFr ? "Supprimer" : "Delete"}</span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Signed PDF Verification Drawer */}
      {inspectState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-pdf-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 overflow-y-auto"
        >
          <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-md shadow-xl overflow-hidden my-auto">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
              <div className="min-w-0">
                <p className="text-xs font-mono text-emerald-700 truncate">
                  SHA-256: {inspectState.sha256Hex}
                </p>
                <h3 id="inspect-pdf-title" className="text-base font-semibold text-slate-900 truncate">
                  {inspectState.envelope.clientNames} · {inspectState.fileName}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={inspectState.blobUrl}
                  download={inspectState.fileName}
                  rel="noopener"
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded bg-[#0f2942] text-white hover:bg-[#163859] whitespace-nowrap shrink-0 no-underline"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isFr ? "Télécharger" : "Download PDF"}</span>
                </a>
                <button
                  type="button"
                  onClick={closeInspector}
                  aria-label={isFr ? "Fermer" : "Close preview"}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3 bg-slate-50">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  {inspectState.envelope.carrierName} · {inspectState.envelope.formCode}
                </span>
                <div className="flex items-center gap-1.5 font-mono tabular-nums">
                  <button
                    type="button"
                    disabled={inspectState.page <= 1}
                    onClick={() =>
                      setInspectState((prev) => (prev ? { ...prev, page: Math.max(1, prev.page - 1) } : null))
                    }
                    className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded border border-slate-300 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="px-2">
                    {inspectState.page} / {inspectState.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={inspectState.page >= inspectState.totalPages}
                    onClick={() =>
                      setInspectState((prev) =>
                        prev ? { ...prev, page: Math.min(prev.totalPages, prev.page + 1) } : null
                      )
                    }
                    className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded border border-slate-300 bg-white text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="max-h-[70vh] overflow-y-auto">
                <PdfPagePreview
                  pdfBytes={inspectState.pdfBytes}
                  pageNumber={inspectState.page}
                  targetWidth={760}
                  isFr={isFr}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
