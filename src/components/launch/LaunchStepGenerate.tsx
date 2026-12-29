import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { GeneratorSkeleton } from "../GeneratorSkeleton";
import type { GenerationError } from "../../hooks/useDeckGenerator";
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
import { scrubPromptPii } from "../../utils/piiGuard";
import { playClick } from "../../utils/soundEngine";
import { STANDARD_PRESETS, type StandardPreset } from "./launchPresets";

export interface LaunchStepGenerateProps {
  engineType: EngineType;
  gradeLevel: GradeLevel;
  standardCode: string;
  topicOrPassage: string;
  mode: GeneratorMode;
  soundMuted: boolean;
  isGenerating: boolean;
  genStepIndex: number;
  genStepLabel: string;
  genError: GenerationError | null;
  onChangeEngine: (engine: EngineType) => void;
  onChangeGrade: (grade: GradeLevel) => void;
  onChangeStandard: (code: string) => void;
  onChangeTopic: (topic: string) => void;
  onChangeMode: (mode: GeneratorMode) => void;
  onClearError: () => void;
  onGenerate: (overrideMode?: GeneratorMode) => void;
  onBack: () => void;
}

export function LaunchStepGenerate({
  engineType,
  gradeLevel,
  standardCode,
  topicOrPassage,
  mode,
  soundMuted,
  isGenerating,
  genStepIndex,
  genStepLabel,
  genError,
  onChangeEngine,
  onChangeGrade,
  onChangeStandard,
  onChangeTopic,
  onChangeMode,
  onClearError,
  onGenerate,
  onBack,
}: LaunchStepGenerateProps) {
  const { t, lang } = useT();

  const applyPreset = (preset: StandardPreset) => {
    playClick(soundMuted);
    onChangeGrade(preset.grade);
    onChangeStandard(preset.standardCode);
    onChangeEngine(preset.engineType);
    onChangeTopic(preset.topic);
    onClearError();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            {t("Step 3 · Align Standard & Generate", "第 3 步 · 对齐课标并 AI 生成")}
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            {t(
              "Pick a US Standard (CCSS / NGSS) or Paste Your Topic",
              "选择美国课标（CCSS / NGSS）或粘贴课文",
            )}
          </h2>
        </div>

        <div className="inline-flex rounded-full bg-slate-100 p-1 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => {
              const parsed = GeneratorModeSchema.safeParse("demo");
              if (parsed.success) onChangeMode(parsed.data);
            }}
            className={`rounded-full px-3 py-1 transition ${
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
            className={`rounded-full px-3 py-1 transition ${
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
            className={`rounded-full px-3 py-1 transition ${
              mode === "byok" ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            {t("BYOK API", "自带 API")}
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
          {t("Quick-Fill US Standards", "一键填入美国高频课标")}
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {STANDARD_PRESETS.map((preset) => {
            const active =
              standardCode === preset.standardCode &&
              engineType === preset.engineType;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-500/40"
                    : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white"
                }`}
              >
                <span className="inline-block rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                  {preset.badge}
                </span>
                <p className="mt-1 text-xs font-extrabold text-slate-900">
                  {lang === "zh" ? preset.labelZh : preset.labelEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
            {t("Grade Level", "年级")}
          </label>
          <select
            value={gradeLevel}
            onChange={(e) => {
              const parsed = GradeLevelSchema.safeParse(e.target.value);
              if (parsed.success) onChangeGrade(parsed.data);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold"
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
            {t("Standard Code (CCSS / NGSS)", "课标代码")}
          </label>
          <input
            type="text"
            maxLength={40}
            value={standardCode}
            onChange={(e) => onChangeStandard(e.target.value)}
            placeholder="NGSS 5-LS2-1"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm"
          />
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
          {t("Interactive Game Engine", "选择互动游戏引擎")}
        </span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ENGINE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onChangeEngine(type)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                engineType === type
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
              }`}
            >
              {getEngineLabel(type, lang)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
          {t("Topic or Lesson Passage", "课程主题或课文")}
        </label>
        <textarea
          rows={3}
          value={topicOrPassage}
          onChange={(e) => onChangeTopic(e.target.value)}
          className="w-full rounded-2xl border border-slate-300 px-4 py-2.5 text-sm focus:border-indigo-500"
        />
      </div>

      {isGenerating ? (
        <GeneratorSkeleton
          currentStepIndex={genStepIndex}
          currentStepLabel={genStepLabel}
        />
      ) : null}

      {!isGenerating && genError !== null ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-950"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-bold">{genError.message}</p>
              {genError.details ? (
                <p className="mt-1 text-xs text-rose-800">{genError.details}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                {genError.isPiiBlock ? (
                  <button
                    type="button"
                    onClick={() => {
                      onChangeTopic(scrubPromptPii(topicOrPassage));
                      onClearError();
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t("Scrub PII & Retry", "自动脱敏并重试")}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onGenerate()}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <RefreshCw className="h-3 w-3" />
                  {t("Retry", "重试")}
                </button>
                <button
                  type="button"
                  onClick={() => onGenerate("demo")}
                  className="rounded-full border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-800"
                >
                  {t("Use Demo Mode", "切换 Demo 模式")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Back", "上一步")}
        </button>
        <button
          type="button"
          disabled={isGenerating}
          onClick={() => onGenerate()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          {isGenerating
            ? t("Generating...", "正在生成...")
            : t("Generate Live Game (30s)", "30 秒生成互动游戏")}
        </button>
      </div>
    </div>
  );
}
