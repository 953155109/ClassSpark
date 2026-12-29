import { ShieldCheck, Sparkles, Wand2, X } from "lucide-react";
import { useT } from "../../i18n/useT";
import { GeneratorModeSchema, type GeneratorMode } from "../../schemas/appSchema";
import {
  ENGINE_TYPES,
  GRADE_LEVELS,
  GradeLevelSchema,
  getEngineLabel,
  type EngineType,
  type GradeLevel,
} from "../../schemas/deckSchema";

export interface AiGeneratorPanelProps {
  engineType: EngineType;
  gradeLevel: GradeLevel;
  topicOrPassage: string;
  standardCode: string;
  mode: GeneratorMode;
  isGenerating: boolean;
  onChangeEngine: (engine: EngineType) => void;
  onChangeGrade: (grade: GradeLevel) => void;
  onChangeTopic: (value: string) => void;
  onChangeStandard: (value: string) => void;
  onChangeMode: (mode: GeneratorMode) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function AiGeneratorPanel({
  engineType,
  gradeLevel,
  topicOrPassage,
  standardCode,
  mode,
  isGenerating,
  onChangeEngine,
  onChangeGrade,
  onChangeTopic,
  onChangeStandard,
  onChangeMode,
  onSubmit,
  onClose,
}: AiGeneratorPanelProps) {
  const { t, lang } = useT();

  return (
    <section className="mt-5 rounded-3xl border border-indigo-200 bg-white p-6 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Wand2 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {t(
                "AI Courseware Generator (Structured JSON + Zod)",
                "AI 互动课件生成器（结构化 JSON + Zod）",
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {t(
                "Pick any of the 6 engines and paste your lesson — zero raw HTML crashes.",
                "选择 6 大引擎之一并粘贴课文，严格校验绝不白屏。",
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => {
                const parsed = GeneratorModeSchema.safeParse("demo");
                if (parsed.success) onChangeMode(parsed.data);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                mode === "demo" ? "bg-indigo-600 text-white" : "text-slate-600"
              }`}
            >
              {t("Demo Mode", "Demo 免 Key")}
            </button>
            <button
              type="button"
              onClick={() => {
                const parsed = GeneratorModeSchema.safeParse("proxy");
                if (parsed.success) onChangeMode(parsed.data);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                mode === "proxy" ? "bg-emerald-600 text-white" : "text-slate-600"
              }`}
            >
              {t("Server AI", "服务端 AI")}
            </button>
            <button
              type="button"
              onClick={() => {
                const parsed = GeneratorModeSchema.safeParse("byok");
                if (parsed.success) onChangeMode(parsed.data);
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                mode === "byok" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              {t("BYOK API", "自带 API")}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close generator", "收起生成器")}
            className="rounded-full p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="mt-5 grid gap-5 lg:grid-cols-12"
      >
        <div className="space-y-3 lg:col-span-5">
          <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">
            {t("1. Pick an Interactive Engine", "1. 选择互动引擎")}
          </span>
          <div className="grid grid-cols-2 gap-2">
            {ENGINE_TYPES.map((type) => {
              const active = engineType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onChangeEngine(type)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                    active
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                      : "border-stone-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                  }`}
                >
                  {getEngineLabel(type, lang)}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                {t("Grade", "年级")}
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => {
                  const parsed = GradeLevelSchema.safeParse(e.target.value);
                  if (parsed.success) onChangeGrade(parsed.data);
                }}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {lang === "zh" ? g.replace("Grade ", "") + " 年级" : g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                {t("Standard", "课标（选填）")}
              </label>
              <input
                type="text"
                maxLength={40}
                value={standardCode}
                onChange={(e) => onChangeStandard(e.target.value)}
                placeholder="NGSS 5-LS2-1"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-7">
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
            {t("2. Topic or Lesson Passage", "2. 输入主题或粘贴课文")}
          </label>
          <textarea
            rows={4}
            value={topicOrPassage}
            onChange={(e) => onChangeTopic(e.target.value)}
            placeholder={t(
              "Paste a topic, vocabulary list, or lesson paragraph...",
              "粘贴主题、词汇表或课文段落...",
            )}
            className="flex-1 rounded-2xl border border-stone-300 px-4 py-3 text-sm leading-relaxed focus:border-indigo-500"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              {t(
                "Zero-PII: Never paste student names or emails.",
                "零隐私：请勿粘贴学生姓名或邮箱。",
              )}
            </span>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {isGenerating
                ? t("Generating...", "生成中...")
                : t("Generate Interactive Deck", "立即生成互动课件")}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
