import { describe, expect, it } from "vitest";
import {
  anonymizeRosterDraft,
  detectPiiViolation,
  detectPromptPii,
  generateAnonymousNicknames,
  isApprovedAnonymousNickname,
  scrubPromptPii,
  validateRosterLines,
} from "../utils/piiGuard";

describe("piiGuard", () => {
  describe("isApprovedAnonymousNickname", () => {
    it("accepts adjective + animal nicknames and generic labels", () => {
      expect(isApprovedAnonymousNickname("Blue Panda")).toBe(true);
      expect(isApprovedAnonymousNickname("Swift Otter")).toBe(true);
      expect(isApprovedAnonymousNickname("Seat 12")).toBe(true);
      expect(isApprovedAnonymousNickname("Group A")).toBe(true);
      expect(isApprovedAnonymousNickname("Player 3")).toBe(true);
    });

    it("rejects ordinary full names", () => {
      expect(isApprovedAnonymousNickname("John Smith")).toBe(false);
      expect(isApprovedAnonymousNickname("Maria Garcia")).toBe(false);
    });
  });

  describe("detectPiiViolation", () => {
    it("allows First Name + Last Initial and approved nicknames", () => {
      expect(detectPiiViolation("Alex M.")).toBeNull();
      expect(detectPiiViolation("Maya R.")).toBeNull();
      expect(detectPiiViolation("Blue Panda")).toBeNull();
      expect(detectPiiViolation("Seat 4")).toBeNull();
    });

    it("blocks email addresses", () => {
      expect(detectPiiViolation("alex@school.edu")?.kind).toBe("email");
    });

    it("blocks SSN patterns", () => {
      expect(detectPiiViolation("123-45-6789")?.kind).toBe("ssn");
    });

    it("blocks phone numbers", () => {
      expect(detectPiiViolation("(555) 234-5678")?.kind).toBe("phone");
      expect(detectPiiViolation("555-234-5678")?.kind).toBe("phone");
    });

    it("blocks dates of birth", () => {
      expect(detectPiiViolation("04/12/2014")?.kind).toBe("dob");
    });

    it("blocks 6+ consecutive digits", () => {
      expect(detectPiiViolation("ID 987654")?.kind).toBe("digits");
    });

    it("blocks entries longer than 32 characters", () => {
      expect(detectPiiViolation("A".repeat(33))?.kind).toBe("length");
    });

    it("blocks probable student full names", () => {
      expect(detectPiiViolation("Emily Johnson")?.kind).toBe("full_name");
      expect(detectPiiViolation("Carlos M. Rivera")?.kind).toBe("full_name");
    });
  });

  describe("validateRosterLines", () => {
    it("splits newlines, commas, and semicolons and returns valid names", () => {
      const result = validateRosterLines("Leo M.\nMaya R., Blue Panda; Noah K.");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.names).toEqual(["Leo M.", "Maya R.", "Blue Panda", "Noah K."]);
      }
    });

    it("reports all violations when invalid entries are present", () => {
      const result = validateRosterLines("Leo M.\nstudent@district.org\nEmily Johnson");
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.violations.map((v) => v.kind)).toEqual(["email", "full_name"]);
      }
    });
  });

  describe("anonymizeRosterDraft", () => {
    it("converts full names to initials, preserves safe nicknames, and drops hard PII", () => {
      const input = [
        "Emily Johnson",
        "Blue Panda",
        "alex@school.edu",
        "123-45-6789",
        "555-234-5678",
        "04/12/2014",
        "9876543",
        "Carlos Rivera",
      ].join("\n");
      expect(anonymizeRosterDraft(input)).toBe("Emily J.\nBlue Panda\nCarlos R.");
    });
  });

  describe("generateAnonymousNicknames", () => {
    it("generates unique approved nicknames excluding existing entries", () => {
      const exclude = ["Blue Panda", "Sunny Otter"];
      const generated = generateAnonymousNicknames(10, exclude);
      expect(generated).toHaveLength(10);
      expect(new Set(generated).size).toBe(10);
      for (const name of generated) {
        expect(isApprovedAnonymousNickname(name)).toBe(true);
        expect(exclude).not.toContain(name);
      }
    });

    it("clamps requested count to [0, 40]", () => {
      expect(generateAnonymousNicknames(-3)).toEqual([]);
      expect(generateAnonymousNicknames(100)).toHaveLength(40);
    });
  });

  describe("detectPromptPii & scrubPromptPii", () => {
    it("allows historical figures in lesson passages", () => {
      const passage = "George Washington led the Continental Army in 1776 during the American Revolution.";
      expect(detectPromptPii(passage)).toEqual([]);
      expect(scrubPromptPii(passage)).toBe(passage);
    });

    it("detects and redacts hard PII from lesson passages", () => {
      const dirty =
        "Email teacher@school.edu or call (555) 123-4567. Student SSN 123-45-6789, DOB 05/14/2015, ID 4455667.";
      const issues = detectPromptPii(dirty);
      expect(issues.length).toBe(5);

      const scrubbed = scrubPromptPii(dirty);
      expect(scrubbed).not.toContain("teacher@school.edu");
      expect(scrubbed).not.toContain("(555) 123-4567");
      expect(scrubbed).not.toContain("123-45-6789");
      expect(scrubbed).not.toContain("05/14/2015");
      expect(scrubbed).not.toContain("4455667");
      expect(detectPromptPii(scrubbed)).toEqual([]);
    });
  });
});
