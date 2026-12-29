import {
  ArrowLeftRight,
  Award,
  Eye,
  EyeOff,
  Shuffle,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useT } from "../../i18n/useT";
import type { Student } from "../../schemas/classroomSchema";

export type ClassroomDockMode = "class" | "stars" | "arrange";

export interface ClassroomBottomDockProps {
  mode: ClassroomDockMode;
  showStars: boolean;
  spotlightStudent: Student | null;
  isSpotlighting: boolean;
  swapFromKey: string | null;
  unseatedStudents: readonly Student[];
  placingUnseatedId: string | null;
  hasStudents: boolean;
  launchGameTarget: string;
  onSelectMode: (mode: ClassroomDockMode) => void;
  onAwardSingle: (studentId: string) => void;
  onOpenPraiseCard: (studentId: string) => void;
  onOpenFirstPraiseCard: () => void;
  onClearSpotlight: () => void;
  onAwardAll: () => void;
  onToggleShowStars: () => void;
  onResetStars: () => void;
  onShuffleSeats: () => void;
  onTogglePlaceUnseated: (studentId: string) => void;
}

export function ClassroomBottomDock({
  mode,
  showStars,
  spotlightStudent,
  isSpotlighting,
  swapFromKey,
  unseatedStudents,
  placingUnseatedId,
  hasStudents,
  launchGameTarget,
  onSelectMode,
  onAwardSingle,
  onOpenPraiseCard,
  onOpenFirstPraiseCard,
  onClearSpotlight,
  onAwardAll,
  onToggleShowStars,
  onResetStars,
  onShuffleSeats,
  onTogglePlaceUnseated,
}: ClassroomBottomDockProps) {
  const { t } = useT();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 px-3">
      {spotlightStudent !== null ? (
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-full border border-amber-300 bg-white px-4 py-1.5 text-xs font-bold shadow-xl">
          <span className="inline-flex items-center gap-1.5 text-amber-700">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            {isSpotlighting
              ? t("Picking...", "抽取中...")
              : `${t("Picked:", "选中：")} ${spotlightStudent.name}`}
          </span>
          {!isSpotlighting ? (
            <>
              <button
                type="button"
                onClick={() => onAwardSingle(spotlightStudent.id)}
                className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-500"
              >
                +1 ★
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenPraiseCard(spotlightStudent.id);
                  onClearSpotlight();
                }}
                className="rounded-full bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-500"
              >
                {t("Praise Card", "表扬卡")}
              </button>
              <button
                type="button"
                onClick={onClearSpotlight}
                className="text-slate-500 hover:text-slate-900"
              >
                {t("Clear", "清除")}
              </button>
            </>
          ) : null}
        </div>
      ) : mode === "stars" ? (
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-bold shadow-xl">
          <button
            type="button"
            onClick={onAwardAll}
            className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-500"
          >
            {t("Class +1 ★", "全班 +1 ★")}
          </button>
          <button
            type="button"
            onClick={onToggleShowStars}
            className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-slate-700 hover:bg-stone-200"
          >
            {showStars ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showStars ? t("Hide Stars", "隐藏星星") : t("Show Stars", "显示星星")}
          </button>
          <button
            type="button"
            onClick={onResetStars}
            className="rounded-full px-2.5 py-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
          >
            {t("Reset", "重置")}
          </button>
        </div>
      ) : mode === "arrange" || unseatedStudents.length > 0 ? (
        <div className="pointer-events-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-bold shadow-xl">
          {mode === "arrange" ? (
            <>
              <span className="text-slate-600">
                {swapFromKey !== null
                  ? t("Click target desk to swap", "点击目标课桌交换座位")
                  : t("Click two desks to swap", "依次点击两张课桌交换")}
              </span>
              <button
                type="button"
                onClick={onShuffleSeats}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-white hover:bg-indigo-600"
              >
                <Shuffle className="h-3 w-3" />
                {t("Shuffle", "打乱")}
              </button>
            </>
          ) : null}
          {unseatedStudents.slice(0, 6).map((stu) => (
            <button
              key={stu.id}
              type="button"
              onClick={() => onTogglePlaceUnseated(stu.id)}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                placingUnseatedId === stu.id
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-amber-300 bg-amber-50 text-amber-900"
              }`}
            >
              + {stu.name}
            </button>
          ))}
        </div>
      ) : null}

      <nav
        aria-label={t("Classroom modes", "课堂模式")}
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-stone-200 bg-white p-1.5 shadow-2xl"
      >
        <button
          type="button"
          onClick={() => onSelectMode("class")}
          className={`rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
            mode === "class"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
          }`}
        >
          {t("Class", "上课")}
        </button>
        <button
          type="button"
          onClick={() => onSelectMode("stars")}
          className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
            mode === "stars"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
          }`}
        >
          <Star className="h-3.5 w-3.5" />
          {t("Positive Stars", "课堂鼓励")}
        </button>
        <button
          type="button"
          onClick={() => onSelectMode("arrange")}
          className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
            mode === "arrange"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {t("Arrange", "调座位")}
        </button>
        <button
          type="button"
          disabled={!hasStudents}
          onClick={onOpenFirstPraiseCard}
          className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-40 sm:text-sm"
        >
          <Award className="h-3.5 w-3.5" />
          {t("Praise Cards", "表扬卡")}
        </button>
        <Link
          to={launchGameTarget}
          className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-500 sm:text-sm"
        >
          <Zap className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
          {t("Live Game", "互动游戏")}
        </Link>
      </nav>
    </div>
  );
}
