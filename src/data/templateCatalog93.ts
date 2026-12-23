import {
  InteractiveDeckSchema,
  type EngineType,
  type InteractiveDeck,
} from "../schemas/deckSchema";
import { createFreshDemoDecks } from "./demoDecks";
import {
  ELA_TEMPLATES,
  MATH_TEMPLATES,
  SCIENCE_TEMPLATES,
} from "./catalog/scienceTemplates";
import {
  ESL_TEMPLATES,
  SEL_AND_ROUTINES_TEMPLATES,
  SOCIAL_TEMPLATES,
} from "./catalog/socialEslSelTemplates";

export interface TemplateSubjectMeta {
  key: string;
  labelEn: string;
  labelZh: string;
  dot: string;
  tipEn: string;
  tipZh: string;
}

export const TEMPLATE_SUBJECTS: readonly TemplateSubjectMeta[] = [
  {
    key: "Science",
    labelEn: "Science",
    labelZh: "科学 (NGSS)",
    dot: "bg-emerald-500",
    tipEn: "NGSS phenomenon warm-ups, CER lab builders, variables sorts & state test boards.",
    tipZh: "对齐 NGSS：现象导入 Notice & Wonder、CER 论证实验、变量分类与考前抢答。",
  },
  {
    key: "Math",
    labelEn: "Math",
    labelZh: "数学 (CCSS)",
    dot: "bg-indigo-500",
    tipEn: "WODB, Number Talks, Error Analysis, CUBES, Tape Diagrams & Escape Rooms.",
    tipZh: "对齐北美高频套路：WODB 找不同、Number Talks、错题诊断、CUBES、条形图与密室。",
  },
  {
    key: "ELA",
    labelEn: "ELA",
    labelZh: "阅读写作",
    dot: "bg-rose-500",
    tipEn: "RACES constructed responses, Notice & Note signposts, close reading & Mentor Sentences.",
    tipZh: "北美阅读写作经典：RACES 简答、Notice & Note 路标、三遍精读与范句修改。",
  },
  {
    key: "Social Studies",
    labelEn: "Social Studies",
    labelZh: "社会历史",
    dot: "bg-amber-500",
    tipEn: "iCivics branches, Bill of Rights, primary sources, timelines & civic debates.",
    tipZh: "对齐 iCivics / C3：三权分立、权利法案、一手史料辨析、历史时间轴与公民辩论。",
  },
  {
    key: "ESL",
    labelEn: "ESL / ELL",
    labelZh: "双语/ESL",
    dot: "bg-teal-500",
    tipEn: "True cognates vs. false friends, Tier 2 test verbs, WIDA sentence frames & bilingual matches.",
    tipZh: "对齐 WIDA：西英同源词/假朋友、考试核心动词、口语句式与多语翻牌配对。",
  },
  {
    key: "SEL & Routines",
    labelEn: "SEL & Routines",
    labelZh: "SEL 与课堂常规",
    dot: "bg-slate-900",
    tipEn: "Pear-style Mood Meter check-ins, 3-2-1 exit tickets, station timers & growth mindset.",
    tipZh: "借鉴 Pear Deck / CASEL：情绪晴雨表、3-2-1 出门条、小组轮转与成长型思维。",
  },
];

const ENGINE_SHOWCASE_ORDER: readonly EngineType[] = [
  "step_explorer",
  "touch_sort",
  "escape_lock",
  "four_corners",
  "vocab_match",
  "jeopardy_battle",
];

const LEAD_TEMPLATE_BY_ENGINE: Readonly<Record<EngineType, string>> = {
  step_explorer: "na-sci-cer-lab",
  touch_sort: "demo-sort-matter",
  escape_lock: "demo-escape-fractions",
  four_corners: "na-sel-mood-meter",
  vocab_match: "demo-vocab-esl",
  jeopardy_battle: "demo-ecosystems",
};

function interleaveByEngine(decks: readonly InteractiveDeck[]): InteractiveDeck[] {
  const buckets = new Map<EngineType, InteractiveDeck[]>();
  for (const engine of ENGINE_SHOWCASE_ORDER) {
    buckets.set(engine, []);
  }

  for (const deck of decks) {
    const bucket = buckets.get(deck.engineType);
    if (bucket !== undefined) {
      bucket.push(deck);
    }
  }

  for (const engine of ENGINE_SHOWCASE_ORDER) {
    const bucket = buckets.get(engine);
    if (bucket === undefined) {
      continue;
    }
    const leadId = LEAD_TEMPLATE_BY_ENGINE[engine];
    const leadIndex = bucket.findIndex((item) => item.id === leadId);
    if (leadIndex > 0) {
      const [lead] = bucket.splice(leadIndex, 1);
      if (lead !== undefined) {
        bucket.unshift(lead);
      }
    }
  }

  const interleaved: InteractiveDeck[] = [];
  let remaining = true;
  let round = 0;

  while (remaining) {
    remaining = false;
    for (const engine of ENGINE_SHOWCASE_ORDER) {
      const bucket = buckets.get(engine);
      const item = bucket?.[round];
      if (item !== undefined) {
        interleaved.push(item);
        remaining = true;
      }
    }
    round += 1;
  }

  return interleaved;
}

let cachedAll93: InteractiveDeck[] | null = null;

/** Returns all 93 North American Grade 3–8 Zod-validated curriculum templates. */
export function getAll93Templates(): InteractiveDeck[] {
  if (cachedAll93 !== null) {
    return cachedAll93;
  }
  const flagship = createFreshDemoDecks();
  const combined: readonly InteractiveDeck[] = [
    ...flagship,
    ...SCIENCE_TEMPLATES,
    ...MATH_TEMPLATES,
    ...ELA_TEMPLATES,
    ...SOCIAL_TEMPLATES,
    ...ESL_TEMPLATES,
    ...SEL_AND_ROUTINES_TEMPLATES,
  ];

  const validated: InteractiveDeck[] = [];
  const seen = new Set<string>();
  for (const item of combined) {
    if (seen.has(item.id)) {
      continue;
    }
    const parsed = InteractiveDeckSchema.safeParse(item);
    if (parsed.success) {
      seen.add(parsed.data.id);
      validated.push(parsed.data);
    }
  }
  cachedAll93 = interleaveByEngine(validated);
  return cachedAll93;
}

export function getTemplateById(id: string): InteractiveDeck | undefined {
  return getAll93Templates().find((deck) => deck.id === id);
}
