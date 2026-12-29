import { z } from "zod";
import { InteractiveDeckSchema } from "./deckSchema";

export const TeamColorSchema = z.enum([
  "indigo",
  "emerald",
  "amber",
  "rose",
  "cyan",
  "violet",
]);

export const TeamSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(24),
  color: TeamColorSchema,
  score: z.number().int(),
});

export const RosterStateSchema = z.object({
  names: z.array(z.string().min(1).max(32)),
  pickedNames: z.array(z.string()),
  noRepeat: z.boolean(),
});

export const GeneratorModeSchema = z.enum(["demo", "proxy", "byok"]);

export const ByokConfigSchema = z.object({
  mode: GeneratorModeSchema,
  baseUrl: z.string(),
  apiKey: z.string(),
  model: z.string(),
  useCorsProxy: z.boolean().default(true),
});

export const ActiveSessionSchema = z.object({
  deckId: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const PersistedAppStateSchema = z.object({
  version: z.literal(1),
  decks: z.array(InteractiveDeckSchema),
  teams: z.array(TeamSchema).min(2).max(6),
  roster: RosterStateSchema,
  soundMuted: z.boolean(),
  byokConfig: ByokConfigSchema,
  activeSession: ActiveSessionSchema.nullable(),
});

export type TeamColor = z.infer<typeof TeamColorSchema>;
export type Team = z.infer<typeof TeamSchema>;
export type RosterState = z.infer<typeof RosterStateSchema>;
export type GeneratorMode = z.infer<typeof GeneratorModeSchema>;
export type ByokConfig = z.infer<typeof ByokConfigSchema>;
export type ActiveSession = z.infer<typeof ActiveSessionSchema>;
export type PersistedAppState = z.infer<typeof PersistedAppStateSchema>;

export const TEAM_COLORS: readonly TeamColor[] = [
  "indigo",
  "emerald",
  "amber",
  "rose",
  "cyan",
  "violet",
];
