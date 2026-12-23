import { z } from "zod";
import { createFreshDemoDecks } from "../data/demoDecks";
import type { ByokConfig } from "../schemas/appSchema";
import {
  JeopardyEngineSchema,
  type GradeLevel,
  type JeopardyEngineDeck,
  type TilePoints,
} from "../schemas/deckSchema";

export interface GeneratorInput {
  gradeLevel: GradeLevel;
  topicOrPassage: string;
  standardCode: string;
}

export type GenerationProgressCallback = (stepIndex: number, label: string) => void;

export type GenerationResult =
  | { ok: true; deck: JeopardyEngineDeck; matchedSubject: string }
  | { ok: false; error: string; details?: string };

const OpenAiChatResponseSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string(),
        }),
      }),
    )
    .min(1),
});

const RawAiTileSchema = z.object({
  points: z.union([z.literal(100), z.literal(200), z.literal(300), z.literal(400)]),
  question: z.string().min(5).max(280),
  answer: z.string().min(1).max(200),
  hint: z.string().max(160).optional(),
  isDailyDouble: z.boolean().optional(),
});

const RawAiCategorySchema = z.object({
  name: z.string().min(1).max(32),
  tiles: z.array(RawAiTileSchema).length(4),
});

const RawAiDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  categories: z.array(RawAiCategorySchema).length(4),
});

const DEMO_STEPS: readonly string[] = [
  "Analyzing grade level & reading complexity...",
  "Aligning categories to CCSS / NGSS expectations...",
  "Drafting 16 tiered questions with hints & Daily Doubles...",
  "Validating board schema with Zod safety checks...",
];

