import {
  Clock,
  FlipVertical2,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings2,
  Shuffle,
  Trash2,
  UserPlus,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { LanguageSwitch } from "../LanguageSwitch";
import { TIMER_PRESETS, formatClock } from "../../hooks/useClassroomTimer";
import { useT } from "../../i18n/useT";
import type { Classroom } from "../../schemas/classroomSchema";
import { playClick } from "../../utils/soundEngine";

export interface ClassroomTopBarProps {
  classes: readonly Classroom[];
  activeClass: Classroom;
  soundMuted: boolean;
  isSpotlighting: boolean;
  occupiedCount: number;
  settingsOpen: boolean;
  timerOpen: boolean;
  teacherView: boolean;
  zoomScale: number | null;
  isFullscreen: boolean;
  timerPreset: number;
  secondsLeft: number;
  timerRunning: boolean;
  timerFinished: boolean;
  timerDisplay: string | null;
  onSelectClass: (id: string) => void;
  onOpenNewClass: () => void;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  onUpdateLayout: (rows: number, cols: number) => void;
  onOpenAddStudents: () => void;
  onSyncRoster: () => void;
  onDeleteClass: (id: string) => void;
  onSpotlight: () => void;
  onToggleTimer: () => void;
  onSelectTimerPreset: (seconds: number) => void;
  onToggleTimerRunning: () => void;
  onResetTimer: () => void;
  onToggleTeacherView: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onZoomIn: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

export function ClassroomTopBar({
  classes,
  activeClass,
  soundMuted,
  isSpotlighting,
  occupiedCount,
  settingsOpen,
  timerOpen,
  teacherView,
  zoomScale,
  isFullscreen,
  timerPreset,
  secondsLeft,
  timerRunning,
  timerFinished,
  timerDisplay,
  onSelectClass,
  onOpenNewClass,
  onToggleSettings,
  onCloseSettings,
  onUpdateLayout,
  onOpenAddStudents,
  onSyncRoster,
  onDeleteClass,
  onSpotlight,
  onToggleTimer,
  onSelectTimerPreset,
  onToggleTimerRunning,
  onResetTimer,
  onToggleTeacherView,
  onZoomOut,
  onZoomFit,
  onZoomIn,
  onToggleMute,
  onToggleFullscreen,
}: ClassroomTopBarProps) {
  const { t } = useT();
  const dotColors = [
    "bg-indigo-500",
    "bg-rose-500",
    "bg-emerald-500",
    "bg-amber-500",
  ] as const;

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-stone-200/90 bg-white/95 px-3 backdrop-blur-md sm:px-4">
      {/* Left: Logo + Period Pills + Class & Desks */}
      <div className="flex min-w-0 items-center gap-2">
        <Link
          to="/"
          title={t("Back to Home", "返回首页")}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-amber-300 shadow-sm transition hover:bg-indigo-500"
        >
          <Zap className="h-4 w-4 fill-amber-300" />
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto rounded-full bg-stone-100 p-1">
          {classes.map((cls, idx) => {
            const active = cls.id === activeClass.id;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  onSelectClass(cls.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${dotColors[idx % 4] ?? "bg-indigo-500"}`}
                />
                <span>{cls.name}</span>
              </button>
            );
          })}
          <button
            type="button"
            aria-label={t("Add period", "新建班级")}
            onClick={onOpenNewClass}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={onToggleSettings}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              settingsOpen
                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t("Class & Desks", "班级与桌椅")}</span>
          </button>

          {settingsOpen ? (
            <div className="absolute left-0 top-11 z-40 w-72 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                <span className="text-xs font-extrabold text-slate-900">
                  {activeClass.name}
                </span>
                <button
                  type="button"
                  onClick={onCloseSettings}
                  className="rounded-lg p-1 text-slate-400 hover:bg-stone-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-600">
                    {t("Rows (1–6)", "排数（1–6）")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayout(Math.max(1, activeClass.rows - 1), activeClass.cols)
                      }
                      className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-4 text-center font-bold">{activeClass.rows}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayout(Math.min(6, activeClass.rows + 1), activeClass.cols)
                      }
                      className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-600">
                    {t("Columns (2–8)", "列数（2–8）")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayout(activeClass.rows, Math.max(2, activeClass.cols - 1))
                      }
                      className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-4 text-center font-bold">{activeClass.cols}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayout(activeClass.rows, Math.min(8, activeClass.cols + 1))
                      }
                      className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-3">
                <button
                  type="button"
                  onClick={onOpenAddStudents}
                  className="flex w-full items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {t("Add Students (Zero-PII)", "添加学生（零隐私）")}
                </button>
                <button
                  type="button"
                  onClick={onSyncRoster}
                  disabled={activeClass.students.length === 0}
                  className="flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t("Sync to Game Picker", "同步名单到游戏抽人器")}
                </button>
                {classes.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteClass(activeClass.id);
                      onCloseSettings();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t("Delete This Period", "删除当前班级")}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Right: Random Seat, Timer, View Flip, Zoom, Mute, Lang, Fullscreen */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={isSpotlighting || occupiedCount === 0}
          onClick={onSpotlight}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm transition hover:border-amber-400 hover:bg-amber-50 disabled:opacity-40"
        >
          <Shuffle className="h-3.5 w-3.5 text-amber-500" />
          <span className="hidden sm:inline">
            {isSpotlighting ? t("Picking...", "抽取中...") : t("Random Seat", "随机点名")}
          </span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={onToggleTimer}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm transition ${
              timerFinished
                ? "animate-pulse border-rose-400 bg-rose-600 text-white"
                : timerRunning
                  ? "border-cyan-400 bg-cyan-600 text-white"
                  : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">
              {timerDisplay ?? t("Timer", "计时")}
            </span>
          </button>

          {timerOpen ? (
            <div className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl">
              <div className="text-center">
                <p className="font-mono text-3xl font-black tabular-nums text-slate-900">
                  {formatClock(secondsLeft)}
                </p>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-1">
                {TIMER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onSelectTimerPreset(preset.seconds)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      timerPreset === preset.seconds
                        ? "bg-slate-900 text-white"
                        : "bg-stone-100 text-slate-700 hover:bg-stone-200"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={onToggleTimerRunning}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  {timerRunning ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-white" />
                  )}
                  {timerRunning ? t("Pause", "暂停") : t("Start", "开始")}
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-stone-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onToggleTeacherView}
          className="hidden items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-stone-50 lg:inline-flex"
        >
          <FlipVertical2 className="h-3.5 w-3.5 text-slate-500" />
          {teacherView ? t("Teacher View", "老师视角") : t("Student View", "学生视角")}
        </button>

        <div className="hidden items-center rounded-full border border-stone-200 bg-white p-0.5 shadow-sm xl:flex">
          <button
            type="button"
            aria-label={t("Zoom out", "缩小")}
            onClick={onZoomOut}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-stone-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onZoomFit}
            className="rounded-full px-2.5 text-xs font-semibold text-slate-700 hover:bg-stone-100"
          >
            {zoomScale === null ? t("Fit", "适应") : `${Math.round(zoomScale * 100)}%`}
          </button>
          <button
            type="button"
            aria-label={t("Zoom in", "放大")}
            onClick={onZoomIn}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-stone-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={soundMuted ? t("Unmute", "取消静音") : t("Mute", "静音")}
          className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition ${
            soundMuted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-stone-200 bg-white text-emerald-600 hover:bg-stone-50"
          }`}
        >
          {soundMuted ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </button>

        <LanguageSwitch />

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-stone-50"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden md:inline">
            {isFullscreen ? t("Exit", "退出") : t("Fullscreen", "全屏")}
          </span>
        </button>
      </div>
    </header>
  );
}
