import { Copy, Edit3, Eye, Play, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useT } from "../i18n/useT";
import {
  getDeckPageCountLabel,
  getEngineLabel,
  getRoutineTagLabel,
  type EngineType,
  type InteractiveDeck,
} from "../schemas/deckSchema";
import { trackTemplateTried } from "../utils/analytics";

interface CoverPalette {
  bg: string;
  ring: string;
  dot: string;
  pill: string;
}

const ENGINE_PALETTES: Readonly<Record<EngineType, CoverPalette>> = {
  jeopardy_battle: {
    bg: "from-violet-100/80 via-white to-indigo-50/80",
    ring: "border-indigo-400/25",
    dot: "bg-indigo-500",
    pill: "bg-indigo-50 text-indigo-700",
  },
  touch_sort: {
    bg: "from-sky-100/80 via-white to-emerald-50/70",
    ring: "border-sky-400/25",
    dot: "bg-sky-500",
    pill: "bg-sky-50 text-sky-700",
  },
  escape_lock: {
    bg: "from-amber-100/80 via-white to-orange-50/70",
    ring: "border-amber-400/30",
    dot: "bg-amber-500",
    pill: "bg-amber-50 text-amber-800",
  },
  four_corners: {
    bg: "from-rose-100/75 via-white to-pink-50/70",
    ring: "border-rose-400/25",
    dot: "bg-rose-500",
    pill: "bg-rose-50 text-rose-700",
  },
  vocab_match: {
    bg: "from-teal-100/80 via-white to-cyan-50/70",
    ring: "border-teal-400/25",
    dot: "bg-teal-500",
    pill: "bg-teal-50 text-teal-800",
  },
  step_explorer: {
    bg: "from-emerald-100/80 via-white to-teal-50/70",
    ring: "border-emerald-400/25",
    dot: "bg-emerald-600",
    pill: "bg-emerald-50 text-emerald-800",
  },
};

