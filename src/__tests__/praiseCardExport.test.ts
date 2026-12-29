import { describe, expect, it } from "vitest";
import {
  PRAISE_LANGUAGES,
  PRAISE_PRESETS,
  buildPraiseCopyText,
  getPraiseLangMeta,
  getPraisePreset,
  tokenizeMixedText,
  wrapTextLines,
  type TextMeasurer,
} from "../utils/praiseCardExport";

function createMockMeasurer(): TextMeasurer {
  return {
    measureText(text: string): { width: number } {
      let width = 0;
      for (const ch of Array.from(text)) {
        // CJK / full-width characters = 20px, ASCII / Latin = 10px
        width += ch.charCodeAt(0) > 127 ? 20 : 10;
      }
      return { width };
    },
  };
}

describe("praiseCardExport", () => {
  const measurer = createMockMeasurer();

  describe("tokenizeMixedText", () => {
    it("keeps English words intact while splitting CJK characters individually", () => {
      const tokens = tokenizeMixedText("今天的课堂上，Alex M. 认真倾听");
      expect(tokens).toContain("今");
      expect(tokens).toContain("天");
      expect(tokens).toContain("Alex");
      expect(tokens).toContain("M.");
      expect(tokens).toContain("认");
      expect(tokens).toContain("真");
    });
  });

  describe("wrapTextLines", () => {
    it("wraps mixed English and Chinese text without overflowing maxWidth", () => {
      const text = "今天的课堂上，Alex M. 认真倾听、鼓励同伴，带动整个小组一起顺利完成了任务。";
      const maxWidth = 180;
      const lines = wrapTextLines(measurer, text, maxWidth);
      expect(lines.length).toBeGreaterThan(2);
      for (const line of lines) {
        expect(measurer.measureText(line).width).toBeLessThanOrEqual(maxWidth);
      }
      expect(lines.join("")).toContain("Alex");
    });

    it("splits an extra-long unbroken English word cleanly", () => {
      const maxWidth = 80;
      const lines = wrapTextLines(measurer, "Supercalifragilistic", maxWidth);
      expect(lines.length).toBe(3);
      for (const line of lines) {
        expect(measurer.measureText(line).width).toBeLessThanOrEqual(maxWidth);
      }
    });

    it("preserves explicit paragraph breaks and drops blank lines", () => {
      const lines = wrapTextLines(measurer, "Line one\n\nLine two", 300);
      expect(lines).toEqual(["Line one", "Line two"]);
    });
  });

  describe("metadata lookups & copy builder", () => {
    it("returns valid metadata for all 4 languages without non-null assertions", () => {
      for (const lang of PRAISE_LANGUAGES) {
        expect(getPraiseLangMeta(lang.code).code).toBe(lang.code);
      }
    });

    it("returns valid presets for all 5 praise presets", () => {
      for (const preset of PRAISE_PRESETS) {
        expect(getPraisePreset(preset.id).id).toBe(preset.id);
      }
    });

    it("builds a localized Spanish copy message with student initial, note, and stars", () => {
      const text = buildPraiseCopyText({
        studentName: "Maya R.",
        className: "Period 1",
        teamColor: "indigo",
        stars: 3,
        presetId: "teamwork",
        lang: "es",
        customNote: "Great leader today!",
        teacherSignature: "Ms. Rivera",
      });
      expect(text).toContain("¡Excelente Compañero de Equipo!");
      expect(text).toContain("Maya R.");
      expect(text).toContain("Great leader today!");
      expect(text).toContain("3 estrellas positivas");
      expect(text).toContain("Ms. Rivera");
    });
  });
});
