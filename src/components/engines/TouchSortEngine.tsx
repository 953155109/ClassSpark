import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useT } from "../../i18n/useT";
import type { Team } from "../../schemas/appSchema";
import type { AccentTone, TouchSortEngineDeck } from "../../schemas/deckSchema";
import { playClick, playCorrect, playWrong } from "../../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../../utils/teamStyles";

interface TouchSortEngineProps {
  deck: TouchSortEngineDeck;
  teams: readonly Team[];
  soundMuted: boolean;
  onAwardTeam: (teamId: string, points: number) => void;
}

const ACCENT_CLASSES: Readonly<Record<AccentTone, { border: string; bg: string; header: string }>> = {
  indigo: { border: "border-indigo-400/60", bg: "bg-indigo-950/50", header: "bg-indigo-600" },
  emerald: { border: "border-emerald-400/60", bg: "bg-emerald-950/50", header: "bg-emerald-600" },
  amber: { border: "border-amber-400/60", bg: "bg-amber-950/50", header: "bg-amber-500" },
  rose: { border: "border-rose-400/60", bg: "bg-rose-950/50", header: "bg-rose-600" },
};

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a !== undefined && b !== undefined) {
      copy[i] = b;
      copy[j] = a;
    }
  }
  return copy;
}

export function TouchSortEngine({
  deck,
  teams,
  soundMuted,
  onAwardTeam,
}: TouchSortEngineProps) {
  const { t } = useT();

  // Buckets state: itemId -> bucketId
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);

  // Timeline state: ordered item IDs
  const [timelineOrder, setTimelineOrder] = useState<string[]>(() =>
    shuffleArray(deck.items).map((item) => item.id),
  );

  const [checked, setChecked] = useState(false);
  const [awardedTeamName, setAwardedTeamName] = useState<string | null>(null);

  const handleReset = () => {
    playClick(soundMuted);
    setPlacements({});
    setSelectedItemId(null);
    setDraggingItemId(null);
    setTimelineOrder(shuffleArray(deck.items).map((item) => item.id));
    setChecked(false);
    setAwardedTeamName(null);
  };

  const assignToBucket = (itemId: string, bucketId: string) => {
    playClick(soundMuted);
    setPlacements((prev) => ({ ...prev, [itemId]: bucketId }));
    setSelectedItemId(null);
    setChecked(false);
  };

  const unassignItem = (itemId: string) => {
    playClick(soundMuted);
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setChecked(false);
  };

  const moveTimelineItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= timelineOrder.length) {
      return;
    }
    playClick(soundMuted);
    setTimelineOrder((prev) => {
      const next = [...prev];
      const a = next[index];
      const b = next[target];
      if (a !== undefined && b !== undefined) {
        next[index] = b;
        next[target] = a;
      }
      return next;
    });
    setChecked(false);
  };

  const itemById = new Map(deck.items.map((item) => [item.id, item]));

  const correctCount =
    deck.sortMode === "buckets"
      ? deck.items.filter((item) => placements[item.id] === item.correctBucketId).length
      : timelineOrder.filter((id, idx) => {
          const item = itemById.get(id);
          return item !== undefined && (item.orderIndex ?? idx) === idx;
        }).length;

  const totalCount = deck.items.length;
  const allPlaced =
    deck.sortMode === "timeline" ||
    deck.items.every((item) => placements[item.id] !== undefined);
  const allCorrect = checked && correctCount === totalCount;

  const handleCheck = () => {
    setChecked(true);
    if (correctCount === totalCount) {
      playCorrect(soundMuted);
    } else {
      playWrong(soundMuted);
    }
  };

  const handleAward = (team: Team) => {
    playCorrect(soundMuted);
    onAwardTeam(team.id, 300);
    setAwardedTeamName(team.name);
  };

  if (deck.sortMode === "timeline") {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-4 pb-24 pt-2">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-700 bg-slate-900/90 px-6 py-4 text-center">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              {t("Interactive Timeline", "互动时间轴")}
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-white sm:text-2xl">
              {deck.prompt}
            </h2>
          </div>

          <div className="space-y-2.5">
            {timelineOrder.map((id, idx) => {
              const item = itemById.get(id);
              if (item === undefined) {
                return null;
              }
              const isRightSpot = checked && (item.orderIndex ?? idx) === idx;
              const isWrongSpot = checked && !isRightSpot;
              return (
                <div
                  key={id}
                  draggable
                  onDragStart={(e) => {
                    setDraggingItemId(id);
                    e.dataTransfer.setData("text/plain", String(idx));
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fromIdx = Number(e.dataTransfer.getData("text/plain"));
                    setDraggingItemId(null);
                    if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                      playClick(soundMuted);
                      setTimelineOrder((prev) => {
                        const next = [...prev];
                        const [moved] = next.splice(fromIdx, 1);
                        if (moved !== undefined) {
                          next.splice(idx, 0, moved);
                        }
                        return next;
                      });
                      setChecked(false);
                    }
                  }}
                  onDragEnd={() => setDraggingItemId(null)}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 transition ${
                    isRightSpot
                      ? "border-emerald-400 bg-emerald-950/70"
                      : isWrongSpot
                        ? "border-rose-400 bg-rose-950/70"
                        : draggingItemId === id
                          ? "border-amber-400 bg-slate-800 opacity-60"
                          : "border-slate-700 bg-slate-900 hover:border-indigo-400"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-sm font-black text-amber-300">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-white sm:text-lg">{item.text}</p>
                    {checked && item.explanation ? (
                      <p className="mt-0.5 text-xs text-slate-300">{item.explanation}</p>
                    ) : null}
                  </div>
                  {checked && item.yearLabel ? (
                    <span className="shrink-0 rounded-xl bg-slate-950 px-3 py-1 text-xs font-extrabold text-amber-300">
                      {item.yearLabel}
                    </span>
                  ) : null}
                  {isRightSpot ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : isWrongSpot ? (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                  ) : null}
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveTimelineItem(idx, -1)}
                      aria-label={t("Move up", "上移")}
                      className="rounded-lg bg-slate-800 p-1 text-slate-200 hover:bg-indigo-600 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === timelineOrder.length - 1}
                      onClick={() => moveTimelineItem(idx, 1)}
                      aria-label={t("Move down", "下移")}
                      className="rounded-lg bg-slate-800 p-1 text-slate-200 hover:bg-indigo-600 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <FooterActions
          checked={checked}
          allPlaced={allPlaced}
          allCorrect={allCorrect}
          correctCount={correctCount}
          totalCount={totalCount}
          teams={teams}
          awardedTeamName={awardedTeamName}
          onCheck={handleCheck}
          onReset={handleReset}
          onAward={handleAward}
        />
      </div>
    );
  }

  const unassignedItems = deck.items.filter((item) => placements[item.id] === undefined);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-4 pb-24 pt-2">
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-700 bg-slate-900/90 px-6 py-4 text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">
            {t("Touch Sort Arena", "触屏拖拽分类")}
          </p>
          <h2 className="mt-1 text-lg font-extrabold text-white sm:text-2xl">
            {deck.prompt}
          </h2>
        </div>

        {/* Unassigned Card Tray */}
        {unassignedItems.length > 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-600 bg-slate-900/60 p-4">
            <p className="mb-2.5 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              {selectedItemId !== null
                ? t("Now tap a category bucket below!", "现在点击下方目标分类桶！")
                : t("Drag a card — or tap a card then tap a bucket", "拖拽卡片，或先点卡片再点下方分类桶")}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {unassignedItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      setDraggingItemId(item.id);
                      e.dataTransfer.setData("text/plain", item.id);
                    }}
                    onDragEnd={() => setDraggingItemId(null)}
                    onClick={() => {
                      playClick(soundMuted);
                      setSelectedItemId((prev) => (prev === item.id ? null : item.id));
                    }}
                    className={`rounded-xl border-2 px-4 py-2.5 text-sm font-bold shadow-md transition sm:text-base ${
                      isSelected
                        ? "scale-105 border-amber-400 bg-amber-400 text-slate-950"
                        : "border-slate-600 bg-slate-800 text-white hover:border-indigo-400 hover:bg-slate-700"
                    }`}
                  >
                    {item.text}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Category Buckets */}
        <div
          className={`grid gap-3.5 ${
            deck.buckets.length === 2
              ? "sm:grid-cols-2"
              : deck.buckets.length === 3
                ? "sm:grid-cols-3"
                : "sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {deck.buckets.map((bucket) => {
            const accent = ACCENT_CLASSES[bucket.accent];
            const bucketItems = deck.items.filter((item) => placements[item.id] === bucket.id);
            return (
              <div
                key={bucket.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData("text/plain") || draggingItemId;
                  setDraggingItemId(null);
                  if (droppedId !== null && droppedId.length > 0) {
                    assignToBucket(droppedId, bucket.id);
                  }
                }}
                onClick={() => {
                  if (selectedItemId !== null) {
                    assignToBucket(selectedItemId, bucket.id);
                  }
                }}
                className={`flex min-h-[210px] flex-col rounded-2xl border-2 p-3 transition ${accent.border} ${accent.bg} ${
                  selectedItemId !== null ? "cursor-pointer ring-2 ring-amber-300/40" : ""
                }`}
              >
                <div className={`mb-3 rounded-xl px-3 py-2.5 text-center text-sm font-black uppercase tracking-wide text-white sm:text-base ${accent.header}`}>
                  {bucket.label} ({bucketItems.length})
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  {bucketItems.map((item) => {
                    const isRight = checked && item.correctBucketId === bucket.id;
                    const isWrong = checked && item.correctBucketId !== bucket.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          unassignItem(item.id);
                        }}
                        className={`rounded-xl border px-3 py-2 text-left text-sm font-bold transition ${
                          isRight
                            ? "border-emerald-400 bg-emerald-900/70 text-emerald-100"
                            : isWrong
                              ? "border-rose-400 bg-rose-900/70 text-rose-100"
                              : "border-slate-600 bg-slate-900/90 text-white hover:border-slate-400"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span>{item.text}</span>
                          {isRight ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : isWrong ? (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                          ) : null}
                        </div>
                        {checked && item.explanation ? (
                          <p className="mt-1 text-[11px] font-medium text-slate-300">
                            {item.explanation}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <FooterActions
        checked={checked}
        allPlaced={allPlaced}
        allCorrect={allCorrect}
        correctCount={correctCount}
        totalCount={totalCount}
        teams={teams}
        awardedTeamName={awardedTeamName}
        onCheck={handleCheck}
        onReset={handleReset}
        onAward={handleAward}
      />
    </div>
  );
}

function FooterActions({
  checked,
  allPlaced,
  allCorrect,
  correctCount,
  totalCount,
  teams,
  awardedTeamName,
  onCheck,
  onReset,
  onAward,
}: {
  checked: boolean;
  allPlaced: boolean;
  allCorrect: boolean;
  correctCount: number;
  totalCount: number;
  teams: readonly Team[];
  awardedTeamName: string | null;
  onCheck: () => void;
  onReset: () => void;
  onAward: (team: Team) => void;
}) {
  const { t } = useT();
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/95 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!allPlaced}
            onClick={onCheck}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-indigo-500 disabled:opacity-40"
          >
            <CheckCircle2 className="h-4 w-4" />
            {t("Check Answers", "检查答案")}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t("Reset", "重置")}
          </button>
          {checked ? (
            <span
              className={`rounded-xl px-3.5 py-2 text-sm font-black ${
                allCorrect
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-amber-500/20 text-amber-300"
              }`}
            >
              {allCorrect ? (
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  {t(`Perfect! ${correctCount}/${totalCount}`, `全部正确！${correctCount}/${totalCount}`)}
                </span>
              ) : (
                t(`${correctCount} / ${totalCount} correct — try adjusting!`, `答对 ${correctCount} / ${totalCount}，请再调整！`)
              )}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {awardedTeamName !== null ? (
            <span className="text-xs font-bold text-emerald-300">
              {t(`+300 awarded to ${awardedTeamName}!`, `已给 ${awardedTeamName} 加 300 分！`)}
            </span>
          ) : allCorrect ? (
            <>
              <span className="mr-1 text-xs font-bold text-slate-400">
                {t("Award +300:", "加 300 分：")}
              </span>
              {teams.map((team) => {
                const style = TEAM_COLOR_STYLES[team.color];
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => onAward(team)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold text-white transition hover:scale-105 ${style.bgSolid} ${style.bgHover}`}
                  >
                    {team.name}
                  </button>
                );
              })}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
