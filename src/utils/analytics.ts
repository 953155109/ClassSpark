import type { GeneratorMode } from "../schemas/appSchema";
import type { DisplayMode } from "../schemas/authSchema";
import type { EngineType, GradeLevel } from "../schemas/deckSchema";
import type { PraiseLang } from "./praiseCardExport";

export type SafeSubject =
  | "Science"
  | "Math"
  | "ELA"
  | "Social Studies"
  | "ESL"
  | "SEL & Routines"
  | "General";

export type LandingCtaTarget =
  | "launch_loop"
  | "instant_demo"
  | "live_board"
  | "classroom_hub";

export type PricingPlan = "free" | "pro" | "school_pack";
export type PrincipalLetterSource = "school_pack" | "pricing_banner";

const ALLOWED_SUBJECTS: Readonly<Record<string, SafeSubject>> = {
  Science: "Science",
  Math: "Math",
  ELA: "ELA",
  "Social Studies": "Social Studies",
  ESL: "ESL",
  "SEL & Routines": "SEL & Routines",
};

export function normalizeSubject(raw?: string): SafeSubject {
  if (raw === undefined) {
    return "General";
  }
  return ALLOWED_SUBJECTS[raw] ?? "General";
}

interface LazyPostHogClient {
  init: (
    token: string,
    config: {
      api_host: string;
      person_profiles: "identified_only";
      mask_all_text: boolean;
      mask_all_element_attributes: boolean;
      autocapture: boolean;
      disable_session_recording: boolean;
      capture_pageview: "history_change";
    },
  ) => void;
  capture: (eventName: string, properties: Readonly<Record<string, string>>) => void;
}

const MAX_PENDING_EVENTS = 30;
let initStarted = false;
let posthogClient: LazyPostHogClient | null = null;
const pendingEvents: Array<{
  name: string;
  properties: Readonly<Record<string, string>>;
}> = [];

/**
 * Lazily imports and initializes PostHog ONLY when VITE_POSTHOG_KEY is explicitly configured.
 * Keeps `posthog-js` completely out of the initial entry bundle (`index-*.js`).
 * Strictly Zero-PII: no autocapture, no session recording, all text & attributes masked,
 * and person_profiles restricted to identified_only.
 */
export function initAnalytics(): void {
  if (initStarted || typeof window === "undefined") {
    return;
  }
  const key = import.meta.env.VITE_POSTHOG_KEY?.trim() ?? "";
  if (key.length === 0) {
    return;
  }
  const host =
    import.meta.env.VITE_POSTHOG_HOST?.trim() || "https://us.i.posthog.com";

  initStarted = true;
  void import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(key, {
        api_host: host,
        person_profiles: "identified_only",
        mask_all_text: true,
        mask_all_element_attributes: true,
        autocapture: false,
        disable_session_recording: true,
        capture_pageview: "history_change",
      });
      posthogClient = posthog;
      while (pendingEvents.length > 0) {
        const next = pendingEvents.shift();
        if (next !== undefined) {
          try {
            posthog.capture(next.name, next.properties);
          } catch {
            // Never interrupt classroom flows for analytics errors.
          }
        }
      }
    })
    .catch(() => {
      initStarted = false;
      posthogClient = null;
      pendingEvents.length = 0;
    });
}

function captureSafe(
  eventName: string,
  properties: Readonly<Record<string, string>>,
): void {
  if (posthogClient !== null) {
    try {
      posthogClient.capture(eventName, properties);
    } catch {
      // Never interrupt classroom flows for analytics errors.
    }
    return;
  }
  if (initStarted && pendingEvents.length < MAX_PENDING_EVENTS) {
    pendingEvents.push({ name: eventName, properties });
  }
}

export function trackLandingCtaClicked(cta: LandingCtaTarget): void {
  captureSafe("landing_cta_clicked", { cta });
}

export function trackDeckGenerated(props: {
  engineType: EngineType;
  gradeLevel: GradeLevel;
  mode: GeneratorMode;
}): void {
  captureSafe("deck_generated", {
    engineType: props.engineType,
    gradeLevel: props.gradeLevel,
    mode: props.mode,
  });
}

export function trackTemplateTried(props: {
  engineType: EngineType;
  subject?: string;
}): void {
  captureSafe("template_tried", {
    engineType: props.engineType,
    subject: normalizeSubject(props.subject),
  });
}

export function trackTemplateRemixed(props: {
  engineType: EngineType;
  subject?: string;
}): void {
  captureSafe("template_remixed", {
    engineType: props.engineType,
    subject: normalizeSubject(props.subject),
  });
}

export function trackWhiteboardLaunched(props: {
  engineType: EngineType;
  displayMode: DisplayMode;
}): void {
  captureSafe("whiteboard_launched", {
    engineType: props.engineType,
    displayMode: props.displayMode,
  });
}

export function trackPraiseCardExported(props: {
  lang: PraiseLang;
  format: "png" | "copy";
}): void {
  captureSafe("praise_card_exported", {
    lang: props.lang,
    format: props.format,
  });
}

export function trackPricingCtaClicked(props: { plan: PricingPlan }): void {
  captureSafe("pricing_cta_clicked", { plan: props.plan });
}

export function trackPrincipalLetterOpened(props: {
  plan: PrincipalLetterSource;
}): void {
  captureSafe("principal_letter_opened", { plan: props.plan });
}
