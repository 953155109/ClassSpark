import { create } from "zustand";
import { z } from "zod";
import { loadValidatedStorage, saveStorage } from "../utils/storage";

export const LangSchema = z.enum(["en", "zh"]);
export type Lang = z.infer<typeof LangSchema>;

const LANG_STORAGE_KEY = "classspark_lang_v1";

function applyDocumentLang(lang: Lang): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title =
    lang === "zh"
      ? "ClassSpark — 面向 3–8 年级的 AI 课堂白板游戏"
      : "ClassSpark — AI Live Whiteboard Games for Grade 3–8";
}

function loadInitialLang(): Lang {
  const loaded = loadValidatedStorage(LANG_STORAGE_KEY, LangSchema);
  return loaded.status === "ok" ? loaded.data : "en";
}

const initialLang = loadInitialLang();
applyDocumentLang(initialLang);

interface LangStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export const useLangStore = create<LangStore>((set) => ({
  lang: initialLang,
  setLang: (lang) => {
    saveStorage(LANG_STORAGE_KEY, lang);
    applyDocumentLang(lang);
    set({ lang });
  },
}));

/** Non-hook access for utilities (generators, validators). */
export function getLang(): Lang {
  return useLangStore.getState().lang;
}

export function pick(en: string, zh: string): string {
  return getLang() === "zh" ? zh : en;
}

/** React hook: `t(english, chinese)` returns the string for the active language. */
export function useT(): { lang: Lang; t: (en: string, zh: string) => string } {
  const lang = useLangStore((state) => state.lang);
  const t = (en: string, zh: string): string => (lang === "zh" ? zh : en);
  return { lang, t };
}
