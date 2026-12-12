import { track as vercelTrack } from "@vercel/analytics";

type TrackProps = Record<string, string | number | boolean | null | undefined>;

function isTrackingOptedOut(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  if (nav.globalPrivacyControl === true) return true;
  if (nav.doNotTrack === "1" || nav.msDoNotTrack === "1") return true;
  return false;
}

function sanitizeProperties(properties?: TrackProps): Record<string, string | number | boolean | null> | undefined {
  if (!properties) return undefined;
  const clean: Record<string, string | number | boolean | null> = {};
  for (const [key, val] of Object.entries(properties)) {
    if (val === undefined) continue;
    // Strip any potential email/PII keys or values defensively
    const lowerKey = key.toLowerCase();
    if (lowerKey.includes("email") || lowerKey.includes("phone") || lowerKey.includes("name")) {
      continue;
    }
    if (typeof val === "string") {
      if (val.includes("@")) continue;
      clean[key] = val.slice(0, 120);
    } else {
      clean[key] = val;
    }
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

/**
 * Privacy-first conversion & interaction analytics via cookie-free Vercel Web Analytics.
 * Strips PII, skips tracking when Global Privacy Control / Do Not Track is enabled,
 * and forwards safe aggregate event metadata if window.gtag is optionally configured.
 */
export function safeTrack(eventName: string, properties?: TrackProps): void {
  if (typeof window === "undefined") return;
  if (isTrackingOptedOut()) return;

  const host = window.location.hostname?.toLowerCase() || "";
  if (host === "intake.ahmedbello.com") return;

  const cleanProps = sanitizeProperties(properties);

  try {
    vercelTrack(eventName, cleanProps);
  } catch {
    // Non-blocking in offline/ad-blocked contexts
  }

  try {
    const win = window as Window & { gtag?: (...args: unknown[]) => void };
    if (typeof win.gtag === "function") {
      win.gtag("event", eventName, cleanProps || {});
    }
  } catch {
    // Non-blocking
  }
}

export function trackCtaClick(location: string, label: string): void {
  safeTrack("cta_click", { location, label });
}

export function trackBookingClick(location: string = "direct"): void {
  safeTrack("booking_click", { location });
}

export function trackCalculatorCompleted(name: string): void {
  safeTrack("calculator_completed", { calculator: name });
}

export function trackCalculatorTabSwitch(tab: string): void {
  safeTrack("calculator_tab_switch", { tab });
}

export function trackContactClick(channel: "phone" | "email", location: string = "direct"): void {
  safeTrack("contact_channel_click", { channel, location });
}

export function trackLeadSubmit(topic: string): void {
  safeTrack("lead_submit", { topic: topic || "general" });
}

export function trackNewsletterSubmit(source: string = "footer"): void {
  safeTrack("newsletter_submit", { source });
}

export function trackSubscriptionConfirmed(): void {
  safeTrack("subscription_confirmed");
}
