import { z } from "zod";

export const GradeLevelSchema = z.enum([
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
]);

export const EngineTypeSchema = z.enum([
  "jeopardy_battle",
  "touch_sort",
  "escape_lock",
  "four_corners",
  "vocab_match",
  "step_explorer",
]);

export const AccentToneSchema = z.enum(["indigo", "emerald", "amber", "rose"]);

export const RoutineTagSchema = z.enum([
  "Bell Ringer",
  "Test Prep",
  "Math Talk",
  "NGSS Lab",
  "Escape Room",
  "Writing & ELA",
  "Civics Debate",
  "ELL Support",
  "SEL & Exit Ticket",
]);

export const TilePointsSchema = z.union([
  z.literal(100),
  z.literal(200),
  z.literal(300),
  z.literal(400),
]);

const EXPECTED_POINTS: readonly number[] = [100, 200, 300, 400];

const DeckBaseFields = {
  id: z.string().min(1),
  title: z.string().min(2).max(100),
  gradeLevel: GradeLevelSchema,
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  routineTag: RoutineTagSchema.optional(),
  objectives: z.array(z.string().max(120)).max(4).optional(),
  createdAt: z.string().min(1),
};

/* ---------- Engine 1: Battle Grid (Jeopardy) ---------- */
export const JeopardyTileSchema = z.object({
  id: z.string().min(1),
  points: TilePointsSchema,
  question: z.string().min(5).max(280),
  answer: z.string().min(1).max(200),
  hint: z.string().max(160).optional(),
  isDailyDouble: z.boolean(),
  answered: z.boolean(),
});

export const JeopardyCategorySchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1).max(32),
    tiles: z.array(JeopardyTileSchema).length(4),
  })
  .refine(
    (category) =>
      category.tiles.every((tile, index) => tile.points === EXPECTED_POINTS[index]),
    {
      message: "Each category must have 4 tiles ordered 100, 200, 300, and 400 points.",
    },
  );

export const JeopardyEngineSchema = z.object({
  ...DeckBaseFields,
  engineType: z.literal("jeopardy_battle"),
  categories: z.array(JeopardyCategorySchema).length(4),
});

/* ---------- Engine 2: Touch Sort & Timeline ---------- */
export const SortBucketSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(40),
  accent: AccentToneSchema,
});

export const SortItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1).max(160),
  correctBucketId: z.string().min(1),
  orderIndex: z.number().int().min(0).optional(),
  yearLabel: z.string().max(24).optional(),
  explanation: z.string().max(200).optional(),
});

export const TouchSortEngineSchema = z.object({
  ...DeckBaseFields,
  engineType: z.literal("touch_sort"),
  sortMode: z.enum(["buckets", "timeline"]),
  prompt: z.string().min(4).max(220),
  buckets: z.array(SortBucketSchema).min(2).max(4),
  items: z.array(SortItemSchema).min(4).max(12),
});

/* ---------- Engine 3: Escape Lock ---------- */
export const EscapeStageSchema = z.object({
  id: z.string().min(1),
  digit: z.string().regex(/^\d$/),
  clueTitle: z.string().min(2).max(60),
  question: z.string().min(5).max(280),
  options: z.array(z.string().min(1).max(120)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  hint: z.string().max(160).optional(),
  explanation: z.string().max(220).optional(),
});

export const EscapeLockEngineSchema = z.object({
  ...DeckBaseFields,
  engineType: z.literal("escape_lock"),
  storyIntro: z.string().min(4).max(260),
  victoryMessage: z.string().min(4).max(200),
  stages: z.array(EscapeStageSchema).length(4),
});

/* ---------- Engine 4: Four Corners Debate ---------- */
export const DebateCornerSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(40),
  stance: z.string().min(2).max(140),
  accent: AccentToneSchema,
});

export const DebateRoundSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(5).max(240),
  context: z.string().max(240).optional(),
  corners: z.array(DebateCornerSchema).length(4),
  sentenceStems: z.array(z.string().min(3).max(140)).min(2).max(5),
});

export const FourCornersEngineSchema = z.object({
  ...DeckBaseFields,
  engineType: z.literal("four_corners"),
  rounds: z.array(DebateRoundSchema).min(1).max(6),
});

/* ---------- Engine 5: Vocab & Memory Match ---------- */
export const VocabPairSchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1).max(60),
  match: z.string().min(1).max(110),
  categoryTag: z.string().max(24).optional(),
});

export const VocabMatchEngineSchema = z.object({
  ...DeckBaseFields,
  engineType: z.literal("vocab_match"),
  subtitle: z.string().max(140).optional(),
  pairs: z.array(VocabPairSchema).min(4).max(8),
});

/* ---------- Engine 6: Step Explorer (Walkthrough & Flowchart) ---------- */
export const ExplorerStepSchema = z.object({
  id: z.string().min(1),
  heading: z.string().min(2).max(70),
  detail: z.string().min(4).max(260),
  keyTakeaway: z.string().max(140).optional(),
  formulaOrExample: z.string().max(140).optional(),
});

