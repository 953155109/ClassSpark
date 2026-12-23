import { pick } from "../i18n/useT";

export type PiiViolationKind =
  | "email"
  | "phone"
  | "ssn"
  | "digits"
  | "dob"
  | "full_name"
  | "length";

export interface PiiViolation {
  line: string;
  reason: string;
  kind: PiiViolationKind;
}

export type RosterValidationResult =
  | { ok: true; names: string[] }
  | { ok: false; violations: PiiViolation[] };

export const ANONYMOUS_ADJECTIVES: readonly string[] = [
  "Blue",
  "Sunny",
  "Swift",
  "Brave",
  "Cosmic",
  "Coral",
  "Emerald",
  "Golden",
  "Happy",
  "Lucky",
  "Maple",
  "Mint",
  "Nova",
  "Silver",
  "Starry",
  "Amber",
];

export const ANONYMOUS_ANIMALS: readonly string[] = [
  "Panda",
  "Otter",
  "Fox",
  "Owl",
  "Dolphin",
  "Koala",
  "Falcon",
  "Turtle",
  "Lynx",
  "Badger",
  "Robin",
  "Penguin",
  "Beaver",
  "Gecko",
  "Bison",
  "Heron",
];

const ADJECTIVE_SET = new Set(ANONYMOUS_ADJECTIVES.map((item) => item.toLowerCase()));
const ANIMAL_SET = new Set(ANONYMOUS_ANIMALS.map((item) => item.toLowerCase()));

const GENERIC_LABEL_PATTERN = /^(?:seat|player|desk|group|team|student|spark)\s+[A-Za-z0-9]{1,3}$/i;

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_PATTERN = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/;
const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/;
const DOB_PATTERN = /\b(0?[1-9]|1[0-2])[/.-](0?[1-9]|[12]\d|3[01])[/.-](19|20)\d{2}\b/;
const LONG_DIGIT_PATTERN = /\d{6,}/;
const PROBABLE_FULL_NAME_PATTERN =
  /^[A-Za-zÀ-ÿ'-]{2,}\s+(?:[A-Za-zÀ-ÿ]\.?\s+)?[A-Za-zÀ-ÿ'-]{2,}$/;

const EMAIL_GLOBAL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_GLOBAL = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/g;
const SSN_GLOBAL = /\b\d{3}-\d{2}-\d{4}\b/g;
const DOB_GLOBAL = /\b(0?[1-9]|1[0-2])[/.-](0?[1-9]|[12]\d|3[01])[/.-](19|20)\d{2}\b/g;
const LONG_DIGIT_GLOBAL = /\d{6,}/g;

export function isApprovedAnonymousNickname(entry: string): boolean {
  const trimmed = entry.trim();
  if (GENERIC_LABEL_PATTERN.test(trimmed)) {
    return true;
  }
  const parts = trimmed.split(/\s+/);
  if (parts.length !== 2) {
    return false;
  }
  const first = parts[0]?.toLowerCase() ?? "";
  const second = parts[1]?.toLowerCase() ?? "";
  return ADJECTIVE_SET.has(first) && ANIMAL_SET.has(second);
}

export function generateAnonymousNicknames(
  count: number,
  exclude: readonly string[] = [],
): string[] {
  const safeCount = Math.max(0, Math.min(count, 40));
  const used = new Set(exclude.map((item) => item.trim().toLowerCase()));
  const pool: string[] = [];

  for (const adj of ANONYMOUS_ADJECTIVES) {
    for (const animal of ANONYMOUS_ANIMALS) {
      const candidate = `${adj} ${animal}`;
      if (!used.has(candidate.toLowerCase())) {
        pool.push(candidate);
      }
    }
  }

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = pool[i];
    const swap = pool[j];
    if (current !== undefined && swap !== undefined) {
      pool[i] = swap;
      pool[j] = current;
    }
  }

  return pool.slice(0, safeCount);
}