const ORDERED_POINTS: readonly TilePoints[] = [100, 200, 300, 400];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomPart}`;
}

function pickBestDemoTemplate(input: GeneratorInput): JeopardyEngineDeck | null {
  const templates = createFreshDemoDecks();
  const combined = `${input.topicOrPassage} ${input.standardCode}`.toLowerCase();

  const mathDeck = templates.find((deck) => deck.id === "demo-ratios");
  const historyDeck = templates.find((deck) => deck.id === "demo-revolution");
  const scienceDeck = templates.find((deck) => deck.id === "demo-ecosystems");

  if (/(ratio|math|fraction|rate|proportion|percent|ccss.*rp|equation|number|algebra|geometry)/.test(combined)) {
    return mathDeck ?? templates[0] ?? null;
  }
  if (/(revolution|history|colony|boston|george|independence|constitution|social|civics|treaty|war|c3)/.test(combined)) {
    return historyDeck ?? templates[0] ?? null;
  }
  if (/(ecosystem|science|food|plant|animal|habitat|biome|ngss|cell|energy|photosynthesis|decomposer)/.test(combined)) {
    return scienceDeck ?? templates[0] ?? null;
  }

  if (input.gradeLevel === "Grade 6") {
    return mathDeck ?? templates[0] ?? null;
  }
  if (input.gradeLevel === "Grade 7" || input.gradeLevel === "Grade 8") {
    return historyDeck ?? templates[0] ?? null;
  }
  return scienceDeck ?? templates[0] ?? null;
}

export async function generateDemoDeck(
  input: GeneratorInput,
  onProgress: GenerationProgressCallback,
): Promise<GenerationResult> {
  for (let i = 0; i < DEMO_STEPS.length; i += 1) {
    const stepLabel = DEMO_STEPS[i] ?? "Building game board...";
    onProgress(i, stepLabel);
    await wait(500);
  }

  const template = pickBestDemoTemplate(input);
  if (template === null) {
    return {
      ok: false,
      error: "No built-in curriculum templates are available right now.",
    };
  }

  const trimmedTopic = input.topicOrPassage.trim();
  const customStandard = input.standardCode.trim();
  const customSuffix =
    trimmedTopic.length > 0 && trimmedTopic.length <= 36
      ? ` (${trimmedTopic})`
      : "";
  const deckId = generateId("deck");

  const candidate = {
    id: deckId,
    engineType: "jeopardy_battle",
    title: `${template.title}${customSuffix}`.slice(0, 100),
    gradeLevel: input.gradeLevel,
    standardCode: customStandard.length > 0 ? customStandard.slice(0, 40) : template.standardCode,
    subject: template.subject,
    createdAt: new Date().toISOString(),
    categories: template.categories.map((cat, catIndex) => ({
      id: `${deckId}-cat-${catIndex + 1}`,
      name: cat.name,
      tiles: cat.tiles.map((tile, tileIndex) => ({
        id: `${deckId}-t-${catIndex + 1}-${tileIndex + 1}`,
        points: tile.points,
        question: tile.question,
        answer: tile.answer,
        hint: tile.hint,
        isDailyDouble: tile.isDailyDouble,
        answered: false,
      })),
    })),
  };

  const validated = JeopardyEngineSchema.safeParse(candidate);
  if (!validated.success) {
    return {
      ok: false,
      error: "Generated demo board failed schema validation.",
      details: validated.error.issues.map((issue) => issue.message).join(" • "),
    };
  }

  return {
    ok: true,
    deck: validated.data,
    matchedSubject: template.subject ?? "Core Curriculum",
  };
}

function stripCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, "");
}

function buildSystemPrompt(): string {
  return [
    "You are a US Grade 3-8 curriculum designer building a live classroom Jeopardy Battle whiteboard game.",
    "Return ONLY a valid JSON object matching this exact structure (no markdown, no commentary):",
    "{",
    '  "title": "Short lesson game title (2-80 chars)",',
    '  "standardCode": "Optional standard code like NGSS 5-LS2-1",',
    '  "subject": "Science | Math | Social Studies | ELA | ESL",',
    '  "categories": [',
    "    // EXACTLY 4 categories",
    "    {",
    '      "name": "Category Name (max 32 chars)",',
    "      \"tiles\": [",
    "        // EXACTLY 4 tiles with points 100, 200, 300, 400 in ascending order",
    '        { "points": 100, "question": "...", "answer": "...", "hint": "optional short clue", "isDailyDouble": false },',
    '        { "points": 200, "question": "...", "answer": "...", "hint": "...", "isDailyDouble": false },',
    '        { "points": 300, "question": "...", "answer": "...", "hint": "...", "isDailyDouble": false },',
    '        { "points": 400, "question": "...", "answer": "...", "hint": "...", "isDailyDouble": false }',
    "      ]",
    "    }",
    "  ]",
    "}",
    "Rules: Use idiomatic US English appropriate for the target grade level. Include 1 or 2 tiles with isDailyDouble set to true. Do not include any student names or personal data. Difficulty must ramp from 100 (recall) to 400 (reasoning/application).",
  ].join("\n");
}

export async function generateByokDeck(
  input: GeneratorInput,
  config: ByokConfig,
  onProgress: GenerationProgressCallback,
): Promise<GenerationResult> {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const apiKey = config.apiKey.trim();
  const model = config.model.trim() || "gpt-4o-mini";

  if (!baseUrl) {
    return {
      ok: false,
      error: "Missing API Base URL.",
      details: "Open API Settings and enter an OpenAI-compatible Base URL (e.g., https://api.openai.com/v1).",
    };
  }
  if (!apiKey) {
    return {
      ok: false,
      error: "Missing API Key for BYOK mode.",
      details: "Open API Settings to add your API key, or switch back to Demo Mode (No API Key Required).",
    };
  }
  if (input.topicOrPassage.trim().length < 3) {
    return {
      ok: false,
      error: "Please enter a topic or lesson passage first.",
      details: "Provide at least 3 characters so the model knows what lesson content to turn into a game.",
    };
  }

  onProgress(0, "Preparing lesson prompt (Zero-Student-PII)...");

  const userPrompt = [
    `Target Grade Level: ${input.gradeLevel}`,
    input.standardCode.trim()
      ? `Target Standard Code: ${input.standardCode.trim()}`
      : "Target Standard Code: Auto-align to US Grade 3-8 standards",
    "Lesson Topic or Passage:",
    input.topicOrPassage.trim().slice(0, 6000),
  ].join("\n\n");

  onProgress(1, `Calling ${model} for structured JSON board...`);

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildSystemPrompt() },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    return {
      ok: false,
      error: "Could not reach your OpenAI-compatible endpoint.",
      details: `${message}. Check your Base URL, CORS settings, or switch to Demo Mode.`,
    };
  }

  if (!response.ok) {
    let bodySnippet = "";
    try {
      bodySnippet = (await response.text()).slice(0, 260);
    } catch {
      bodySnippet = "";
    }
    return {
      ok: false,
      error: `API request failed with HTTP ${response.status}.`,
      details: bodySnippet || "Verify your API key, model name, and billing quota.",
    };
  }

  onProgress(2, "Parsing structured response payload...");

  let rawResponseJson: unknown;
  try {
    rawResponseJson = await response.json();
  } catch {
    return {
      ok: false,
      error: "API returned invalid JSON wrapper.",
      details: "Expected an OpenAI-compatible chat completions JSON response.",
    };
  }

  const envelope = OpenAiChatResponseSchema.safeParse(rawResponseJson);
  if (!envelope.success) {
    return {
      ok: false,
      error: "Unexpected API response shape.",
      details: envelope.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(" • "),
    };
  }

  const firstChoice = envelope.data.choices[0];
  if (firstChoice === undefined) {
    return {
      ok: false,
      error: "API response did not include any completion choices.",
    };
  }

  let parsedContent: unknown;
  try {
    parsedContent = JSON.parse(stripCodeFences(firstChoice.message.content));
  } catch {
    return {
      ok: false,
      error: "Model output was not valid JSON.",
      details: "Retry generation or switch to a model that supports Structured JSON outputs.",
    };
  }

  onProgress(3, "Validating game board with Zod schema...");

  const rawDeckCheck = RawAiDeckSchema.safeParse(parsedContent);
  if (!rawDeckCheck.success) {
    return {
      ok: false,
      error: "AI output did not match the Battle Grid schema.",
      details: rawDeckCheck.error.issues
        .slice(0, 5)
        .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
        .join(" • "),
    };
  }

  const deckId = generateId("ai-deck");
  const normalizedCategories = rawDeckCheck.data.categories.map((cat, catIndex) => {
    const sortedTiles = [...cat.tiles].sort((a, b) => a.points - b.points);
    return {
      id: `${deckId}-cat-${catIndex + 1}`,
      name: cat.name.trim(),
      tiles: sortedTiles.map((tile, tileIndex) => ({
        id: `${deckId}-t-${catIndex + 1}-${tileIndex + 1}`,
        points: ORDERED_POINTS[tileIndex] ?? tile.points,
        question: tile.question.trim(),
        answer: tile.answer.trim(),
        hint: tile.hint && tile.hint.trim().length > 0 ? tile.hint.trim() : undefined,
        isDailyDouble: tile.isDailyDouble ?? false,
        answered: false,
      })),
    };
  });

  const hydratedCandidate = {
    id: deckId,
    engineType: "jeopardy_battle",
    title: rawDeckCheck.data.title.trim(),
    gradeLevel: input.gradeLevel,
    standardCode:
      input.standardCode.trim().length > 0
        ? input.standardCode.trim().slice(0, 40)
        : rawDeckCheck.data.standardCode,
    subject: rawDeckCheck.data.subject,
    createdAt: new Date().toISOString(),
    categories: normalizedCategories,
  };

  const finalCheck = JeopardyEngineSchema.safeParse(hydratedCandidate);
  if (!finalCheck.success) {
    return {
      ok: false,
      error: "Final board validation failed.",
      details: finalCheck.error.issues
        .slice(0, 5)
        .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
        .join(" • "),
    };
  }

  return {
    ok: true,
    deck: finalCheck.data,
    matchedSubject: finalCheck.data.subject ?? "Custom Lesson",
  };
}
