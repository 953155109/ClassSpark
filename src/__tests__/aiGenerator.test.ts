import { describe, expect, it, vi } from "vitest";
import { InteractiveDeckSchema } from "../schemas/deckSchema";
import {
  generateByokDeck,
  hydrateAiPayload,
  stripCodeFences,
  type GeneratorInput,
} from "../utils/aiGenerator";

const BASE_INPUT: GeneratorInput = {
  gradeLevel: "Grade 5",
  topicOrPassage: "Ecosystems and food webs",
  standardCode: "NGSS 5-LS2-1",
};

describe("aiGenerator", () => {
  describe("stripCodeFences", () => {
    it("strips ```json fences and whitespace", () => {
      expect(stripCodeFences("```json\n{\"ok\":true}\n```")).toBe('{"ok":true}');
      expect(stripCodeFences("  ```JSON\n{\"a\":1}\n```  ")).toBe('{"a":1}');
    });

    it("leaves plain JSON untouched", () => {
      expect(stripCodeFences('  {"title":"Demo"}  ')).toBe('{"title":"Demo"}');
    });
  });

  describe("hydrateAiPayload across all 6 engines", () => {
    it("hydrates jeopardy_battle and passes InteractiveDeckSchema", () => {
      const payload = {
        title: "Ecosystem Battle",
        subject: "Science",
        categories: [1, 2, 3, 4].map((c) => ({
          name: `Category ${c}`,
          tiles: [400, 200, 300, 100].map((points) => ({
            points,
            question: `What is question ${c}-${points}?`,
            answer: `Answer ${c}-${points}`,
            hint: "Think about energy flow",
            isDailyDouble: points === 400 && c === 1,
          })),
        })),
      };
      const hydrated = hydrateAiPayload("jeopardy_battle", payload, BASE_INPUT);
      expect(hydrated.ok).toBe(true);
      if (hydrated.ok) {
        const parsed = InteractiveDeckSchema.safeParse(hydrated.candidate);
        expect(parsed.success).toBe(true);
        if (parsed.success && parsed.data.engineType === "jeopardy_battle") {
          expect(parsed.data.categories[0]?.tiles.map((t) => t.points)).toEqual([
            100, 200, 300, 400,
          ]);
        }
      }
    });

    it("hydrates touch_sort and passes InteractiveDeckSchema", () => {
      const payload = {
        title: "States of Matter Sort",
        sortMode: "buckets",
        prompt: "Sort each item into solid or liquid.",
        buckets: [
          { id: "solid", label: "Solid" },
          { id: "liquid", label: "Liquid" },
        ],
        items: [
          { text: "Ice cube", correctBucketId: "solid" },
          { text: "Wooden desk", correctBucketId: "solid" },
          { text: "Orange juice", correctBucketId: "liquid" },
          { text: "Rain drop", correctBucketId: "liquid" },
        ],
      };
      const hydrated = hydrateAiPayload("touch_sort", payload, BASE_INPUT);
      expect(hydrated.ok).toBe(true);
      if (hydrated.ok) {
        expect(InteractiveDeckSchema.safeParse(hydrated.candidate).success).toBe(true);
      }
    });

    it("hydrates escape_lock and passes InteractiveDeckSchema", () => {
      const payload = {
        title: "Fraction Vault Escape",
        storyIntro: "Unlock the four digits to escape the lab!",
        victoryMessage: "You opened the vault!",
        stages: [1, 2, 3, 4].map((idx) => ({
          digit: String(idx),
          clueTitle: `Clue ${idx}`,
          question: `Which value equals ${idx}?`,
          options: ["A", "B", "C", "D"],
          correctIndex: 0,
        })),
      };
      const hydrated = hydrateAiPayload("escape_lock", payload, BASE_INPUT);
      expect(hydrated.ok).toBe(true);
      if (hydrated.ok) {
        expect(InteractiveDeckSchema.safeParse(hydrated.candidate).success).toBe(true);
      }
    });

    it("hydrates four_corners and passes InteractiveDeckSchema", () => {
      const payload = {
        title: "Energy Debate",
        rounds: [
          {
            prompt: "Which energy source is best for our school?",
            corners: [
              { label: "Corner A", stance: "Solar panels" },
              { label: "Corner B", stance: "Wind turbines" },
              { label: "Corner C", stance: "Hydro power" },
              { label: "Corner D", stance: "A mix of all" },
            ],
            sentenceStems: ["I chose this corner because...", "I agree with..."],
          },
        ],
      };
      const hydrated = hydrateAiPayload("four_corners", payload, BASE_INPUT);
      expect(hydrated.ok).toBe(true);
      if (hydrated.ok) {
        expect(InteractiveDeckSchema.safeParse(hydrated.candidate).success).toBe(true);
      }
    });

    it("hydrates vocab_match and passes InteractiveDeckSchema", () => {
      const payload = {
        title: "Ecosystem Vocab Match",
        pairs: [
          { term: "Producer", match: "Makes its own food" },
          { term: "Consumer", match: "Eats other organisms" },
          { term: "Decomposer", match: "Breaks down dead matter" },
          { term: "Habitat", match: "Place where an organism lives" },
        ],
      };
      const hydrated = hydrateAiPayload("vocab_match", payload, BASE_INPUT);
      expect(hydrated.ok).toBe(true);
      if (hydrated.ok) {
        expect(InteractiveDeckSchema.safeParse(hydrated.candidate).success).toBe(true);
      }
    });

    it("hydrates step_explorer and passes InteractiveDeckSchema", () => {
      const payload = {
        title: "CER Lab Guide",
        overview: "Learn how to argue with evidence in science.",
        steps: [
          { heading: "Claim", detail: "State a clear answer to the question." },
          { heading: "Evidence", detail: "Cite data from the investigation." },
          { heading: "Reasoning", detail: "Connect evidence to science ideas." },
        ],
        quickCheck: {
          question: "Which part uses data from the lab?",
          options: ["Claim", "Evidence", "Title", "Hypothesis"],
          correctIndex: 1,
        },
      };
      const hydrated = hydrateAiPayload("step_explorer", payload, BASE_INPUT);
      expect(hydrated.ok).toBe(true);
      if (hydrated.ok) {
        expect(InteractiveDeckSchema.safeParse(hydrated.candidate).success).toBe(true);
      }
    });

    it("returns a helpful error for invalid payloads", () => {
      const hydrated = hydrateAiPayload("jeopardy_battle", { title: "Bad" }, BASE_INPUT);
      expect(hydrated.ok).toBe(false);
      if (!hydrated.ok) {
        expect(hydrated.details.length).toBeGreaterThan(0);
      }
    });
  });

  describe("generateByokDeck Zero-PII gate", () => {
    it("blocks requests containing student PII before calling fetch", async () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy);
      try {
        const result = await generateByokDeck(
          {
            engineType: "jeopardy_battle",
            gradeLevel: "Grade 5",
            topicOrPassage: "Contact student at leo.smith@school.edu or 555-123-4567",
            standardCode: "",
          },
          {
            mode: "byok",
            baseUrl: "https://api.openai.com/v1",
            apiKey: "sk-test-key",
            model: "gpt-4o-mini",
            useCorsProxy: true,
          },
          () => {},
        );
        expect(result.ok).toBe(false);
        expect(fetchSpy).not.toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });
});