function EngineMiniGraphic({ deck }: { deck: InteractiveDeck }) {
  if (deck.engineType === "jeopardy_battle") {
    return (
      <div className="ml-auto mt-2 grid w-[62%] grid-cols-4 gap-1 rounded-lg border border-indigo-200/80 bg-white/95 p-1.5 shadow-sm">
        {Array.from({ length: 8 }).map((_, i) => (
          <span
            key={i}
            className={`h-2.5 rounded-[3px] ${
              i < 4 ? "bg-indigo-500/85" : i === 5 ? "bg-amber-400" : "bg-indigo-100"
            }`}
          />
        ))}
      </div>
    );
  }
  if (deck.engineType === "escape_lock") {
    return (
      <div className="ml-auto mt-2 flex w-fit items-center gap-1 rounded-lg border border-amber-200 bg-slate-900 px-2 py-1.5 shadow-sm">
        {deck.stages.map((st, idx) => (
          <span
            key={st.id}
            className={`flex h-5 w-4 items-center justify-center rounded text-[9px] font-black ${
              idx === 0 ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-amber-300"
            }`}
          >
            {idx === 0 ? st.digit : "?"}
          </span>
        ))}
      </div>
    );
  }
  if (deck.engineType === "four_corners") {
    return (
      <div className="ml-auto mt-2 grid w-[48%] grid-cols-2 gap-1 rounded-lg border border-rose-200 bg-white/95 p-1.5 shadow-sm">
        <span className="h-3.5 rounded bg-emerald-400/80" />
        <span className="h-3.5 rounded bg-indigo-400/80" />
        <span className="h-3.5 rounded bg-amber-400/80" />
        <span className="h-3.5 rounded bg-rose-400/80" />
      </div>
    );
  }
  if (deck.engineType === "vocab_match") {
    return (
      <div className="ml-auto mt-2 grid w-[56%] grid-cols-3 gap-1 rounded-lg border border-teal-200 bg-white/95 p-1.5 shadow-sm">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className={`h-3 rounded ${
              i === 0 || i === 4 ? "bg-teal-500" : i === 2 ? "bg-amber-300" : "bg-slate-200"
            }`}
          />
        ))}
      </div>
    );
  }
  if (deck.engineType === "touch_sort") {
    return (
      <div className="ml-auto mt-2 flex w-[62%] gap-1 rounded-lg border border-sky-200 bg-white/95 p-1.5 shadow-sm">
        {deck.sortMode === "timeline" ? (
          <div className="flex w-full flex-col gap-1">
            <span className="h-1.5 w-3/4 rounded-full bg-amber-400" />
            <span className="h-1.5 w-full rounded-full bg-sky-400" />
            <span className="h-1.5 w-2/3 rounded-full bg-emerald-400" />
          </div>
        ) : (
          <>
            <span className="flex-1 rounded bg-indigo-100 p-1">
              <span className="block h-1.5 rounded bg-indigo-500" />
              <span className="mt-1 block h-1.5 w-2/3 rounded bg-indigo-300" />
            </span>
            <span className="flex-1 rounded bg-emerald-100 p-1">
              <span className="block h-1.5 rounded bg-emerald-500" />
              <span className="mt-1 block h-1.5 w-3/4 rounded bg-emerald-300" />
            </span>
          </>
        )}
      </div>
    );
  }
  // step_explorer
  return (
    <div className="ml-auto mt-2 flex w-[68%] items-center gap-1 rounded-lg border border-emerald-200 bg-white/95 px-2 py-2 shadow-sm">
      {[0, 1, 2, 3].map((stepIdx) => (
        <div key={stepIdx} className="flex flex-1 items-center gap-1">
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[8px] font-black text-white ${
              stepIdx === 0 ? "bg-emerald-600" : stepIdx === 3 ? "bg-amber-400 text-slate-950" : "bg-indigo-400"
            }`}
          >
            {stepIdx + 1}
          </span>
          {stepIdx < 3 ? <span className="h-0.5 flex-1 bg-slate-200" /> : null}
        </div>
      ))}
    </div>
  );
}

interface DeckCoverCardProps {
  deck: InteractiveDeck;
  variant: "library" | "template";
  isSelected?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onRemix?: () => void;
}

export function DeckCoverCard({
  deck,
  variant,
  isSelected = false,
  onEdit,
  onDelete,
  onRemix,
}: DeckCoverCardProps) {
  const { t, lang } = useT();
  const palette = ENGINE_PALETTES[deck.engineType];
  const engineLabel = getEngineLabel(deck.engineType, lang);
  const countLabel = getDeckPageCountLabel(deck, lang);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition hover:-translate-y-0.5 hover:shadow-lg ${
        isSelected
          ? "border-indigo-500 ring-2 ring-indigo-500/30"
          : "border-stone-200/90 shadow-sm"
      }`}
    >
      {/* Mini Cover-Slide Preview */}
      <div
        className={`relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden border-b border-stone-100 bg-gradient-to-br p-3.5 ${palette.bg}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border-[16px] ${palette.ring}`}
        />

        <div className="relative flex items-center justify-between gap-2 text-[9.5px] font-semibold text-slate-500">
          <span className="truncate">
            {deck.gradeLevel}
            {deck.standardCode ? ` · ${deck.standardCode}` : ""}
          </span>
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold ${palette.pill}`}>
            {engineLabel}
          </span>
        </div>

        <h3 className="relative line-clamp-2 max-w-[90%] text-base font-black leading-tight tracking-tight text-slate-900">
          {deck.title}
        </h3>

        <div className="relative">
          <EngineMiniGraphic deck={deck} />
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h4 className="line-clamp-1 text-sm font-extrabold text-slate-900">
            {deck.title}
          </h4>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <span className={`h-2 w-2 rounded-full ${palette.dot}`} />
            <span>{deck.subject ?? t("General", "通用")}</span>
            <span>·</span>
            <span>{countLabel}</span>
            {deck.routineTag ? (
              <span className="ml-auto rounded-md bg-stone-100 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-700">
                {getRoutineTagLabel(deck.routineTag, lang)}
              </span>
            ) : null}
          </p>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          {variant === "template" ? (
            <div className="flex w-full items-center gap-2">
              <Link
                to={`/play/${deck.id}`}
                title={`${t("Try It", "试一试")} · ${engineLabel}`}
                onClick={() =>
                  trackTemplateTried({
                    engineType: deck.engineType,
                    subject: deck.subject,
                  })
                }
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                <Eye className="h-3.5 w-3.5" />
                {t("Try It", "试一试")}
              </Link>
              {onRemix !== undefined ? (
                <button
                  type="button"
                  onClick={onRemix}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-600"
                >
                  <Copy className="h-3 w-3" />
                  {t("Use It", "用它新建")}
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Link
                  to={`/play/${deck.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-600"
                >
                  <Play className="h-3 w-3 fill-white" />
                  {t("Present", "放映")}
                </Link>
                {onEdit !== undefined ? (
                  <button
                    type="button"
                    onClick={onEdit}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
                  >
                    <Edit3 className="h-3 w-3" />
                    {t("Edit", "编辑")}
                  </button>
                ) : null}
              </div>
              {onDelete !== undefined ? (
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label={`${t("Delete", "删除")} ${deck.title}`}
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
