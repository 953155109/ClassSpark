import { create } from "zustand";
import {
  TEACHER_AUTH_STORAGE_KEY,
  TeacherAuthStateSchema,
  extractDomainFromEmail,
  type DisplayMode,
  type TeacherAccount,
  type TeacherAuthState,
} from "../schemas/authSchema";
import { loadValidatedStorage, saveStorage } from "../utils/storage";

function hydrate(): TeacherAuthState {
  const loaded = loadValidatedStorage(
    TEACHER_AUTH_STORAGE_KEY,
    TeacherAuthStateSchema,
  );
  if (loaded.status === "ok") {
    return loaded.data;
  }
  return {
    version: 1,
    teacher: null,
    displayMode: "whiteboard_16_9",
  };
}

const initial = hydrate();

export interface TeacherAuthStore {
  teacher: TeacherAccount | null;
  displayMode: DisplayMode;
  signInWithGoogle: (profile: {
    name: string;
    email: string;
    isDemo?: boolean;
  }) => void;
  signInWithEmail: (email: string, name?: string) => boolean;
  signOut: () => void;
  setDisplayMode: (mode: DisplayMode) => void;
}

export const useTeacherAuthStore = create<TeacherAuthStore>((set) => ({
  teacher: initial.teacher,
  displayMode: initial.displayMode,

  signInWithGoogle: (profile) =>
    set({
      teacher: {
        id: `teacher-g-${Date.now().toString(36)}`,
        name: profile.name.trim().slice(0, 60) || "Google Teacher",
        email: profile.email.trim().toLowerCase(),
        schoolDomain: extractDomainFromEmail(profile.email),
        provider: "google_sso",
        scopes: ["openid", "email", "profile"],
        signedInAt: new Date().toISOString(),
        isDemo: profile.isDemo ?? true,
      },
    }),

  signInWithEmail: (email, name) => {
    const cleanEmail = email.trim().toLowerCase();
    const emailPattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailPattern.test(cleanEmail)) {
      return false;
    }
    const localPart = cleanEmail.split("@")[0] ?? "Teacher";
    const derivedName =
      name && name.trim().length > 0
        ? name.trim().slice(0, 60)
        : localPart
            .replace(/[._-]+/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

    set({
      teacher: {
        id: `teacher-e-${Date.now().toString(36)}`,
        name: derivedName,
        email: cleanEmail,
        schoolDomain: extractDomainFromEmail(cleanEmail),
        provider: "email_magic",
        scopes: ["email"],
        signedInAt: new Date().toISOString(),
      },
    });
    return true;
  },

  signOut: () => set({ teacher: null }),

  setDisplayMode: (mode) => set({ displayMode: mode }),
}));

useTeacherAuthStore.subscribe((state) => {
  saveStorage(TEACHER_AUTH_STORAGE_KEY, {
    version: 1,
    teacher: state.teacher,
    displayMode: state.displayMode,
  });
});
