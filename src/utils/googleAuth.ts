import { z } from "zod";

const GoogleTokenResponseSchema = z.object({
  access_token: z.string().min(1).optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
});

const GoogleUserInfoSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(80).optional(),
  given_name: z.string().min(1).max(40).optional(),
});

interface GisTokenClient {
  requestAccessToken: (opts?: { prompt?: string }) => void;
}

interface GisOAuth2 {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    callback: (resp: unknown) => void;
    error_callback?: (err: unknown) => void;
  }) => GisTokenClient;
}

function getGoogleOAuth2(): GisOAuth2 | null {
  if (typeof window === "undefined") {
    return null;
  }
  const googleVal: unknown = Reflect.get(window, "google");
  if (typeof googleVal !== "object" || googleVal === null) {
    return null;
  }
  const accountsVal: unknown = Reflect.get(googleVal, "accounts");
  if (typeof accountsVal !== "object" || accountsVal === null) {
    return null;
  }
  const oauth2Val: unknown = Reflect.get(accountsVal, "oauth2");
  if (typeof oauth2Val !== "object" || oauth2Val === null) {
    return null;
  }
  const initFn: unknown = Reflect.get(oauth2Val, "initTokenClient");
  if (typeof initFn !== "function") {
    return null;
  }
  return {
    initTokenClient: (config) => {
      const client: unknown = Reflect.apply(initFn, oauth2Val, [config]);
      return {
        requestAccessToken: (opts) => {
          if (typeof client === "object" && client !== null) {
            const reqFn: unknown = Reflect.get(client, "requestAccessToken");
            if (typeof reqFn === "function") {
              Reflect.apply(reqFn, client, opts ? [opts] : []);
            }
          }
        },
      };
    },
  };
}

let scriptPromise: Promise<boolean> | null = null;

function loadGoogleIdentityScript(): Promise<boolean> {
  if (getGoogleOAuth2() !== null) {
    return Promise.resolve(true);
  }
  if (scriptPromise !== null) {
    return scriptPromise;
  }
  scriptPromise = new Promise((resolve) => {
    if (typeof document === "undefined") {
      resolve(false);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing !== null) {
      existing.addEventListener("load", () => resolve(getGoogleOAuth2() !== null), {
        once: true,
      });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(getGoogleOAuth2() !== null);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export function getGoogleClientId(): string {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? "";
}

export function isLiveGoogleOAuthConfigured(): boolean {
  return getGoogleClientId().length > 0;
}

export type GoogleOAuthResult =
  | { ok: true; profile: { name: string; email: string } }
  | { ok: false; error: string };

/**
 * Teacher-only Google Identity Services OAuth requesting strictly minimal scopes:
 * `openid email profile` (never Classroom roster scopes).
 */
export async function signInWithLiveGoogleOAuth(): Promise<GoogleOAuthResult> {
  const clientId = getGoogleClientId();
  if (clientId.length === 0) {
    return {
      ok: false,
      error: "Live Google OAuth is not configured yet (missing VITE_GOOGLE_CLIENT_ID).",
    };
  }

  const loaded = await loadGoogleIdentityScript();
  const oauth2 = getGoogleOAuth2();
  if (!loaded || oauth2 === null) {
    return {
      ok: false,
      error: "Could not load Google Identity Services. Check network or blocker settings.",
    };
  }

  return new Promise<GoogleOAuthResult>((resolve) => {
    let settled = false;
    const finish = (result: GoogleOAuthResult) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };

    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope: "openid email profile",
      error_callback: () => {
        finish({
          ok: false,
          error: "Google sign-in popup was cancelled or blocked.",
        });
      },
      callback: (rawResp: unknown) => {
        const parsedToken = GoogleTokenResponseSchema.safeParse(rawResp);
        if (!parsedToken.success || !parsedToken.data.access_token) {
          finish({
            ok: false,
            error:
              parsedToken.success && parsedToken.data.error_description
                ? parsedToken.data.error_description
                : "Google sign-in did not return an access token.",
          });
          return;
        }
        const token = parsedToken.data.access_token;
        void fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then(async (res) => {
            if (!res.ok) {
              finish({
                ok: false,
                error: `Google profile lookup failed (HTTP ${res.status}).`,
              });
              return;
            }
            const rawProfile: unknown = await res.json();
            const parsedProfile = GoogleUserInfoSchema.safeParse(rawProfile);
            if (!parsedProfile.success) {
              finish({
                ok: false,
                error: "Google profile response failed schema validation.",
              });
              return;
            }
            const email = parsedProfile.data.email.trim().toLowerCase();
            const fallbackName = email.split("@")[0] ?? "Teacher";
            finish({
              ok: true,
              profile: {
                name:
                  parsedProfile.data.name ??
                  parsedProfile.data.given_name ??
                  fallbackName,
                email,
              },
            });
          })
          .catch(() => {
            finish({
              ok: false,
              error: "Network error while verifying Google teacher profile.",
            });
          });
      },
    });

    client.requestAccessToken({ prompt: "select_account" });
  });
}