export function detectPiiViolation(entry: string): PiiViolation | null {
  if (EMAIL_PATTERN.test(entry)) {
    return {
      line: entry,
      kind: "email",
      reason: pick(
        "Looks like an email address. Remove emails to protect student privacy.",
        "看起来像邮箱地址。为保护学生隐私，请删除邮箱。",
      ),
    };
  }
  if (SSN_PATTERN.test(entry)) {
    return {
      line: entry,
      kind: "ssn",
      reason: pick(
        "Looks like a Social Security Number pattern. Never enter sensitive IDs.",
        "看起来像社会安全号（SSN）格式。切勿输入敏感编号。",
      ),
    };
  }
  if (PHONE_PATTERN.test(entry)) {
    return {
      line: entry,
      kind: "phone",
      reason: pick(
        "Looks like a phone number. Please use display initials only.",
        "看起来像电话号码。请只使用姓名缩写。",
      ),
    };
  }
  if (DOB_PATTERN.test(entry)) {
    return {
      line: entry,
      kind: "dob",
      reason: pick(
        "Looks like a date of birth. Remove birthdates to keep this roster Zero-PII.",
        "看起来像出生日期。请删除生日以保持零学生隐私。",
      ),
    };
  }
  if (LONG_DIGIT_PATTERN.test(entry)) {
    return {
      line: entry,
      kind: "digits",
      reason: pick(
        "Contains 6 or more consecutive digits (looks like a student ID or SSN).",
        "包含连续 6 位以上数字（疑似学号或 SSN）。",
      ),
    };
  }
  if (entry.length > 32) {
    return {
      line: entry,
      kind: "length",
      reason: pick(
        "Entry is longer than 32 characters. Try First Name + Last Initial (e.g., Alex M.).",
        "内容超过 32 个字符。请使用“名字 + 姓氏首字母”（例如 Alex M.）。",
      ),
    };
  }
  if (!isApprovedAnonymousNickname(entry) && PROBABLE_FULL_NAME_PATTERN.test(entry)) {
    return {
      line: entry,
      kind: "full_name",
      reason: pick(
        "Looks like a student full name. Please use First Name + Last Initial (e.g., Alex M.) or an anonymous nickname (e.g., Blue Panda).",
        "看起来像学生全名。请改用“名 + 姓首字母”（例如 Alex M.）或匿名昵称（例如 Blue Panda）。",
      ),
    };
  }
  return null;
}

export function detectPiiReason(entry: string): string | null {
  return detectPiiViolation(entry)?.reason ?? null;
}

export function validateRosterLines(rawText: string): RosterValidationResult {
  const entries = rawText
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const violations: PiiViolation[] = [];
  const validNames: string[] = [];

  for (const entry of entries) {
    const violation = detectPiiViolation(entry);
    if (violation !== null) {
      violations.push(violation);
    } else {
      validNames.push(entry);
    }
  }

  if (violations.length > 0) {
    return { ok: false, violations };
  }

  return { ok: true, names: validNames };
}

export function anonymizeRosterDraft(rawText: string): string {
  const entries = rawText
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const cleaned: string[] = [];

  for (const entry of entries) {
    if (
      EMAIL_PATTERN.test(entry) ||
      SSN_PATTERN.test(entry) ||
      PHONE_PATTERN.test(entry) ||
      DOB_PATTERN.test(entry) ||
      LONG_DIGIT_PATTERN.test(entry)
    ) {
      continue;
    }

    if (isApprovedAnonymousNickname(entry)) {
      cleaned.push(entry);
      continue;
    }

    if (PROBABLE_FULL_NAME_PATTERN.test(entry)) {
      const parts = entry.split(/\s+/).filter((part) => part.length > 0);
      const firstName = parts[0] ?? "";
      const lastName = parts[parts.length - 1] ?? "";
      const lastInitial = lastName.charAt(0).toUpperCase();
      if (firstName.length > 0 && lastInitial.length > 0) {
        cleaned.push(`${firstName} ${lastInitial}.`);
      }
      continue;
    }

    cleaned.push(entry.slice(0, 32).trim());
  }

  return cleaned.join("\n");
}

/**
 * Checks teacher-pasted lesson text for hard PII identifiers before AI generation.
 * Intentionally does NOT flag ordinary historical names like "George Washington".
 */
export function detectPromptPii(text: string): string[] {
  const issues: string[] = [];
  if (EMAIL_PATTERN.test(text)) {
    issues.push(
      pick(
        "Detected an email address in the lesson text.",
        "在课文内容中检测到邮箱地址。",
      ),
    );
  }
  if (SSN_PATTERN.test(text)) {
    issues.push(
      pick(
        "Detected an SSN-like pattern in the lesson text.",
        "在课文内容中检测到疑似社会安全号（SSN）格式。",
      ),
    );
  }
  if (PHONE_PATTERN.test(text)) {
    issues.push(
      pick(
        "Detected a phone number in the lesson text.",
        "在课文内容中检测到电话号码。",
      ),
    );
  }
  if (DOB_PATTERN.test(text)) {
    issues.push(
      pick(
        "Detected a date of birth pattern in the lesson text.",
        "在课文内容中检测到疑似出生日期格式。",
      ),
    );
  }
  if (LONG_DIGIT_PATTERN.test(text)) {
    issues.push(
      pick(
        "Detected 6+ consecutive digits (possible student ID) in the lesson text.",
        "在课文内容中检测到连续 6 位以上数字（疑似学号）。",
      ),
    );
  }
  return issues;
}

export function scrubPromptPii(text: string): string {
  return text
    .replace(EMAIL_GLOBAL, "[REDACTED]")
    .replace(SSN_GLOBAL, "[REDACTED]")
    .replace(PHONE_GLOBAL, "[REDACTED]")
    .replace(DOB_GLOBAL, "[REDACTED]")
    .replace(LONG_DIGIT_GLOBAL, "[REDACTED]");
}
