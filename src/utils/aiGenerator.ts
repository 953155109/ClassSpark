import { z } from "zod";
import { getAll93Templates } from "../data/templateCatalog93";
import { getLang, pick } from "../i18n/useT";
import type { ByokConfig } from "../schemas/appSchema";
import { detectPromptPii } from "./piiGuard";
import {
  InteractiveDeckSchema,
  type EngineType,
  type GradeLevel,
  type InteractiveDeck,
  type TilePoints,
} from "../schemas/deckSchema";

export interface GeneratorInput {
  engineType?: EngineType;
  gradeLevel: GradeLevel;
  topicOrPassage: string;
  standardCode: string;
}

export type GenerationProgressCallback = (stepIndex: number, label: string) => void;

export type GenerationResult =
  | { ok: true; deck: InteractiveDeck; matchedSubject: string }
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

const RawJeopardyDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  categories: z
    .array(
      z.object({
        name: z.string().min(1).max(32),
        tiles: z
          .array(
            z.object({
              points: z.union([z.literal(100), z.literal(200), z.literal(300), z.literal(400)]),
              question: z.string().min(5).max(280),
              answer: z.string().min(1).max(200),
              hint: z.string().max(160).optional(),
              isDailyDouble: z.boolean().optional(),
            }),
          )
          .length(4),
      }),
    )
    .length(4),
});

const RawTouchSortDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  sortMode: z.enum(["buckets", "timeline"]),
  prompt: z.string().min(4).max(220),
  buckets: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1).max(40),
        accent: z.enum(["indigo", "emerald", "amber", "rose"]).optional(),
      }),
    )
    .min(2)
    .max(4),
  items: z
    .array(
      z.object({
        text: z.string().min(1).max(160),
        correctBucketId: z.string().min(1),
        orderIndex: z.number().int().min(0).optional(),
        yearLabel: z.string().max(24).optional(),
        explanation: z.string().max(200).optional(),
      }),
    )
    .min(4)
    .max(12),
});

const RawEscapeLockDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  storyIntro: z.string().min(4).max(260),
  victoryMessage: z.string().min(4).max(200),
  stages: z
    .array(
      z.object({
        digit: z.string().regex(/^\d$/),
        clueTitle: z.string().min(2).max(60),
        question: z.string().min(5).max(280),
        options: z.array(z.string().min(1).max(120)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        hint: z.string().max(160).optional(),
        explanation: z.string().max(220).optional(),
      }),
    )
    .length(4),
});

const RawFourCornersDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  rounds: z
    .array(
      z.object({
        prompt: z.string().min(5).max(240),
        context: z.string().max(240).optional(),
        corners: z
          .array(
            z.object({
              label: z.string().min(1).max(40),
              stance: z.string().min(2).max(140),
              accent: z.enum(["indigo", "emerald", "amber", "rose"]).optional(),
            }),
          )
          .length(4),
        sentenceStems: z.array(z.string().min(3).max(140)).min(2).max(5),
      }),
    )
    .min(1)
    .max(6),
});

const RawVocabMatchDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  subtitle: z.string().max(140).optional(),
  pairs: z
    .array(
      z.object({
        term: z.string().min(1).max(60),
        match: z.string().min(1).max(110),
        categoryTag: z.string().max(24).optional(),
      }),
    )
    .min(4)
    .max(8),
});

