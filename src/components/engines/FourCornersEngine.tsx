import {
  ChevronLeft,
  ChevronRight,
  MessageSquareQuote,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { useT } from "../../i18n/useT";
import type { AccentTone, FourCornersEngineDeck } from "../../schemas/deckSchema";
import { playClick } from "../../utils/soundEngine";

interface FourCornersEngineProps {
  deck: FourCornersEngineDeck;
  soundMuted: boolean;
}

const CORNER_STYLES: Readonly<Record<AccentTone, { border: string; bg: string; badge: string }>> = {
  emerald: { border: "border-emerald-400/60", bg: "bg-emerald-950/50", badge: "bg-emerald-600" },
  indigo: { border: "border-indigo-400/60", bg: "bg-indigo-950/50", badge: "bg-indigo-600" },
  amber: { border: "border-amber-400/60", bg: "bg-amber-950/50", badge: "bg-amber-500" },
  rose: { border: "border-rose-400/60", bg: "bg-rose-950/50", badge: "bg-rose-600" },
};

export function FourCornersEngine({ deck, soundMuted }: FourCornersEngineProps) {
  const { t } = useT();
  const [roundIndex, setRoundIndex] = useState(0);
  const [tallies, setTallies] = useState<Record<string, number>>({});

  const round = deck.rounds[roundIndex] ?? deck.rounds[0];
  if (round === undefined) {
    return null;
  }

  const adjustTally = (cornerId: string, delta: number) => {
    playClick(soundMuted);
    setTallies((prev) => ({
      ...prev,
      [cornerId]: Math.max(0, (prev[cornerId] ?? 0) + delta),
    }));
  };

  const resetRoundTallies = () => {
    playClick(soundMuted);
    setTallies((prev) => {
      const next = { ...prev };
      for (const c of round.corners) {
        delete next[c.id];
      }
      return next;
    });
  };

  const totalVotes = round.corners.reduce((sum, c) => sum + (tallies[c.id] ?? 0), 0);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-4 pb-24 pt-2">
      {/* Top Round Prompt */}
      <div className="rounded-3xl border border-slate-700 bg-slate-900/95 p-6 text-center shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={roundIndex === 0}
            onClick={() => {
              playClick(soundMuted);
              setRoundIndex((prev) => Math.max(0, prev - 1));
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("Prev", "上一题")}
          </button>

          <span className="rounded-full bg-indigo-500/20 px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-indigo-300">
            {t(`Four Corners Debate • Round ${roundIndex + 1} / ${deck.rounds.length}`, `四角辩论 • 第 ${roundIndex + 1} / ${deck.rounds.length} 轮`)}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetRoundTallies}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t("Reset Tally", "清零票数")}
            </button>
            <button
              type="button"
              disabled={roundIndex >= deck.rounds.length - 1}
              onClick={() => {
                playClick(soundMuted);
                setRoundIndex((prev) => Math.min(deck.rounds.length - 1, prev + 1));
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30"
            >
              {t("Next", "下一题")}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <h2 className="mt-4 text-2xl font-extrabold leading-snug text-white sm:text-4xl">
          {round.prompt}
        </h2>
        {round.context ? (
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
            {round.context}
          </p>
        ) : null}
      </div>

      {/* 2x2 Four Corners Cards */}
      <div className="grid flex-1 gap-3.5 sm:grid-cols-2">
        {round.corners.map((corner) => {
          const style = CORNER_STYLES[corner.accent];
          const count = tallies[corner.id] ?? 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          return (
            <div
              key={corner.id}
              className={`flex flex-col justify-between rounded-3xl border-2 p-5 transition ${style.border} ${style.bg}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-xl px-3.5 py-1 text-xs font-black uppercase tracking-wider text-white sm:text-sm ${style.badge}`}>
                    {corner.label}
                  </span>
                  {totalVotes > 0 ? (
                    <span className="font-mono text-sm font-black text-white">
                      {pct}%
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 text-lg font-bold leading-snug text-white sm:text-2xl">
                  {corner.stance}
                </p>
              </div>

              <div className="mt-5">
                {totalVotes > 0 ? (
                  <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-black/30">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${style.badge}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                ) : null}
                <div className="flex items-center justify-between rounded-2xl bg-black/25 px-3 py-2">
                  <span className="text-xs font-bold text-slate-300">
                    {t("Students here:", "本角人数：")}{" "}
                    <strong className="ml-1 font-mono text-lg text-white">{count}</strong>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustTally(corner.id, -1)}
                      aria-label={t("Decrease count", "减 1")}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-white hover:bg-rose-600"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustTally(corner.id, 1)}
                      aria-label={t("Increase count", "加 1")}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-white hover:bg-emerald-600"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Academic Sentence Stems */}
      <div className="rounded-2xl border border-slate-700 bg-slate-900/95 px-5 py-3.5">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
          <MessageSquareQuote className="h-4 w-4" />
          {t("Discussion Sentence Stems (Read Aloud!)", "学术辩论句式提示")}
        </p>
        <div className="flex flex-wrap gap-2">
          {round.sentenceStems.map((stem) => (
            <span
              key={stem}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 sm:text-sm"
            >
              &ldquo;{stem}&rdquo;
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
