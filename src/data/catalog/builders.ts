import type {
  GradeLevel,
  InteractiveDeck,
  RoutineTag,
  TilePoints,
} from "../../schemas/deckSchema";

const ORDERED_POINTS: readonly TilePoints[] = [100, 200, 300, 400];

export interface StepSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  overview: string;
  steps: readonly [
    readonly [string, string, string],
    readonly [string, string, string],
    readonly [string, string, string],
    readonly [string, string, string],
  ];
  quiz: readonly [string, readonly [string, string, string, string], number, string];
}

export function makeStepDeck(seed: StepSeed): InteractiveDeck {
  return {
    id: seed.id,
    engineType: "step_explorer",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    objectives: [seed.steps[0][0], seed.steps[1][0], seed.steps[3][0]],
    createdAt: "2026-02-10T12:00:00.000Z",
    overview: seed.overview,
    steps: seed.steps.map((s, idx) => ({
      id: `${seed.id}-s${idx + 1}`,
      heading: s[0],
      detail: s[1],
      formulaOrExample: s[2],
      keyTakeaway: idx === 3 ? "Use this anchor on today's exit check!" : undefined,
    })),
    quickCheck: {
      question: seed.quiz[0],
      options: [seed.quiz[1][0], seed.quiz[1][1], seed.quiz[1][2], seed.quiz[1][3]],
      correctIndex: seed.quiz[2],
      explanation: seed.quiz[3],
    },
  };
}

export interface VocabSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  subtitle: string;
  pairs: readonly (readonly [string, string])[];
}

export function makeVocabDeck(seed: VocabSeed): InteractiveDeck {
  return {
    id: seed.id,
    engineType: "vocab_match",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    subtitle: seed.subtitle,
    objectives: [
      `Pair ${seed.pairs.length} core concepts aloud`,
      "Beat your team's fewest-moves record",
      "Explain each connection with evidence",
    ],
    createdAt: "2026-02-11T12:00:00.000Z",
    pairs: seed.pairs.map((p, idx) => ({
      id: `${seed.id}-p${idx + 1}`,
      term: p[0],
      match: p[1],
    })),
  };
}

export interface SortSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  prompt: string;
  buckets: readonly [readonly [string, string], readonly [string, string]];
  items: readonly (readonly [string, 0 | 1, string])[];
}

export function makeSortDeck(seed: SortSeed): InteractiveDeck {
  return {
    id: seed.id,
    engineType: "touch_sort",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    sortMode: "buckets",
    prompt: seed.prompt,
    objectives: [
      `Sort ${seed.items.length} cards on the whiteboard`,
      "Debate tricky cards before checking",
      "Score bonus points for 100% accuracy",
    ],
    createdAt: "2026-02-12T12:00:00.000Z",
    buckets: [
      { id: seed.buckets[0][0], label: seed.buckets[0][1], accent: "indigo" },
      { id: seed.buckets[1][0], label: seed.buckets[1][1], accent: "emerald" },
    ],
    items: seed.items.map((item, idx) => ({
      id: `${seed.id}-i${idx + 1}`,
      text: item[0],
      correctBucketId: seed.buckets[item[1]][0],
      explanation: item[2],
    })),
  };
}

export interface TimelineSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  prompt: string;
  events: readonly (readonly [string, string, string])[];
}

export function makeTimelineDeck(seed: TimelineSeed): InteractiveDeck {
  return {
    id: seed.id,
    engineType: "touch_sort",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    sortMode: "timeline",
    prompt: seed.prompt,
    objectives: [
      `Sequence ${seed.events.length} milestones in order`,
      "Discuss cause-and-effect links",
      "Reveal dates after checking",
    ],
    createdAt: "2026-02-12T12:00:00.000Z",
    buckets: [
      { id: "tl-main", label: "Chronological Order", accent: "amber" },
      { id: "tl-ref", label: "Reference", accent: "indigo" },
    ],
    items: seed.events.map((ev, idx) => ({
      id: `${seed.id}-ev${idx + 1}`,
      text: ev[0],
      correctBucketId: "tl-main",
      orderIndex: idx,
      yearLabel: ev[1],
      explanation: ev[2],
    })),
  };
}

