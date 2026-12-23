import { z } from "zod";

export const GradeLevelSchema = z.enum([
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
]);

export const TilePointsSchema = z.union([
  z.literal(100),
  z.literal(200),
  z.literal(300),
  z.literal(400),
]);

const EXPECTED_POINTS: readonly number[] = [100, 200, 300, 400];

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
  id: z.string().min(1),
  engineType: z.literal("jeopardy_battle"),
  title: z.string().min(2).max(100),
  gradeLevel: GradeLevelSchema,
  standardCode: z.string().max(40).optional(),
  subject: z.string().max(40).optional(),
  createdAt: z.string().min(1),
  categories: z.array(JeopardyCategorySchema).length(4),
});

export const InteractiveDeckSchema = z.discriminatedUnion("engineType", [
  JeopardyEngineSchema,
]);

export type GradeLevel = z.infer<typeof GradeLevelSchema>;
export type TilePoints = z.infer<typeof TilePointsSchema>;
export type JeopardyTile = z.infer<typeof JeopardyTileSchema>;
export type JeopardyCategory = z.infer<typeof JeopardyCategorySchema>;
export type JeopardyEngineDeck = z.infer<typeof JeopardyEngineSchema>;
export type InteractiveDeck = z.infer<typeof InteractiveDeckSchema>;

export const GRADE_LEVELS: readonly GradeLevel[] = [
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
];