export const ExplorerQuickCheckSchema = z.object({
  question: z.string().min(5).max(240),
  options: z.array(z.string().min(1).max(120)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().max(220).optional(),
});

export const StepExplorerEngineSchema = z.object({
  ...DeckBaseFields,
  engineType: z.literal("step_explorer"),
  overview: z.string().min(4).max(240),
  steps: z.array(ExplorerStepSchema).min(3).max(6),
  quickCheck: ExplorerQuickCheckSchema,
});

/* ---------- Unified Discriminated Union ---------- */
export const InteractiveDeckSchema = z.discriminatedUnion("engineType", [
  JeopardyEngineSchema,
  TouchSortEngineSchema,
  EscapeLockEngineSchema,
  FourCornersEngineSchema,
  VocabMatchEngineSchema,
  StepExplorerEngineSchema,
]);

export type GradeLevel = z.infer<typeof GradeLevelSchema>;
export type EngineType = z.infer<typeof EngineTypeSchema>;
export type AccentTone = z.infer<typeof AccentToneSchema>;
export type RoutineTag = z.infer<typeof RoutineTagSchema>;
export type TilePoints = z.infer<typeof TilePointsSchema>;
export type JeopardyTile = z.infer<typeof JeopardyTileSchema>;
export type JeopardyCategory = z.infer<typeof JeopardyCategorySchema>;
export type JeopardyEngineDeck = z.infer<typeof JeopardyEngineSchema>;
export type TouchSortEngineDeck = z.infer<typeof TouchSortEngineSchema>;
export type EscapeLockEngineDeck = z.infer<typeof EscapeLockEngineSchema>;
export type FourCornersEngineDeck = z.infer<typeof FourCornersEngineSchema>;
export type VocabMatchEngineDeck = z.infer<typeof VocabMatchEngineSchema>;
export type StepExplorerEngineDeck = z.infer<typeof StepExplorerEngineSchema>;
export type InteractiveDeck = z.infer<typeof InteractiveDeckSchema>;

export const GRADE_LEVELS: readonly GradeLevel[] = [
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
];

export const ENGINE_TYPES: readonly EngineType[] = [
  "jeopardy_battle",
  "touch_sort",
  "escape_lock",
  "four_corners",
  "vocab_match",
  "step_explorer",
];

export const ROUTINE_TAGS: readonly RoutineTag[] = [
  "Bell Ringer",
  "Test Prep",
  "Math Talk",
  "NGSS Lab",
  "Escape Room",
  "Writing & ELA",
  "Civics Debate",
  "ELL Support",
  "SEL & Exit Ticket",
];

export function getRoutineTagLabel(tag: RoutineTag, lang: "en" | "zh"): string {
  if (lang === "en") {
    return tag;
  }
  switch (tag) {
    case "Bell Ringer":
      return "课前热身";
    case "Test Prep":
      return "考前复习";
    case "Math Talk":
      return "数学思辨";
    case "NGSS Lab":
      return "NGSS 探究";
    case "Escape Room":
      return "密室闯关";
    case "Writing & ELA":
      return "阅读与写作";
    case "Civics Debate":
      return "公民辩论";
    case "ELL Support":
      return "双语支持";
    case "SEL & Exit Ticket":
      return "SEL 与小结";
  }
}

export function getEngineLabel(engineType: EngineType, lang: "en" | "zh"): string {
  if (lang === "zh") {
    switch (engineType) {
      case "jeopardy_battle":
        return "分组抢答矩阵";
      case "touch_sort":
        return "触屏分类/时间轴";
      case "escape_lock":
        return "密码箱闯关";
      case "four_corners":
        return "四角辩论屏";
      case "vocab_match":
        return "配对消除赛";
      case "step_explorer":
        return "分步讲解/流程图";
    }
  }
  switch (engineType) {
    case "jeopardy_battle":
      return "Battle Grid";
    case "touch_sort":
      return "Touch Sort / Timeline";
    case "escape_lock":
      return "Escape Lock";
    case "four_corners":
      return "Four Corners";
    case "vocab_match":
      return "Vocab Match";
    case "step_explorer":
      return "Step Explorer";
  }
}

export function getDeckPageCountLabel(deck: InteractiveDeck, lang: "en" | "zh"): string {
  switch (deck.engineType) {
    case "jeopardy_battle": {
      const count = deck.categories.reduce((sum, cat) => sum + cat.tiles.length, 0);
      return lang === "zh" ? `${count} 题` : `${count} clues`;
    }
    case "touch_sort":
      return lang === "zh"
        ? `${deck.items.length} 张卡片`
        : `${deck.items.length} cards`;
    case "escape_lock":
      return lang === "zh" ? `${deck.stages.length} 道关卡` : `${deck.stages.length} locks`;
    case "four_corners":
      return lang === "zh" ? `${deck.rounds.length} 轮议题` : `${deck.rounds.length} rounds`;
    case "vocab_match":
      return lang === "zh" ? `${deck.pairs.length} 组配对` : `${deck.pairs.length} pairs`;
    case "step_explorer":
      return lang === "zh" ? `${deck.steps.length} 步讲解` : `${deck.steps.length} steps`;
  }
}
