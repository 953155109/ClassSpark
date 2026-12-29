/**
 * Shared pure-TypeScript constants & helpers used by both browser code (`src/`)
 * and Vercel Serverless Functions (`api/`). Zero DOM, React, Zustand, or i18n deps.
 */

export type HardPiiKind = "email" | "ssn" | "phone" | "dob" | "digits";

export type SharedEngineType =
  | "jeopardy_battle"
  | "touch_sort"
  | "escape_lock"
  | "four_corners"
  | "vocab_match"
  | "step_explorer";

export const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
export const PHONE_PATTERN =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/;
export const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/;
export const DOB_PATTERN =
  /\b(0?[1-9]|1[0-2])[/.-](0?[1-9]|[12]\d|3[01])[/.-](19|20)\d{2}\b/;
export const LONG_DIGIT_PATTERN = /\d{6,}/;

export const EMAIL_GLOBAL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
export const PHONE_GLOBAL =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/g;
export const SSN_GLOBAL = /\b\d{3}-\d{2}-\d{4}\b/g;
export const DOB_GLOBAL =
  /\b(0?[1-9]|1[0-2])[/.-](0?[1-9]|[12]\d|3[01])[/.-](19|20)\d{2}\b/g;
export const LONG_DIGIT_GLOBAL = /\d{6,}/g;

export const SHARED_PII_PATTERNS = {
  EMAIL_PATTERN,
  PHONE_PATTERN,
  SSN_PATTERN,
  DOB_PATTERN,
  LONG_DIGIT_PATTERN,
  EMAIL_GLOBAL,
  PHONE_GLOBAL,
  SSN_GLOBAL,
  DOB_GLOBAL,
  LONG_DIGIT_GLOBAL,
} as const;

export function detectHardPiiKinds(text: string): HardPiiKind[] {
  const issues: HardPiiKind[] = [];
  if (EMAIL_PATTERN.test(text)) issues.push("email");
  if (SSN_PATTERN.test(text)) issues.push("ssn");
  if (PHONE_PATTERN.test(text)) issues.push("phone");
  if (DOB_PATTERN.test(text)) issues.push("dob");
  if (LONG_DIGIT_PATTERN.test(text)) issues.push("digits");
  return issues;
}

export function buildEngineSystemPrompt(
  engineType: SharedEngineType,
  lang: "en" | "zh",
): string {
  const langRule =
    lang === "zh"
      ? "Language: Write title, labels, clues, answers, options, and hints in clear Simplified Chinese suitable for the target grade (keep CCSS/NGSS codes as-is)."
      : "Language: Write everything in idiomatic US English.";
  const safety =
    "Never include student names or personal data. Return ONLY a valid JSON object (no markdown fences, no commentary).";

  switch (engineType) {
    case "jeopardy_battle":
      return [
        "You are a US Grade 3-8 curriculum designer creating a 4x4 Jeopardy Battle whiteboard game.",
        'JSON shape: { "title": "...", "standardCode": "...", "subject": "...", "objectives": ["..."], "categories": [ /* EXACTLY 4 categories */ { "name": "max 32 chars", "tiles": [ /* EXACTLY 4 tiles, points 100,200,300,400 */ { "points": 100, "question": "...", "answer": "...", "hint": "...", "isDailyDouble": false } ] } ] }',
        langRule,
        safety,
      ].join("\n");
    case "touch_sort":
      return [
        "You are a US Grade 3-8 curriculum designer creating an interactive Touch Sort or Timeline deck.",
        'JSON shape: { "title": "...", "standardCode": "...", "subject": "...", "objectives": ["..."], "sortMode": "buckets" | "timeline", "prompt": "...", "buckets": [ /* 2-4 buckets */ { "id": "b1", "label": "...", "accent": "indigo"|"emerald"|"amber"|"rose" } ], "items": [ /* 6-8 items */ { "text": "...", "correctBucketId": "b1", "orderIndex": 0, "yearLabel": "optional", "explanation": "optional" } ] }',
        langRule,
        safety,
      ].join("\n");
    case "escape_lock":
      return [
        "You are a US Grade 3-8 curriculum designer creating a 4-stage Escape Lock classroom game.",
        'JSON shape: { "title": "...", "standardCode": "...", "subject": "...", "objectives": ["..."], "storyIntro": "...", "victoryMessage": "...", "stages": [ /* EXACTLY 4 stages */ { "digit": "0-9", "clueTitle": "...", "question": "...", "options": ["A","B","C","D"], "correctIndex": 0, "hint": "...", "explanation": "..." } ] }',
        langRule,
        safety,
      ].join("\n");
    case "four_corners":
      return [
        "You are a US Grade 3-8 curriculum designer creating a Four Corners Debate discussion deck.",
        'JSON shape: { "title": "...", "standardCode": "...", "subject": "...", "objectives": ["..."], "rounds": [ /* 2-3 rounds */ { "prompt": "...", "context": "...", "corners": [ /* EXACTLY 4 corners */ { "label": "Corner A", "stance": "...", "accent": "emerald"|"indigo"|"amber"|"rose" } ], "sentenceStems": ["I chose this corner because...", "..."] } ] }',
        langRule,
        safety,
      ].join("\n");
    case "vocab_match":
      return [
        "You are a US Grade 3-8 curriculum designer creating a Vocab & Memory Match card deck.",
        'JSON shape: { "title": "...", "standardCode": "...", "subject": "...", "subtitle": "...", "objectives": ["..."], "pairs": [ /* 6-8 pairs */ { "term": "...", "match": "...", "categoryTag": "optional" } ] }',
        langRule,
        safety,
      ].join("\n");
    case "step_explorer":
      return [
        "You are a US Grade 3-8 curriculum designer creating a Step Explorer interactive lesson walkthrough with a flowchart and quick check.",
        'JSON shape: { "title": "...", "standardCode": "...", "subject": "...", "objectives": ["..."], "overview": "...", "steps": [ /* 4 steps */ { "heading": "...", "detail": "...", "formulaOrExample": "...", "keyTakeaway": "..." } ], "quickCheck": { "question": "...", "options": ["A","B","C","D"], "correctIndex": 0, "explanation": "..." } }',
        langRule,
        safety,
      ].join("\n");
  }
}
