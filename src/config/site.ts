/**
 * Site configuration and compliance constants.
 * Single source of truth for regulated titles, CTA copy, credentials, and live state.
 */

// DRAFT_MODE is set to false for production launch
export const DRAFT_MODE = false;

export const siteConfig = {
  name: "Ahmed Bello",
  legalName: "Ahmed Bello",
  designation: "Licensed Financial Solutions Professional",
  siteUrl: "https://www.ahmedbello.com",
  privacyContact: "Ahmed Bello, privacy@ahmedbello.com",
  privacyEmail: "privacy@ahmedbello.com",
  tagline: "Your money questions are connected. The answers should be, too.",
  footerBrandLine: "Understand your money. Make informed decisions. Build with intention.",
  portrait: "/assets/aistudio/unnamed_dd5949a8.webp",
  headshotUrl: "/assets/aistudio/unnamed_dd5949a8.webp",

  // Standardized primary call-to-action language & duration (single source of truth matching Calendly 30min event)
  callDurationMinutes: 30,
  ctaLabelEn: "Book a free 30-minute consultation",
  ctaLabelFr: "Réserver une consultation gratuite de 30 minutes",
  ctaShortLabelEn: "Book free 30-min call",
  ctaShortLabelFr: "Appel gratuit 30 min",
  secondaryCtaLabelEn: "Send a question",
  secondaryCtaLabelFr: "Envoyer une question",

  // Regulated credentials (verified provincial insurance licences & official regulator portals)
  credentials: {
    licenceType: "Licensed Life & Accident/Sickness Insurance Agent (LLQP)",
    provinces: "New Brunswick, Alberta & Ontario",
    licenceNumbers: "NB #230005047 · AB #M-5193113-1763384-2024 · ON #24222448",
    regulatorLookupUrls: [
      { label: "FCNB (New Brunswick Lookup)", url: "https://portal.fcnb.ca/InsuranceAgentListing/" },
      { label: "AIC (Alberta Agent Lookup)", url: "https://www.abcouncil.ab.ca/" },
      { label: "FSRA (Ontario Licence Search)", url: "https://www.fsrao.ca/" },
    ],
  },

  // Author / practice social profile URLs for schema.org sameAs (omit when empty)
  socialProfiles: [] as string[],

  // Independent financial professional credentials
  affiliationWording: "Independent Financial Practice",
  licensedProvinces: [
    "Alberta",
    "New Brunswick",
    "Ontario",
  ],
  publicEmail: "enquiries@ahmedbello.com",
  publicPhone: "+1-506-899-4941",
  schedulingUrl: "https://calendly.com/olabel/30min",
  bookingUrl: "https://calendly.com/olabel/30min",
  socialLinks: null as Record<string, string> | null,
  newsletterWebhookUrl: null as string | null,
  defaultFromEmail: "Ahmed Bello <enquiries@ahmedbello.com>",
};

export function hasSiteCredentials(
  creds: typeof siteConfig.credentials = siteConfig.credentials
): boolean {
  return Boolean(
    creds.licenceType.trim() ||
      creds.provinces.trim() ||
      creds.licenceNumbers.trim() ||
      creds.regulatorLookupUrls.some((item) => item.label.trim() && item.url.trim())
  );
}

export function getCtaLabel(isFr: boolean): string {
  return isFr ? siteConfig.ctaLabelFr : siteConfig.ctaLabelEn;
}

export function getSecondaryCtaLabel(isFr: boolean): string {
  return isFr ? siteConfig.secondaryCtaLabelFr : siteConfig.secondaryCtaLabelEn;
}
