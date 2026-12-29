import { z } from "zod";

export const AuthProviderSchema = z.enum(["google_sso", "email_magic"]);
export const DisplayModeSchema = z.enum(["whiteboard_16_9", "chromebook_13"]);

export const TeacherAccountSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(60),
  email: z.string().email(),
  schoolDomain: z.string().min(1).max(80),
  provider: AuthProviderSchema,
  scopes: z.array(z.string()),
  signedInAt: z.string().min(1),
  isDemo: z.boolean().optional(),
});

export const TeacherAuthStateSchema = z.object({
  version: z.literal(1),
  teacher: TeacherAccountSchema.nullable(),
  displayMode: DisplayModeSchema,
});

export type AuthProvider = z.infer<typeof AuthProviderSchema>;
export type DisplayMode = z.infer<typeof DisplayModeSchema>;
export type TeacherAccount = z.infer<typeof TeacherAccountSchema>;
export type TeacherAuthState = z.infer<typeof TeacherAuthStateSchema>;

export const TEACHER_AUTH_STORAGE_KEY = "classspark_teacher_auth_v1";

export interface DemoGoogleProfile {
  name: string;
  email: string;
  roleEn: string;
  roleZh: string;
}

export const DEMO_GOOGLE_ACCOUNTS: readonly DemoGoogleProfile[] = [
  {
    name: "Ms. Rachel Carter",
    email: "r.carter@oakridge-usd.org",
    roleEn: "5th Grade Science & Math · Oakridge USD",
    roleZh: "5 年级科学/数学 · Oakridge 学区",
  },
  {
    name: "Mr. David Kim",
    email: "d.kim@lincoln-ms.edu",
    roleEn: "7th Grade ELA & Social Studies · Lincoln MS",
    roleZh: "7 年级阅读/社科 · Lincoln 初中",
  },
];

export function extractDomainFromEmail(email: string): string {
  const parts = email.trim().toLowerCase().split("@");
  return parts[1] && parts[1].length > 0 ? parts[1] : "school.edu";
}

export function getTeacherInitials(name: string): string {
  const cleaned = name
    .replace(/^(?:Ms\.|Mr\.|Mrs\.|Dr\.|Mx\.)\s+/i, "")
    .trim();
  const parts = cleaned.split(/\s+/).filter((p) => p.length > 0);
  if (parts.length === 0) {
    return "T";
  }
  const first = parts[0]?.charAt(0).toUpperCase() ?? "T";
  const last =
    parts.length > 1 ? parts[parts.length - 1]?.charAt(0).toUpperCase() ?? "" : "";
  return `${first}${last}`;
}