const RawStepExplorerDeckSchema = z.object({
  title: z.string().min(2).max(100),
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  overview: z.string().min(4).max(240),
  steps: z
    .array(
      z.object({
        heading: z.string().min(2).max(70),
        detail: z.string().min(4).max(260),
        keyTakeaway: z.string().max(140).optional(),
        formulaOrExample: z.string().max(140).optional(),
      }),
    )
    .min(3)
    .max(6),
  quickCheck: z.object({
    question: z.string().min(5).max(240),
    options: z.array(z.string().min(1).max(120)).length(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().max(220).optional(),
  }),
});

const ORDERED_POINTS: readonly TilePoints[] = [100, 200, 300, 400];
const DEFAULT_ACCENTS = ["indigo", "emerald", "amber", "rose"] as const;

function getDemoSteps(): readonly string[] {
  return [
    pick("Analyzing grade level & reading complexity...", "正在分析年级与阅读难度..."),
    pick("Aligning categories to CCSS / NGSS expectations...", "正在对齐 CCSS / NGSS 课标要求..."),
    pick("Drafting interactive game cards, clues & feedback...", "正在生成互动卡片、线索与解析..."),
    pick("Validating deck schema with Zod safety checks...", "正在用 Zod 校验课件结构..."),
  ];
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomPart}`;
}

function pickBestDemoTemplate(input: GeneratorInput): InteractiveDeck | null {
  const engine = input.engineType ?? "jeopardy_battle";
  const allTemplates = getAll93Templates();
  const byEngine = allTemplates.filter((deck) => deck.engineType === engine);
  const pool = byEngine.length > 0 ? byEngine : allTemplates;
  const combined = `${input.topicOrPassage} ${input.standardCode}`.toLowerCase();

  const matchesKeyword = (deck: InteractiveDeck): boolean => {
    const subj = (deck.subject ?? "").toLowerCase();
    const title = deck.title.toLowerCase();
    if (/(ratio|fraction|math|geometry|rate|proportion|数学|比例|分数|几何)/.test(combined)) {
      return subj.includes("math") || title.includes("fraction") || title.includes("ratio");
    }
    if (/(revolution|constitution|timeline|history|colony|civics|革命|历史|时间轴|宪法)/.test(combined)) {
      return subj.includes("social") || title.includes("timeline") || title.includes("revolution");
    }
    if (/(grammar|speech|noun|verb|debate|reading|ela|语法|辩论|语文)/.test(combined)) {
      return subj.includes("ela") || title.includes("speech") || title.includes("debate");
    }
    if (/(spanish|esl|bilingual|vocab|西语|双语|词汇)/.test(combined)) {
      return subj.includes("esl") || title.includes("bilingual");
    }
    if (/(ecosystem|matter|cell|science|physical|chemical|ngss|生态|科学|物质|细胞)/.test(combined)) {
      return subj.includes("science");
    }
    return false;
  };

  return pool.find(matchesKeyword) ?? pool[0] ?? null;
}

export async function generateDemoDeck(
  input: GeneratorInput,
  onProgress: GenerationProgressCallback,
): Promise<GenerationResult> {
  const demoSteps = getDemoSteps();
  for (let i = 0; i < demoSteps.length; i += 1) {
    const stepLabel = demoSteps[i] ?? pick("Building interactive deck...", "正在构建互动课件...");
    onProgress(i, stepLabel);
    await wait(450);
  }

  const template = pickBestDemoTemplate(input);
  if (template === null) {
    return {
      ok: false,
      error: pick(
        "No built-in curriculum templates are available right now.",
        "当前没有可用的内置课程模板。",
      ),
    };
  }

  const trimmedTopic = input.topicOrPassage.trim();
  const customStandard = input.standardCode.trim();
  const suffix =
    trimmedTopic.length > 0 && trimmedTopic.length <= 28 ? ` (${trimmedTopic})` : "";
  const deckId = generateId("deck");

  const clonedBase: unknown = JSON.parse(JSON.stringify(template));
  const check = InteractiveDeckSchema.safeParse(clonedBase);
  if (!check.success) {
    return {
      ok: false,
      error: pick("Template failed schema check.", "模板未通过 Schema 校验。"),
    };
  }

  const d = check.data;
  const updatedBase = {
    ...d,
    id: deckId,
    title: `${d.title}${suffix}`.slice(0, 100),
    gradeLevel: input.gradeLevel,
    standardCode: customStandard.length > 0 ? customStandard.slice(0, 40) : d.standardCode,
    createdAt: new Date().toISOString(),
  };

  const finalCheck = InteractiveDeckSchema.safeParse(
    updatedBase.engineType === "jeopardy_battle"
      ? {
          ...updatedBase,
          categories: updatedBase.categories.map((cat, ci) => ({
            ...cat,
            id: `${deckId}-c-${ci + 1}`,
            tiles: cat.tiles.map((tile, ti) => ({
              ...tile,
              id: `${deckId}-t-${ci + 1}-${ti + 1}`,
              answered: false,
            })),
          })),
        }
      : updatedBase,
  );

  if (!finalCheck.success) {
    return {
      ok: false,
      error: pick("Generated demo deck failed schema validation.", "生成的 Demo 课件未通过 Schema 校验。"),
      details: finalCheck.error.issues.map((issue) => issue.message).join(" • "),
    };
  }

  return {
    ok: true,
    deck: finalCheck.data,
    matchedSubject: finalCheck.data.subject ?? "Core Curriculum",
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

function buildSystemPrompt(engineType: EngineType): string {
  const langRule =
    getLang() === "zh"
      ? "Language: Write title, labels, clues, answers, options, and hints in clear Simplified Chinese suitable for the target grade (keep CCSS/NGSS codes as-is)."
      : "Language: Write everything in idiomatic US English.";
  const safety = "Never include student names or personal data. Return ONLY a valid JSON object (no markdown fences, no commentary).";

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

function hydrateAiPayload(
  engineType: EngineType,
  parsedContent: unknown,
  input: GeneratorInput,
): { ok: true; candidate: unknown } | { ok: false; error: string; details: string } {
  const deckId = generateId("ai-deck");
  const now = new Date().toISOString();

  if (engineType === "jeopardy_battle") {
    const raw = RawJeopardyDeckSchema.safeParse(parsedContent);
    if (!raw.success) {
      return {
        ok: false,
        error: pick("AI output did not match the Battle Grid schema.", "AI 输出与对战棋盘 Schema 不匹配。"),
        details: raw.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
      };
    }
    return {
      ok: true,
      candidate: {
        id: deckId,
        engineType: "jeopardy_battle",
        title: raw.data.title.trim(),
        gradeLevel: input.gradeLevel,
        standardCode: input.standardCode.trim() || raw.data.standardCode,
        subject: raw.data.subject,
        objectives: raw.data.objectives,
        createdAt: now,
        categories: raw.data.categories.map((cat, ci) => ({
          id: `${deckId}-cat-${ci + 1}`,
          name: cat.name.trim(),
          tiles: [...cat.tiles]
            .sort((a, b) => a.points - b.points)
            .map((tile, ti) => ({
              id: `${deckId}-t-${ci + 1}-${ti + 1}`,
              points: ORDERED_POINTS[ti] ?? tile.points,
              question: tile.question.trim(),
              answer: tile.answer.trim(),
              hint: tile.hint?.trim() || undefined,
              isDailyDouble: tile.isDailyDouble ?? false,
              answered: false,
            })),
        })),
      },
    };
  }

  if (engineType === "touch_sort") {
    const raw = RawTouchSortDeckSchema.safeParse(parsedContent);
    if (!raw.success) {
      return {
        ok: false,
        error: pick("AI output did not match the Touch Sort schema.", "AI 输出与触屏分类 Schema 不匹配。"),
        details: raw.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
      };
    }
    return {
      ok: true,
      candidate: {
        id: deckId,
        engineType: "touch_sort",
        title: raw.data.title.trim(),
        gradeLevel: input.gradeLevel,
        standardCode: input.standardCode.trim() || raw.data.standardCode,
        subject: raw.data.subject,
        objectives: raw.data.objectives,
        createdAt: now,
        sortMode: raw.data.sortMode,
        prompt: raw.data.prompt,
        buckets: raw.data.buckets.map((b, bi) => ({
          id: b.id,
          label: b.label,
          accent: b.accent ?? DEFAULT_ACCENTS[bi % 4] ?? "indigo",
        })),
        items: raw.data.items.map((item, ii) => ({
          id: `${deckId}-item-${ii + 1}`,
          text: item.text,
          correctBucketId: item.correctBucketId,
          orderIndex: item.orderIndex ?? ii,
          yearLabel: item.yearLabel,
          explanation: item.explanation,
        })),
      },
    };
  }

  if (engineType === "escape_lock") {
    const raw = RawEscapeLockDeckSchema.safeParse(parsedContent);
    if (!raw.success) {
      return {
        ok: false,
        error: pick("AI output did not match the Escape Lock schema.", "AI 输出与密码箱闯关 Schema 不匹配。"),
        details: raw.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
      };
    }
    return {
      ok: true,
      candidate: {
        id: deckId,
        engineType: "escape_lock",
        title: raw.data.title.trim(),
        gradeLevel: input.gradeLevel,
        standardCode: input.standardCode.trim() || raw.data.standardCode,
        subject: raw.data.subject,
        objectives: raw.data.objectives,
        createdAt: now,
        storyIntro: raw.data.storyIntro,
        victoryMessage: raw.data.victoryMessage,
        stages: raw.data.stages.map((s, si) => ({
          ...s,
          id: `${deckId}-st-${si + 1}`,
        })),
      },
    };
  }

  if (engineType === "four_corners") {
    const raw = RawFourCornersDeckSchema.safeParse(parsedContent);
    if (!raw.success) {
      return {
        ok: false,
        error: pick("AI output did not match the Four Corners schema.", "AI 输出与四角辩论 Schema 不匹配。"),
        details: raw.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
      };
    }
    return {
      ok: true,
      candidate: {
        id: deckId,
        engineType: "four_corners",
        title: raw.data.title.trim(),
        gradeLevel: input.gradeLevel,
        standardCode: input.standardCode.trim() || raw.data.standardCode,
        subject: raw.data.subject,
        objectives: raw.data.objectives,
        createdAt: now,
        rounds: raw.data.rounds.map((r, ri) => ({
          id: `${deckId}-r-${ri + 1}`,
          prompt: r.prompt,
          context: r.context,
          sentenceStems: r.sentenceStems,
          corners: r.corners.map((c, ci) => ({
            id: `${deckId}-r-${ri + 1}-c-${ci + 1}`,
            label: c.label,
            stance: c.stance,
            accent: c.accent ?? DEFAULT_ACCENTS[ci % 4] ?? "indigo",
          })),
        })),
      },
    };
  }

  if (engineType === "step_explorer") {
    const raw = RawStepExplorerDeckSchema.safeParse(parsedContent);
    if (!raw.success) {
      return {
        ok: false,
        error: pick("AI output did not match the Step Explorer schema.", "AI 输出与分步讲解 Schema 不匹配。"),
        details: raw.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
      };
    }
    return {
      ok: true,
      candidate: {
        id: deckId,
        engineType: "step_explorer",
        title: raw.data.title.trim(),
        gradeLevel: input.gradeLevel,
        standardCode: input.standardCode.trim() || raw.data.standardCode,
        subject: raw.data.subject,
        objectives: raw.data.objectives,
        overview: raw.data.overview,
        createdAt: now,
        steps: raw.data.steps.map((s, si) => ({
          ...s,
          id: `${deckId}-s-${si + 1}`,
        })),
        quickCheck: raw.data.quickCheck,
      },
    };
  }

  const raw = RawVocabMatchDeckSchema.safeParse(parsedContent);
  if (!raw.success) {
    return {
      ok: false,
      error: pick("AI output did not match the Vocab Match schema.", "AI 输出与配对消除 Schema 不匹配。"),
      details: raw.error.issues.slice(0, 4).map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
    };
  }
  return {
    ok: true,
    candidate: {
      id: deckId,
      engineType: "vocab_match",
      title: raw.data.title.trim(),
      gradeLevel: input.gradeLevel,
      standardCode: input.standardCode.trim() || raw.data.standardCode,
      subject: raw.data.subject,
      objectives: raw.data.objectives,
      subtitle: raw.data.subtitle,
      createdAt: now,
      pairs: raw.data.pairs.map((p, pi) => ({
        ...p,
        id: `${deckId}-p-${pi + 1}`,
      })),
    },
  };
}

export async function generateByokDeck(
  input: GeneratorInput,
  config: ByokConfig,
  onProgress: GenerationProgressCallback,
): Promise<GenerationResult> {
  const engineType = input.engineType ?? "jeopardy_battle";
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const apiKey = config.apiKey.trim();
  const model = config.model.trim() || "gpt-4o-mini";

  if (!baseUrl) {
    return {
      ok: false,
      error: pick("Missing API Base URL.", "缺少 API Base URL。"),
      details: pick(
        "Open API Settings and enter an OpenAI-compatible Base URL (e.g., https://api.openai.com/v1).",
        "请打开 API 设置并填写 OpenAI 兼容的 Base URL（例如 https://api.openai.com/v1）。",
      ),
    };
  }
  if (!apiKey) {
    return {
      ok: false,
      error: pick("Missing API Key for BYOK mode.", "BYOK 模式缺少 API Key。"),
      details: pick(
        "Open API Settings to add your API key, or switch back to Demo Mode (No API Key Required).",
        "请打开 API 设置添加你的 Key，或切回无需 Key 的 Demo 模式。",
      ),
    };
  }
  if (input.topicOrPassage.trim().length < 3) {
    return {
      ok: false,
      error: pick("Please enter a topic or lesson passage first.", "请先输入主题或课文。"),
      details: pick(
        "Provide at least 3 characters so the model knows what lesson content to turn into a game.",
        "请至少输入 3 个字符，让模型知道要把什么课程内容做成游戏。",
      ),
    };
  }

  const piiIssues = detectPromptPii(input.topicOrPassage);
  if (piiIssues.length > 0) {
    return {
      ok: false,
      error: pick(
        "Blocked before sending to AI: lesson text contains student PII.",
        "已拦截 AI 请求：课文内容包含疑似学生隐私信息。",
      ),
      details: piiIssues.join(" "),
    };
  }

  onProgress(0, pick("Preparing lesson prompt (Zero-Student-PII)...", "正在准备零隐私课程提示词..."));

  const userPrompt = [
    `Target Grade Level: ${input.gradeLevel}`,
    input.standardCode.trim()
      ? `Target Standard Code: ${input.standardCode.trim()}`
      : "Target Standard Code: Auto-align to US Grade 3-8 standards",
    "Lesson Topic or Passage:",
    input.topicOrPassage.trim().slice(0, 6000),
  ].join("\n\n");

  onProgress(1, pick(`Calling ${model} for structured JSON...`, `正在调用 ${model} 生成结构化 JSON...`));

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
          { role: "system", content: buildSystemPrompt(engineType) },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Network error";
    return {
      ok: false,
      error: pick("Could not reach your OpenAI-compatible endpoint.", "无法连接到你的 OpenAI 兼容接口。"),
      details: `${message}. ${pick("Check your Base URL, CORS settings, or switch to Demo Mode.", "请检查 Base URL、CORS 设置，或切换到 Demo 模式。")}`,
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
      error: pick(`API request failed with HTTP ${response.status}.`, `API 请求失败（HTTP ${response.status}）。`),
      details: bodySnippet || pick("Verify your API key, model name, and billing quota.", "请检查 API Key、模型名称与账户额度。"),
    };
  }

  onProgress(2, pick("Parsing structured response payload...", "正在解析结构化响应..."));

  let rawResponseJson: unknown;
  try {
    rawResponseJson = await response.json();
  } catch {
    return {
      ok: false,
      error: pick("API returned invalid JSON wrapper.", "API 返回的 JSON 格式无效。"),
    };
  }

  const envelope = OpenAiChatResponseSchema.safeParse(rawResponseJson);
  if (!envelope.success) {
    return {
      ok: false,
      error: pick("Unexpected API response shape.", "API 响应结构不符合预期。"),
      details: envelope.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" • "),
    };
  }

  const firstChoice = envelope.data.choices[0];
  if (firstChoice === undefined) {
    return {
      ok: false,
      error: pick("API response did not include any completion choices.", "API 响应中没有返回内容。"),
    };
  }

  let parsedContent: unknown;
  try {
    parsedContent = JSON.parse(stripCodeFences(firstChoice.message.content));
  } catch {
    return {
      ok: false,
      error: pick("Model output was not valid JSON.", "模型输出不是有效的 JSON。"),
      details: pick(
        "Retry generation or switch to a model that supports Structured JSON outputs.",
        "请重试生成，或换用支持结构化 JSON 输出的模型。",
      ),
    };
  }

  onProgress(3, pick("Validating deck with Zod schema...", "正在用 Zod Schema 校验课件..."));

  const hydrated = hydrateAiPayload(engineType, parsedContent, input);
  if (!hydrated.ok) {
    return { ok: false, error: hydrated.error, details: hydrated.details };
  }

  const finalCheck = InteractiveDeckSchema.safeParse(hydrated.candidate);
  if (!finalCheck.success) {
    return {
      ok: false,
      error: pick("Final deck validation failed.", "最终课件校验失败。"),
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