export interface DebateSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  prompt: string;
  context: string;
  cornerLabels?: readonly [string, string, string, string];
  stances: readonly [string, string, string, string];
  stems: readonly string[];
}

export function makeDebateDeck(seed: DebateSeed): InteractiveDeck {
  const accents = ["emerald", "indigo", "amber", "rose"] as const;
  const labels = seed.cornerLabels ?? (["Corner A", "Corner B", "Corner C", "Corner D"] as const);
  return {
    id: seed.id,
    engineType: "four_corners",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    objectives: [
      "Take a stand & explain with reasoning",
      "Use academic sentence stems aloud",
      "Reconsider after hearing peers",
    ],
    createdAt: "2026-02-13T12:00:00.000Z",
    rounds: [
      {
        id: `${seed.id}-r1`,
        prompt: seed.prompt,
        context: seed.context,
        corners: [0, 1, 2, 3].map((i) => ({
          id: `${seed.id}-c${i + 1}`,
          label: labels[i] ?? "Corner",
          stance: seed.stances[i] ?? "",
          accent: accents[i] ?? "indigo",
        })),
        sentenceStems: [...seed.stems],
      },
    ],
  };
}

export interface EscapeSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  intro: string;
  victory: string;
  stages: readonly [
    readonly [string, string, string, readonly [string, string, string, string], number, string],
    readonly [string, string, string, readonly [string, string, string, string], number, string],
    readonly [string, string, string, readonly [string, string, string, string], number, string],
    readonly [string, string, string, readonly [string, string, string, string], number, string],
  ];
}

export function makeEscapeDeck(seed: EscapeSeed): InteractiveDeck {
  return {
    id: seed.id,
    engineType: "escape_lock",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    storyIntro: seed.intro,
    victoryMessage: seed.victory,
    objectives: [
      "Solve all 4 vault locks as a team",
      "Defend your chosen digit before clicking",
      "Crack the final 4-digit passcode",
    ],
    createdAt: "2026-02-14T12:00:00.000Z",
    stages: seed.stages.map((s, idx) => ({
      id: `${seed.id}-st${idx + 1}`,
      digit: s[0],
      clueTitle: `Lock ${idx + 1} · ${s[1]}`,
      question: s[2],
      options: [s[3][0], s[3][1], s[3][2], s[3][3]],
      correctIndex: s[4],
      explanation: s[5],
    })),
  };
}

export interface BattleGridCategorySeed {
  name: string;
  clues: readonly [
    readonly [string, string, string?],
    readonly [string, string, string?],
    readonly [string, string, string?],
    readonly [string, string, string?],
  ];
}

export interface BattleGridSeed {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  standard: string;
  routineTag: RoutineTag;
  objectives: readonly string[];
  categories: readonly [
    BattleGridCategorySeed,
    BattleGridCategorySeed,
    BattleGridCategorySeed,
    BattleGridCategorySeed,
  ];
}

export function makeBattleGridDeck(seed: BattleGridSeed): InteractiveDeck {
  return {
    id: seed.id,
    engineType: "jeopardy_battle",
    title: seed.title,
    subject: seed.subject,
    gradeLevel: seed.grade,
    standardCode: seed.standard,
    routineTag: seed.routineTag,
    objectives: [...seed.objectives],
    createdAt: "2026-02-15T12:00:00.000Z",
    categories: seed.categories.map((cat, ci) => ({
      id: `${seed.id}-c${ci + 1}`,
      name: cat.name,
      tiles: cat.clues.map((clue, ti) => ({
        id: `${seed.id}-t${ci + 1}-${ti + 1}`,
        points: ORDERED_POINTS[ti] ?? 100,
        question: clue[0],
        answer: clue[1],
        hint: clue[2],
        isDailyDouble: (ci === 0 && ti === 3) || (ci === 2 && ti === 2),
        answered: false,
      })),
    })),
  };
}
