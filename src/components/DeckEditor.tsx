import { Check, Edit3, Play, RotateCcw, Star, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "../i18n/useT";
import {
  getEngineLabel,
  type InteractiveDeck,
  type JeopardyTile,
} from "../schemas/deckSchema";

interface DeckEditorProps {
  deck: InteractiveDeck;
  onUpdateDeck: (deck: InteractiveDeck) => void;
  onResetBoard: (deckId: string) => void;
}

interface EditingTileRef {
  categoryId: string;
  tileId: string;
}

const CATEGORY_HEADER_STYLES = [
  "bg-indigo-600",
  "bg-emerald-600",
  "bg-amber-500",
  "bg-rose-600",
] as const;

export function DeckEditor({ deck, onUpdateDeck, onResetBoard }: DeckEditorProps) {
  const { t, lang } = useT();
  const [editingRef, setEditingRef] = useState<EditingTileRef | null>(null);
  const [draftQuestion, setDraftQuestion] = useState("");
  const [draftAnswer, setDraftAnswer] = useState("");
  const [draftHint, setDraftHint] = useState("");
  const [draftDailyDouble, setDraftDailyDouble] = useState(false);

  const openTileEditor = (categoryId: string, tile: JeopardyTile) => {
    setEditingRef({ categoryId, tileId: tile.id });
    setDraftQuestion(tile.question);
    setDraftAnswer(tile.answer);
    setDraftHint(tile.hint ?? "");
    setDraftDailyDouble(tile.isDailyDouble);
  };

  const handleSaveTile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingRef === null || deck.engineType !== "jeopardy_battle") {
      return;
    }
    const cleanQuestion = draftQuestion.trim();
    const cleanAnswer = draftAnswer.trim();
    if (cleanQuestion.length < 5 || cleanAnswer.length < 1) {
      return;
    }
    onUpdateDeck({
      ...deck,
      categories: deck.categories.map((category) => {
        if (category.id !== editingRef.categoryId) {
          return category;
        }
        return {
          ...category,
          tiles: category.tiles.map((tile) =>
            tile.id === editingRef.tileId
              ? {
                  ...tile,
                  question: cleanQuestion.slice(0, 280),
                  answer: cleanAnswer.slice(0, 200),
                  hint: draftHint.trim().length > 0 ? draftHint.trim().slice(0, 160) : undefined,
                  isDailyDouble: draftDailyDouble,
                }
              : tile,
          ),
        };
      }),
    });
    setEditingRef(null);
  };

  const totalJeopardyTiles =
    deck.engineType === "jeopardy_battle"
      ? deck.categories.reduce((sum, cat) => sum + cat.tiles.length, 0)
      : 0;
  const answeredJeopardyTiles =
    deck.engineType === "jeopardy_battle"
      ? deck.categories.reduce(
          (sum, cat) => sum + cat.tiles.filter((tile) => tile.answered).length,
          0,
        )
      : 0;

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
      {/* Shared Header */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
              {getEngineLabel(deck.engineType, lang)}
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
              {deck.gradeLevel}
            </span>
            <input
              type="text"
              aria-label={t("Standard code", "课标代码")}
              value={deck.standardCode ?? ""}
              placeholder={t("Add standard (e.g. NGSS)", "选填课标")}
              onChange={(e) =>
                onUpdateDeck({
                  ...deck,
                  standardCode: e.target.value.slice(0, 40) || undefined,
                })
              }
              className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 placeholder-emerald-400 focus:border-emerald-400"
            />
            {deck.engineType === "jeopardy_battle" ? (
              <span className="text-xs font-semibold text-slate-500">
                {answeredJeopardyTiles}/{totalJeopardyTiles} {t("played", "已玩")}
              </span>
            ) : null}
          </div>

          <input
            type="text"
            aria-label={t("Deck title", "课件标题")}
            value={deck.title}
            onChange={(e) =>
              onUpdateDeck({
                ...deck,
                title: e.target.value.slice(0, 100) || "Untitled Game",
              })
            }
            className="w-full rounded-xl border border-transparent px-2 py-1 text-2xl font-extrabold tracking-tight text-slate-900 transition hover:border-stone-200 focus:border-indigo-400 focus:bg-slate-50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {deck.engineType === "jeopardy_battle" && answeredJeopardyTiles > 0 ? (
            <button
              type="button"
              onClick={() => onResetBoard(deck.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-stone-50"
            >
              <RotateCcw className="h-4 w-4" />
              {t("Reset Progress", "重置进度")}
            </button>
          ) : null}
          <Link
            to={`/play/${deck.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            <Play className="h-4 w-4 fill-white" />
            {t("Launch Fullscreen Whiteboard", "启动全屏白板")}
          </Link>
        </div>
      </div>

      {/* Engine-Specific Editor Body */}
      {deck.engineType === "jeopardy_battle" ? (
        <div className="mt-5 overflow-x-auto">
          <div className="grid min-w-[600px] grid-cols-4 gap-2.5">
            {deck.categories.map((category, idx) => (
              <div
                key={category.id}
                className={`rounded-xl p-2 ${CATEGORY_HEADER_STYLES[idx] ?? "bg-indigo-600"}`}
              >
                <input
                  type="text"
                  aria-label={`Category ${idx + 1} name`}
                  value={category.name}
                  onChange={(e) =>
                    onUpdateDeck({
                      ...deck,
                      categories: deck.categories.map((c) =>
                        c.id === category.id ? { ...c, name: e.target.value.slice(0, 32) } : c,
                      ),
                    })
                  }
                  className="w-full rounded-lg bg-white/10 px-2 py-1 text-center text-xs font-extrabold uppercase tracking-wide text-white focus:bg-white/20"
                />
              </div>
            ))}

            {[0, 1, 2, 3].map((rowIndex) =>
              deck.categories.map((category) => {
                const tile = category.tiles[rowIndex];
                if (tile === undefined) {
                  return null;
                }
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => openTileEditor(category.id, tile)}
                    className={`group flex min-h-[86px] flex-col items-start justify-between rounded-xl border p-2.5 text-left transition ${
                      tile.answered
                        ? "border-stone-200 bg-stone-100 text-slate-500"
                        : "border-stone-200 bg-slate-50 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                        ${tile.points}
                      </span>
                      <span className="flex items-center gap-1">
                        {tile.isDailyDouble ? (
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                        ) : null}
                        {tile.answered ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Edit3 className="h-3.5 w-3.5 text-slate-400 opacity-0 transition group-hover:opacity-100" />
                        )}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug">{tile.question}</p>
                  </button>
                );
              }),
            )}
          </div>
        </div>
      ) : deck.engineType === "touch_sort" ? (
        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
              {t("Activity Prompt", "活动指令")}
            </label>
            <input
              type="text"
              value={deck.prompt}
              onChange={(e) => onUpdateDeck({ ...deck, prompt: e.target.value.slice(0, 220) })}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm font-semibold"
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {deck.items.map((item) => (
              <div key={item.id} className="rounded-xl border border-stone-200 bg-slate-50 p-3">
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) =>
                    onUpdateDeck({
                      ...deck,
                      items: deck.items.map((it) =>
                        it.id === item.id ? { ...it, text: e.target.value.slice(0, 160) } : it,
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-transparent bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-400"
                />
                {item.yearLabel ? (
                  <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    {item.yearLabel}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : deck.engineType === "escape_lock" ? (
        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
              {t("Story Intro", "情境导语")}
            </label>
            <textarea
              rows={2}
              value={deck.storyIntro}
              onChange={(e) => onUpdateDeck({ ...deck, storyIntro: e.target.value.slice(0, 260) })}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {deck.stages.map((stage) => (
              <div key={stage.id} className="rounded-2xl border border-stone-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-indigo-700">{stage.clueTitle}</span>
                  <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-xs font-black text-amber-300">
                    #{stage.digit}
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={stage.question}
                  onChange={(e) =>
                    onUpdateDeck({
                      ...deck,
                      stages: deck.stages.map((st) =>
                        st.id === stage.id ? { ...st, question: e.target.value.slice(0, 280) } : st,
                      ),
                    })
                  }
                  className="mt-2 w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                />
              </div>
            ))}
          </div>
        </div>
      ) : deck.engineType === "four_corners" ? (
        <div className="mt-5 space-y-3">
          {deck.rounds.map((round, idx) => (
            <div key={round.id} className="rounded-2xl border border-stone-200 bg-slate-50 p-4">
              <p className="mb-1.5 text-xs font-extrabold text-rose-700">
                {t(`Round ${idx + 1} Debate Prompt`, `第 ${idx + 1} 轮辩题`)}
              </p>
              <input
                type="text"
                value={round.prompt}
                onChange={(e) =>
                  onUpdateDeck({
                    ...deck,
                    rounds: deck.rounds.map((r) =>
                      r.id === round.id ? { ...r, prompt: e.target.value.slice(0, 240) } : r,
                    ),
                  })
                }
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-slate-900"
              />
            </div>
          ))}
        </div>
      ) : deck.engineType === "step_explorer" ? (
        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
              {t("Lesson Overview", "课程概览")}
            </label>
            <textarea
              rows={2}
              value={deck.overview}
              onChange={(e) => onUpdateDeck({ ...deck, overview: e.target.value.slice(0, 240) })}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {deck.steps.map((step, idx) => (
              <div key={step.id} className="space-y-2 rounded-2xl border border-stone-200 bg-slate-50 p-4">
                <input
                  type="text"
                  value={step.heading}
                  aria-label={`Step ${idx + 1} heading`}
                  onChange={(e) =>
                    onUpdateDeck({
                      ...deck,
                      steps: deck.steps.map((s) =>
                        s.id === step.id ? { ...s, heading: e.target.value.slice(0, 70) } : s,
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-emerald-800"
                />
                <textarea
                  rows={2}
                  value={step.detail}
                  aria-label={`Step ${idx + 1} detail`}
                  onChange={(e) =>
                    onUpdateDeck({
                      ...deck,
                      steps: deck.steps.map((s) =>
                        s.id === step.id ? { ...s, detail: e.target.value.slice(0, 260) } : s,
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {deck.pairs.map((pair) => (
            <div key={pair.id} className="grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-slate-50 p-2.5">
              <input
                type="text"
                value={pair.term}
                onChange={(e) =>
                  onUpdateDeck({
                    ...deck,
                    pairs: deck.pairs.map((p) =>
                      p.id === pair.id ? { ...p, term: e.target.value.slice(0, 60) } : p,
                    ),
                  })
                }
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold text-indigo-800"
              />
              <input
                type="text"
                value={pair.match}
                onChange={(e) =>
                  onUpdateDeck({
                    ...deck,
                    pairs: deck.pairs.map((p) =>
                      p.id === pair.id ? { ...p, match: e.target.value.slice(0, 110) } : p,
                    ),
                  })
                }
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              />
            </div>
          ))}
        </div>
      )}

      {/* Inline Jeopardy Tile Editor Modal */}
      {editingRef !== null && deck.engineType === "jeopardy_battle" ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-base font-bold text-slate-900">
                {t("Edit Question Tile", "编辑题目格子")}
              </h3>
              <button
                type="button"
                onClick={() => setEditingRef(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTile} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {t("Question (5–280 chars)", "题目（5–280 字）")}
                </label>
                <textarea
                  rows={3}
                  minLength={5}
                  maxLength={280}
                  required
                  value={draftQuestion}
                  onChange={(e) => setDraftQuestion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {t("Answer (1–200 chars)", "答案（1–200 字）")}
                </label>
                <input
                  type="text"
                  minLength={1}
                  maxLength={200}
                  required
                  value={draftAnswer}
                  onChange={(e) => setDraftAnswer(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  {t("Optional Hint", "可选提示")}
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={draftHint}
                  onChange={(e) => setDraftHint(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900">
                <input
                  type="checkbox"
                  checked={draftDailyDouble}
                  onChange={(e) => setDraftDailyDouble(e.target.checked)}
                  className="h-4 w-4 rounded border-amber-400 text-amber-600"
                />
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                {t("Mark as Daily Double (2× Points!)", "设为 Daily Double（2 倍分惊喜！）")}
              </label>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingRef(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  {t("Cancel", "取消")}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  {t("Save Tile", "保存格子")}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
