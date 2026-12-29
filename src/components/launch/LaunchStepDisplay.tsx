import {
  CheckCircle2,
  Clock,
  Laptop,
  Maximize2,
  Monitor,
  Play,
  ShieldCheck,
  Users,
  Volume2,
} from "lucide-react";
import { useT } from "../../i18n/useT";
import type { DisplayMode } from "../../schemas/authSchema";
import { getEngineLabel, type InteractiveDeck } from "../../schemas/deckSchema";
import { playClick } from "../../utils/soundEngine";

export interface LaunchStepDisplayProps {
  deck: InteractiveDeck;
  syncedCount: number;
  displayMode: DisplayMode;
  soundMuted: boolean;
  onChangeDisplayMode: (mode: DisplayMode) => void;
  onLaunch: (mode: DisplayMode) => void;
  onGenerateAnother: () => void;
}

export function LaunchStepDisplay({
  deck,
  syncedCount,
  displayMode,
  soundMuted,
  onChangeDisplayMode,
  onLaunch,
  onGenerateAnother,
}: LaunchStepDisplayProps) {
  const { t, lang } = useT();

  return (
    <div className="space-y-6 text-center">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {t("Step 4 · Ready to Project!", "第 4 步 · 已就绪，全屏开玩！")}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {deck.title}
        </h2>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-800">
            {getEngineLabel(deck.engineType, lang)}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
            {deck.gradeLevel}
          </span>
          {deck.standardCode ? (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-emerald-800">
              {deck.standardCode}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 text-xs font-bold text-slate-700 sm:grid-cols-4">
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
          <Volume2 className="h-4 w-4 text-indigo-600" />
          {t("Offline SFX", "离线音效")}
        </div>
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
          <Users className="h-4 w-4 text-amber-600" />
          {syncedCount} {t("in Picker", "人点名器")}
        </div>
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
          <Clock className="h-4 w-4 text-emerald-600" />
          {t("Live Timer", "倒计时")}
        </div>
        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          {t("Zero-PII", "零隐私")}
        </div>
      </div>

      <div className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            playClick(soundMuted);
            onChangeDisplayMode("whiteboard_16_9");
          }}
          className={`rounded-2xl border-2 p-5 text-left transition ${
            displayMode === "whiteboard_16_9"
              ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20"
              : "border-slate-200 bg-white hover:border-indigo-300"
          }`}
        >
          <Monitor className="h-7 w-7 text-indigo-600" />
          <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
            {t("16:9 Classroom Whiteboard", "16:9 教室白板模式")}
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            {t(
              "Extra-large fonts & wide spacing built for SMART Boards and Promethean panels.",
              "大字号高对比度，专为 SMART 白板与教室投影大屏优化。",
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            playClick(soundMuted);
            onChangeDisplayMode("chromebook_13");
          }}
          className={`rounded-2xl border-2 p-5 text-left transition ${
            displayMode === "chromebook_13"
              ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
              : "border-slate-200 bg-white hover:border-emerald-300"
          }`}
        >
          <Laptop className="h-7 w-7 text-emerald-600" />
          <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
            {t("13\" Chromebook Mode", "13 寸 Chromebook 模式")}
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            {t(
              "Compact spacing tuned for 1366×768 screens so the entire board & dock fit with zero scroll.",
              "紧凑布局适配 1366×768 屏幕，整张棋盘与底部工具条一屏显示不滚动。",
            )}
          </p>
        </button>
      </div>

      <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={() => onLaunch(displayMode)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500"
        >
          {displayMode === "whiteboard_16_9" ? (
            <Maximize2 className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 fill-white" />
          )}
          {displayMode === "whiteboard_16_9"
            ? t("Launch Fullscreen Whiteboard & Play!", "全屏投到教室白板开玩！")
            : t("Launch 13\" Chromebook View & Play!", "以 13 寸 Chromebook 视图开玩！")}
        </button>
        <button
          type="button"
          onClick={onGenerateAnother}
          className="rounded-xl border border-slate-300 px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          {t("Generate Another", "再生成一份")}
        </button>
      </div>
    </div>
  );
}
