import { describe, expect, it } from "vitest";
import {
  TEMPLATE_SUBJECTS,
  getAll93Templates,
  getTemplateById,
} from "../data/templateCatalog93";
import {
  ENGINE_TYPES,
  InteractiveDeckSchema,
  type EngineType,
} from "../schemas/deckSchema";

describe("templateCatalog93", () => {
  const templates = getAll93Templates();

  it("contains exactly 93 unique-ID templates", () => {
    expect(templates).toHaveLength(93);
    const ids = new Set(templates.map((t) => t.id));
    expect(ids.size).toBe(93);
  });

  it("validates every single template against InteractiveDeckSchema", () => {
    for (const deck of templates) {
      const parsed = InteractiveDeckSchema.safeParse(deck);
      expect(parsed.success, `Template ${deck.id} failed schema validation`).toBe(true);
    }
  });

  it("covers all 6 engine types", () => {
    const presentEngines = new Set<EngineType>(templates.map((t) => t.engineType));
    for (const engine of ENGINE_TYPES) {
      expect(presentEngines.has(engine), `Missing engine type ${engine}`).toBe(true);
    }
  });

  it("covers all 6 North American curriculum subjects", () => {
    const presentSubjects = new Set(templates.map((t) => t.subject ?? ""));
    for (const subject of TEMPLATE_SUBJECTS) {
      expect(presentSubjects.has(subject.key), `Missing subject ${subject.key}`).toBe(true);
    }
  });

  it("finds flagship templates by id", () => {
    expect(getTemplateById("demo-ecosystems")?.engineType).toBe("jeopardy_battle");
    expect(getTemplateById("demo-escape-fractions")?.engineType).toBe("escape_lock");
    expect(getTemplateById("demo-sort-matter")?.engineType).toBe("touch_sort");
    expect(getTemplateById("demo-vocab-esl")?.engineType).toBe("vocab_match");
    expect(getTemplateById("na-sci-cer-lab")?.engineType).toBe("step_explorer");
    expect(getTemplateById("na-sel-mood-meter")?.engineType).toBe("four_corners");
    expect(getTemplateById("nonexistent-deck-id")).toBeUndefined();
  });
});
