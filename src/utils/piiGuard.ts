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
    return "Looks like an email address. Remove emails to protect student privacy.";
  }
  if (SSN_PATTERN.test(entry)) {
    return "Looks like a Social Security Number pattern. Never enter sensitive IDs.";
  }
  if (PHONE_PATTERN.test(entry)) {
    return "Looks like a phone number. Please use display initials only.";
  }
  if (LONG_DIGIT_PATTERN.test(entry)) {
    return "Contains 6 or more consecutive digits (looks like a student ID or SSN).";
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
        reason: "Entry is longer than 32 characters. Try First Name + Last Initial (e.g., Leo M.).",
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
