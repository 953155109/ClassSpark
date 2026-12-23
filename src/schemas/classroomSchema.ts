import { z } from "zod";
import { TeamColorSchema } from "./appSchema";

export const StudentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(32),
  color: TeamColorSchema,
});

export const ClassroomSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(40),
  rows: z.number().int().min(1).max(6),
  cols: z.number().int().min(2).max(8),
  students: z.array(StudentSchema).max(60),
  /** "row-col" -> studentId */
  seats: z.record(z.string(), z.string()),
  /** studentId -> positive star count (never a ranking, never a grade) */
  stars: z.record(z.string(), z.number().int().min(0)),
});

export const ClassroomStateSchema = z.object({
  version: z.literal(1),
  classes: z.array(ClassroomSchema).min(1).max(12),
  activeClassId: z.string().min(1),
  showStars: z.boolean(),
});

export type Student = z.infer<typeof StudentSchema>;
export type Classroom = z.infer<typeof ClassroomSchema>;
export type ClassroomState = z.infer<typeof ClassroomStateSchema>;
