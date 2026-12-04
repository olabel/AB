import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDocFromServer,
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

export const SIGNING_ADMIN_EMAIL = "olabel@gmail.com";

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

let connectionChecked = false;

export async function validateFirestoreConnection(): Promise<boolean> {
  if (connectionChecked) return true;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
    connectionChecked = true;
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
    return false;
  }
}

export function isRunningInEmbeddedIframe(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getStandaloneSigningUrl(fallbackPath = "/sign?admin=inbox"): string {
  if (typeof window === "undefined") return fallbackPath;
  try {
    const url = new URL(window.location.href);
    return url.toString();
  } catch {
    return fallbackPath;
  }
}

// Kick off lightweight connection validation and resolve any top-level redirect sign-in
if (typeof window !== "undefined") {
  void validateFirestoreConnection();
  void getRedirectResult(auth).catch((err) => {
    console.warn("Redirect sign-in check:", err?.code || err?.message || err);
  });
}

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isAuthorizedSigningAdmin(user: User | null): boolean {
  if (!user) return false;
  return (
    Boolean(user.emailVerified) &&
    user.email?.toLowerCase() === SIGNING_ADMIN_EMAIL.toLowerCase()
  );
}

export type SigningAuthErrorReason =
  | "iframe-blocked"
  | "popup-blocked"
  | "unauthorized-domain"
  | "cancelled"
  | "network"
  | "unknown";

export class SigningAuthError extends Error {
  readonly reason: SigningAuthErrorReason;
  readonly code: string;
  readonly hostname: string;

  constructor(reason: SigningAuthErrorReason, code: string, message: string, hostname = "") {
    super(message);
    this.name = "SigningAuthError";
    this.reason = reason;
    this.code = code;
    this.hostname = hostname;
  }
}

export function formatSigningAuthErrorMessage(err: unknown, isFr = false): {
  message: string;
  showNewTabOption: boolean;
} {
  const inIframe = isRunningInEmbeddedIframe();
  if (err instanceof SigningAuthError) {
    if (err.reason === "iframe-blocked") {
      return {
        message: isFr
          ? "La connexion Google par fenêtre contextuelle est bloquée dans cet aperçu intégré. Ouvrez le portail dans un nouvel onglet pour vous connecter."
          : "Google sign-in popup was blocked inside this embedded preview frame. Open the signing portal in a new browser tab to sign in cleanly.",
        showNewTabOption: true,
      };
    }
    if (err.reason === "popup-blocked") {
      return {
        message: isFr
          ? "Votre navigateur a bloqué la fenêtre de connexion Google. Autorisez les fenêtres contextuelles pour ce site ou ouvrez dans un nouvel onglet."
          : "Your browser blocked the Google sign-in popup. Allow popups for this site or open in a new tab to continue.",
        showNewTabOption: true,
      };
    }
    if (err.reason === "unauthorized-domain") {
      const host = err.hostname || (typeof window !== "undefined" ? window.location.hostname : "");
      return {
        message: isFr
          ? `Le domaine « ${host} » n'est pas encore autorisé dans Firebase Authentication (Domaines autorisés). Ajoutez-le dans la console Firebase ou connectez-vous depuis l'URL de prévisualisation.`
          : `This domain (${host}) is not yet listed under Firebase Authentication -> Settings -> Authorized domains. Add it in Firebase Console to enable Google sign-in here.`,
        showNewTabOption: false,
      };
    }
    if (err.reason === "cancelled") {
      return {
        message: isFr
          ? "La fenêtre de connexion Google a été fermée avant la fin. Réessayez ou ouvrez dans un nouvel onglet."
          : "The Google sign-in window was closed before completing. Please retry or open in a new tab.",
        showNewTabOption: inIframe,
      };
    }
    if (err.reason === "network") {
      return {
        message: isFr
          ? "Erreur réseau lors de la connexion à Google. Vérifiez votre connexion et réessayez."
          : "Network error reaching Google sign-in services. Check your connection and retry.",
        showNewTabOption: inIframe,
      };
    }
    return {
      message: isFr
        ? `La connexion Google a échoué (${err.code || "unknown"}).`
        : `Google sign-in failed (${err.code || "unknown"}).`,
      showNewTabOption: inIframe,
    };
  }

  return {
    message: isFr
      ? "La connexion Google a été annulée ou bloquée."
      : "Google sign-in was cancelled or blocked.",
    showNewTabOption: inIframe,
  };
}

export async function signInSigningAdminWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const inIframe = isRunningInEmbeddedIframe();

  try {
    const cred = await signInWithPopup(auth, provider, browserPopupRedirectResolver);
    return cred.user;
  } catch (err: any) {
    const code = String(err?.code || "");
    const host = typeof window !== "undefined" ? window.location.hostname : "";

    // In a top-level browser tab (e.g. mobile Safari blocking popups), redirect works cleanly
    if (code === "auth/popup-blocked" && !inIframe) {
      await signInWithRedirect(auth, provider, browserPopupRedirectResolver);
      // Redirect navigates away; throw informative error only if browser prevented navigation
      throw new SigningAuthError("popup-blocked", code, "Redirecting to Google sign-in...", host);
    }

    if (
      inIframe &&
      (code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment" ||
        code === "auth/internal-error" ||
        code === "auth/cancelled-popup-request")
    ) {
      throw new SigningAuthError("iframe-blocked", code, err?.message || code, host);
    }

    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      throw new SigningAuthError("popup-blocked", code, err?.message || code, host);
    }

    if (code === "auth/unauthorized-domain") {
      throw new SigningAuthError("unauthorized-domain", code, err?.message || code, host);
    }

    if (code === "auth/popup-closed-by-user" || code === "auth/user-cancelled") {
      throw new SigningAuthError(
        inIframe ? "iframe-blocked" : "cancelled",
        code,
        err?.message || code,
        host
      );
    }

    if (code === "auth/network-request-failed") {
      throw new SigningAuthError("network", code, err?.message || code, host);
    }

    throw new SigningAuthError("unknown", code || "auth/unknown", err?.message || String(err), host);
  }
}

export async function signOutSigningAdmin(): Promise<void> {
  await signOut(auth);
}

export function subscribeSigningAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}
