import { Languages } from "lucide-react";
import { useLangStore } from "../i18n/useT";

interface LanguageSwitchProps {
  tone?: "light" | "dark";
  /** Hidden in top navbars by default so US K-12 teachers see a native English UI. */
  forceVisible?: boolean;
}

export function LanguageSwitch({
  tone = "light",
  forceVisible = false,
}: LanguageSwitchProps) {
  const lang = useLangStore((state) => state.lang);
  const setLang = useLangStore((state) => state.setLang);

  if (!forceVisible) {
    return null;
  }

  const isDark = tone === "dark";

  const buttonClass = (active: boolean): string =>
    `rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
      active
        ? "bg-indigo-600 text-white shadow-sm"
        : isDark
          ? "text-slate-300 hover:text-white"
          : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <div
      role="group"
      aria-label="Language / 语言"
      className={`inline-flex items-center gap-1 rounded-xl border p-1 ${
        isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"
      }`}
    >
      <Languages
        className={`ml-1 h-4 w-4 ${isDark ? "text-slate-400" : "text-slate-500"}`}
        aria-hidden="true"
      />
      <button
        type="button"
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
        className={buttonClass(lang === "en")}
      >
        EN
      </button>
      <button
        type="button"
        aria-pressed={lang === "zh"}
        onClick={() => setLang("zh")}
        className={buttonClass(lang === "zh")}
      >
        中文
      </button>
    </div>
  );
}
