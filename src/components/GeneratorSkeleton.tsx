import { CheckCircle2, Loader2 } from "lucide-react";
import { useT } from "../i18n/useT";

interface GeneratorSkeletonProps {
  currentStepIndex: number;
  currentStepLabel: string;
}

export function GeneratorSkeleton({
  currentStepIndex,
  currentStepLabel,
}: GeneratorSkeletonProps) {
  const { t } = useT();

  const milestones: readonly string[] = [
    t("Analyze grade & lesson text", "分析年级与课文内容"),
    t("Align CCSS / NGSS categories", "对齐 CCSS / NGSS 分类"),
    t("Draft 16 clues, hints & Daily Doubles", "起草 16 道题、提示与 Daily Double"),
    t("Verify board with Zod schema", "用 Zod Schema 校验棋盘"),
  ];

  return (
    <div
      className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Loader2 className="h-5 w-5 animate-spin" />
        </span>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            {t("Building your live Battle Grid...", "正在生成你的实时对战棋盘...")}
          </h3>
          <p className="text-sm text-indigo-700">{currentStepLabel}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {milestones.map((milestone, index) => {
          const isComplete = index < currentStepIndex;
          const isActive = index === currentStepIndex;
          return (
            <div
              key={milestone}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                isComplete
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : isActive
                    ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                    : "border-slate-200 bg-slate-50 text-slate-400"
              }`}
            >
              {isComplete ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : isActive ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-600" />
              ) : (
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-slate-300" />
              )}
              <span>{milestone}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-4 gap-2.5">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={`header-skel-${index}`}
            className="skeleton-shimmer h-10 animate-shimmer rounded-xl"
          />
        ))}
        {Array.from({ length: 16 }).map((_, index) => (
          <div
            key={`tile-skel-${index}`}
            className="skeleton-shimmer h-16 animate-shimmer rounded-xl"
          />
        ))}
      </div>
    </div>
  );
}
