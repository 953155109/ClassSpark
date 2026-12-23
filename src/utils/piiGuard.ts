import { pick } from "../i18n/useT";

export interface PiiViolation {
  line: string;
  reason: string;
}

export type RosterValidationResult =
  | { ok: true; names: string[] }
  | { ok: false; violations: PiiViolation[] };

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_PATTERN = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/;
const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/;
const LONG_DIGIT_PATTERN = /\d{6,}/;

export function detectPiiReason(entry: string): string | null {
  if (EMAIL_PATTERN.test(entry)) {
    return pick("Looks like an email address. Remove emails to protect student privacy.", "看起来像邮箱地址。为保护学生隐私，请删除邮箱。");
  }
  if (SSN_PATTERN.test(entry)) {
    return pick("Looks like a Social Security Number pattern. Never enter sensitive IDs.", "看起来像社会安全号（SSN）格式。切勿输入敏感编号。");
  }
  if (PHONE_PATTERN.test(entry)) {
    return pick("Looks like a phone number. Please use display initials only.", "看起来像电话号码。请只使用姓名缩写。");
  }
  if (LONG_DIGIT_PATTERN.test(entry)) {
    return pick("Contains 6 or more consecutive digits (looks like a student ID or SSN).", "包含连续 6 位以上数字（疑似学号或 SSN）。");
  }
  return null;
}

export function validateRosterLines(rawText: string): RosterValidationResult {
  const entries = rawText
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const violations: PiiViolation[] = [];
  const validNames: string[] = [];

  for (const entry of entries) {
    const reason = detectPiiReason(entry);
    if (reason !== null) {
      violations.push({ line: entry, reason });
    } else if (entry.length > 32) {
      violations.push({
        line: entry,
        reason: pick("Entry is longer than 32 characters. Try First Name + Last Initial (e.g., Leo M.).", "内容超过 32 个字符。请使用“名字 + 姓氏首字母”（例如 Leo M.）。"),
      });
    } else {
      validNames.push(entry);
    }
  }

  if (violations.length > 0) {
    return { ok: false, violations };
  }

  return { ok: true, names: validNames };
}
