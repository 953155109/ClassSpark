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

import {
  TEMPLATE_SUBJECTS,
  type TemplateSubjectMeta,
} from "./templateSubjects";

export { TEMPLATE_SUBJECTS, type TemplateSubjectMeta };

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
