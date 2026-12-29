import { z } from "zod";
import type { EngineType, GradeLevel } from "../../schemas/deckSchema";

export const StepSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);
export type LaunchStep = z.infer<typeof StepSchema>;

export interface StandardPreset {
  id: string;
  badge: string;
  labelEn: string;
  labelZh: string;
  grade: GradeLevel;
  standardCode: string;
  engineType: EngineType;
  topic: string;
}

export const STANDARD_PRESETS: readonly StandardPreset[] = [
  {
    id: "preset-ecosystems",
    badge: "NGSS 5-LS2-1",
    labelEn: "Ecosystems & Food Webs",
    labelZh: "生态系统与食物网",
    grade: "Grade 5",
    standardCode: "NGSS 5-LS2-1",
    engineType: "jeopardy_battle",
    topic:
      "Ecosystems, producers, consumers, decomposers, and energy flow in food webs.",
  },
  {
    id: "preset-ratios",
    badge: "CCSS 6.RP.A.1",
    labelEn: "Ratios & Proportions",
    labelZh: "比与比例",
    grade: "Grade 6",
    standardCode: "CCSS 6.RP.A.1",
    engineType: "jeopardy_battle",
    topic:
      "Ratio language, equivalent ratios, unit rates, and real-world scaling.",
  },
  {
    id: "preset-fractions",
    badge: "CCSS 4.NF.A.1",
    labelEn: "Equivalent Fractions Escape",
    labelZh: "等值分数密室闯关",
    grade: "Grade 4",
    standardCode: "CCSS 4.NF.A.1",
    engineType: "escape_lock",
    topic:
      "Equivalent fractions, comparing denominators, and unlocking a 4-digit fraction vault.",
  },
  {
    id: "preset-matter",
    badge: "NGSS MS-PS1-2",
    labelEn: "Physical vs. Chemical Changes",
    labelZh: "物理与化学变化分类",
    grade: "Grade 6",
    standardCode: "NGSS MS-PS1-2",
    engineType: "touch_sort",
    topic:
      "Sort everyday lab and kitchen observations into physical vs. chemical changes.",
  },
  {
    id: "preset-races",
    badge: "CCSS 5.RL.1",
    labelEn: "Text Evidence (RACES)",
    labelZh: "阅读证据 RACES 写作",
    grade: "Grade 5",
    standardCode: "CCSS 5.RL.1",
    engineType: "step_explorer",
    topic:
      "Teach RACES constructed response: Restate, Answer, Cite evidence, Explain, and Summarize.",
  },
  {
    id: "preset-civics",
    badge: "C3 D2.Civ.2",
    labelEn: "US Constitution & Rights",
    labelZh: "美国宪法与公民辩论",
    grade: "Grade 7",
    standardCode: "C3 D2.Civ.2",
    engineType: "four_corners",
    topic:
      "Debate constitutional rights, checks and balances, and digital citizenship in middle school.",
  },
];

export const LAUNCH_STEP_LABELS: ReadonlyArray<{
  num: LaunchStep;
  en: string;
  zh: string;
}> = [
  { num: 1, en: "Get Started", zh: "选择体验方式" },
  { num: 2, en: "Class Roster", zh: "班级名单" },
  { num: 3, en: "Topic & Standard", zh: "主题与课标" },
  { num: 4, en: "Project & Play", zh: "全屏开玩" },
];
