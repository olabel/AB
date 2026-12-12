import React, { useId, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Calendar, CheckCircle2, ArrowRight, ShieldCheck, AlertCircle, RefreshCw, Phone } from "lucide-react";
import { useLanguage } from "../context/LanguageContext.tsx";
import { trackLeadSubmit, trackBookingClick } from "../lib/track.ts";
import { TurnstileWidget } from "./TurnstileWidget.tsx";
import { siteConfig, getCtaLabel } from "../config/site.ts";

interface CalculatorLeadCaptureProps {
  calculatorName: string;
  summaryText: string;
  className?: string;
  topic?: string;
  customHeading?: string;
  customSubheading?: string;
  customButtonLabel?: string;
  analyticsCalculatorName?: string;
  analyticsTopic?: string;
}

export const CalculatorLeadCapture: React.FC<CalculatorLeadCaptureProps> = ({
  calculatorName,
  summaryText,
  className = "",
  topic,
  customHeading,
  customSubheading,
  customButtonLabel,
  analyticsCalculatorName,
  analyticsTopic,
}) => {
  const { isFr } = useLanguage();
  const uid = useId();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [province, setProvince] = useState("New Brunswick");
  const [optInBriefings, setOptInBriefings] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [formLoadedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [referenceNo, setReferenceNo] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSendPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg(isFr ? "Veuillez entrer une adresse courriel valide." : "Please enter a valid email address.");
      return;
    }

    if (honeypot) {
      // Bot detected, silently succeed
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    const generatedRef = "CALC-" + Math.floor(100000 + Math.random() * 900000);

    // Dispatch directly to server endpoint (/api/contact) where bot controls, rate limits,
    // and Firebase Admin SDK persistence are enforced server-side.
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim() || (isFr ? "Client potentiel" : "Prospective Client"),
          email: cleanEmail,
          topic: topic || "calculator",
          province: province || "New Brunswick",
          message: summaryText
            ? `Calculated Plan: ${calculatorName}\n\nSummary Breakdown:\n${summaryText}`
            : `Request for: ${calculatorName}`,
          consentPrivacy: true,
          consentEducational: optInBriefings,
          turnstileToken,
          formLoadedAt,
          honeypot,
          referenceNo: generatedRef,
          language: isFr ? "fr" : "en",
          source: `calculator_${(analyticsCalculatorName || calculatorName).toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || (isFr ? "Impossible d'enregistrer le plan." : "Unable to record plan."));
      }

      setReferenceNo(data.referenceNo || generatedRef);
      setSubmitted(true);
      trackLeadSubmit(analyticsTopic || topic || "calculator");
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          (isFr
            ? `Impossible d'envoyer le plan pour le moment. Veuillez joindre Ahmed Bello au ${siteConfig.publicPhone} ou planifier un appel direct sur Calendly.`
            : `Could not send the plan right now. Please reach out to Ahmed Bello directly at ${siteConfig.publicPhone} or schedule a review on Calendly: ${siteConfig.schedulingUrl}`)
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrorMsg(null);
    setHoneypot("");
  };

  return (
    <div
      className={`mt-6 p-6 sm:p-7 card-editorial border-[#2e4a3b]/50 space-y-5 relative overflow-hidden ${className}`}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#2e4a3b]" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#ece6da] pb-4">
        <div>
          <span className="eyebrow text-[#75581f] block mb-0.5">
            {customSubheading || (isFr ? "Conserver vos résultats" : "Save Your Calculations")}
          </span>
          <h4 className="font-serif text-lg sm:text-xl text-[#1c1b18] font-medium leading-snug">
            {customHeading || (isFr ? "Recevez ce plan personnalisé par courriel" : "Email me this customized plan")}
          </h4>
        </div>

        <a
          href={siteConfig.schedulingUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackBookingClick("calculator_lead_capture")}
          className="btn btn-primary text-xs py-2 px-3.5 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Calendar className="w-3.5 h-3.5 text-[#d6c298]" />
          <span>{getCtaLabel(isFr)}</span>
        </a>
      </div>

      {submitted ? (
        <div className="p-5 sm:p-6 bg-[#2e4a3b] text-[#f7f3eb] rounded-[2px] space-y-4 shadow-sm rise">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#d6c298] shrink-0 mt-0.5" />
            <div className="space-y-1.5 flex-1">
              <h5 className="font-serif text-base sm:text-lg font-medium text-[#f7f3eb]">
                {isFr ? "Plan personnalisé enregistré avec succès !" : "Customized Plan Successfully Saved!"}
              </h5>
              <p className="text-xs text-[#ece6da] leading-relaxed">
                {isFr ? (
                  <>
                    Une copie de votre calcul pour <strong>{calculatorName}</strong> a été enregistrée pour{" "}
                    <strong>{email}</strong> (Réf : {referenceNo || "En cours"}). Ahmed Bello examinera vos calculs et prendra contact avec vous si vous souhaitez approfondir votre stratégie.
                  </>
                ) : (
                  <>
                    A detailed breakdown of your <strong>{calculatorName}</strong> calculation has been saved for{" "}
                    <strong>{email}</strong> (Ref: {referenceNo || "Pending"}). Ahmed Bello will review your calculation details and follow up if you would like to explore next steps.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#f7f3eb]/20 flex flex-wrap items-center gap-3">
            <a
              href={siteConfig.schedulingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBookingClick("calculator_lead_capture_confirmed")}
              className="btn bg-[#d6c298] text-[#14211a] hover:bg-white text-xs py-2 px-3.5 inline-flex items-center gap-1.5 font-semibold transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{getCtaLabel(isFr)}</span>
            </a>
            <a
              href={`mailto:${siteConfig.publicEmail}?subject=${encodeURIComponent(`Plan: ${calculatorName}`)}&body=${encodeURIComponent(`Prospective Client: ${firstName || "Not provided"} (${email})\nProvince: ${province}\n\n${summaryText}`)}`}
              className="text-xs text-[#d6c298] hover:text-white underline inline-flex items-center gap-1 py-1"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{isFr ? "Ouvrir dans votre messagerie" : "Send direct email copy"}</span>
            </a>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-[#ece6da] hover:text-white underline inline-flex items-center gap-1 py-2 px-2 ml-auto cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{isFr ? "Calculer un autre scénario" : "Calculate another scenario"}</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSendPlan} className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 bg-[#fdf0ed] border border-[#d97768] text-[#8a3324] text-xs rounded-[2px] space-y-2 rise"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#8a3324] shrink-0 mt-0.5" />
                <div className="leading-relaxed font-medium">{errorMsg}</div>
              </div>
              <div className="pt-2 border-t border-[#d97768]/30 flex flex-wrap items-center gap-2.5 text-[#1c1b18] text-xs">
                <span className="font-semibold">{isFr ? "Contact direct :" : "Direct Contact:"}</span>
                <a href={`tel:${siteConfig.publicPhone.replace(/[^+\d]/g, "")}`} className="underline font-semibold text-[#2e4a3b] inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>{siteConfig.publicPhone}</span>
                </a>
                <span>•</span>
                <a
                  href={siteConfig.schedulingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-[#2e4a3b] inline-flex items-center gap-1"
                >
                  <Calendar className="w-3 h-3" />
                  <span>{getCtaLabel(isFr)}</span>
                </a>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor={`calc-name-${uid}`}
                className="block text-[0.72rem] font-semibold text-[#46423a] mb-1"
              >
                {isFr ? "Prénom (optionnel)" : "First Name (optional)"}
              </label>
              <input
                id={`calc-name-${uid}`}
                type="text"
                name="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder={isFr ? "ex. Sarah" : "e.g., Sarah"}
                className="w-full text-base sm:text-xs p-2.5 bg-white border border-[#d6cebd] rounded-[2px] focus:outline-none focus:border-[#2e4a3b]"
              />
            </div>

            <div>
              <label
                htmlFor={`calc-email-${uid}`}
                className="block text-[0.72rem] font-semibold text-[#1c1b18] mb-1"
              >
                {isFr ? "Adresse courriel" : "Email Address"} <span className="text-[#8a3324]">*</span>
              </label>
              <input
                id={`calc-email-${uid}`}
                type="email"
                required
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isFr ? "sarah@exemple.ca" : "sarah@example.ca"}
                className="w-full text-base sm:text-xs p-2.5 bg-white border border-[#d6cebd] rounded-[2px] focus:outline-none focus:border-[#2e4a3b]"
              />
            </div>

            <div>
              <label
                htmlFor={`calc-province-${uid}`}
                className="block text-[0.72rem] font-semibold text-[#46423a] mb-1"
              >
                {isFr ? "Province / Territoire" : "Province / Territory"}
              </label>
              <select
                id={`calc-province-${uid}`}
                name="province"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full text-base sm:text-xs p-2.5 bg-white border border-[#d6cebd] rounded-[2px] focus:outline-none focus:border-[#2e4a3b]"
              >
                <option value="New Brunswick">{isFr ? "Nouveau-Brunswick" : "New Brunswick"}</option>
                <option value="Alberta">Alberta</option>
                <option value="Ontario">Ontario</option>
                <option value="Nova Scotia">{isFr ? "Nouvelle-Écosse" : "Nova Scotia"}</option>
                <option value="Prince Edward Island">{isFr ? "Île-du-Prince-Édouard" : "Prince Edward Island"}</option>
                <option value="Newfoundland and Labrador">{isFr ? "Terre-Neuve-et-Labrador" : "Newfoundland and Labrador"}</option>
                <option value="Quebec">{isFr ? "Québec" : "Quebec"}</option>
                <option value="British Columbia">{isFr ? "Colombie-Britannique" : "British Columbia"}</option>
                <option value="Manitoba">Manitoba</option>
                <option value="Saskatchewan">Saskatchewan</option>
                <option value="Northwest Territories">{isFr ? "Territoires du Nord-Ouest" : "Northwest Territories"}</option>
                <option value="Yukon">Yukon</option>
                <option value="Nunavut">Nunavut</option>
              </select>
            </div>
          </div>

          {/* Invisible Honeypot anti-spam trap */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor={`calc-hp-${uid}`}>Leave blank</label>
            <input
              id={`calc-hp-${uid}`}
              type="text"
              name="honeypot"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {/* Turnstile Human Verification Challenge */}
          <TurnstileWidget onVerify={(token) => setTurnstileToken(token)} />

          {/* Optional educational briefing opt-in (never blocks requested breakdown delivery) */}
          <div className="flex items-start gap-2.5 pt-1">
            <input
              id={`calc-optin-${uid}`}
              type="checkbox"
              checked={optInBriefings}
              onChange={(e) => setOptInBriefings(e.target.checked)}
              className="mt-0.5 accent-[#2e4a3b] w-4 h-4 cursor-pointer"
            />
            <label
              htmlFor={`calc-optin-${uid}`}
              className="text-[0.75rem] text-[#46423a] leading-relaxed cursor-pointer select-none"
            >
              {isFr ? (
                <>
                  <span className="font-medium text-[#1c1b18]">Optionnel :</span> Envoyez-moi aussi les mises à jour ponctuelles lorsque les règles fiscales canadiennes ou les plafonds CELI/REER/CELIAPP changent (désabonnement en 1 clic).
                </>
              ) : (
                <>
                  <span className="font-medium text-[#1c1b18]">Optional:</span> Also send me occasional plain-language updates when Canadian tax rules or TFSA/RRSP/FHSA limits change (unsubscribe with 1 click anytime).
                </>
              )}
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary text-xs py-2.5 px-5 sm:whitespace-nowrap text-center flex items-center justify-center gap-2 shadow-xs cursor-pointer font-medium"
            >
              {submitting ? (
                <span>{isFr ? "Enregistrement et envoi..." : "Recording & Sending..."}</span>
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5 text-[#d6c298]" />
                  <span>
                    {customButtonLabel || (isFr ? "M'envoyer ce plan personnalisé" : "Email me this customized plan")}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-70" />
                </>
              )}
            </button>

            <span className="text-[0.7rem] text-[#625d52] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2e4a3b] shrink-0" />
              <span>
                {isFr ? (
                  <>
                    Utilisé uniquement pour cette synthèse &middot;{" "}
                    <Link to="/fr/privacy" className="underline hover:text-[#2e4a3b]">
                      Avis de confidentialité
                    </Link>
                  </>
                ) : (
                  <>
                    Used only to email this breakdown &middot;{" "}
                    <Link to="/privacy" className="underline hover:text-[#2e4a3b]">
                      Privacy notice
                    </Link>
                  </>
                )}
              </span>
            </span>
          </div>
        </form>
      )}
    </div>
  );
};
