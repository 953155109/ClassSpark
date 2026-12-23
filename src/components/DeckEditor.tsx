import {
  Check,
  Edit3,
  Play,
  RotateCcw,
  Star,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { InteractiveDeck, JeopardyTile } from "../schemas/deckSchema";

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
  const [editingRef, setEditingRef] = useState<EditingTileRef | null>(null);
  const [draftQuestion, setDraftQuestion] = useState("");
  const [draftAnswer, setDraftAnswer] = useState("");
  const [draftHint, setDraftHint] = useState("");
  const [draftDailyDouble, setDraftDailyDouble] = useState(false);

  const totalTiles = deck.categories.reduce((sum, cat) => sum + cat.tiles.length, 0);
  const answeredTiles = deck.categories.reduce(
    (sum, cat) => sum + cat.tiles.filter((tile) => tile.answered).length,
    0,
  );

  const openTileEditor = (categoryId: string, tile: JeopardyTile) => {
    setEditingRef({ categoryId, tileId: tile.id });
    setDraftQuestion(tile.question);
    setDraftAnswer(tile.answer);
    setDraftHint(tile.hint ?? "");
    setDraftDailyDouble(tile.isDailyDouble);
  };

  const handleSaveTile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingRef === null) {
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
          tiles: category.tiles.map((tile) => {
            if (tile.id !== editingRef.tileId) {
              return tile;
            }
            return {
              ...tile,
              question: cleanQuestion.slice(0, 280),
              answer: cleanAnswer.slice(0, 200),
              hint: draftHint.trim().length > 0 ? draftHint.trim().slice(0, 160) : undefined,
              isDailyDouble: draftDailyDouble,
            };
          }),
        };
      }),
    });
    setEditingRef(null);
  };

  const handleCategoryNameChange = (categoryId: string, nextName: string) => {
    onUpdateDeck({
      ...deck,
      categories: deck.categories.map((category) =>
        category.id === categoryId
          ? { ...category, name: nextName.slice(0, 32) }
          : category,
      ),
    });
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
              {deck.gradeLevel}
            </span>
            {deck.standardCode ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                {deck.standardCode}
              </span>
            ) : null}
            {deck.subject ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {deck.subject}
              </span>
            ) : null}
            <span className="text-xs font-semibold text-slate-500">
              {answeredTiles}/{totalTiles} played
            </span>
          </div>
          <input
            type="text"
            aria-label="Deck title"
            value={deck.title}
            onChange={(e) =>
              onUpdateDeck({ ...deck, title: e.target.value.slice(0, 100) || "Untitled Game" })
            }
            className="w-full rounded-xl border border-transparent px-2 py-1 text-2xl font-extrabold tracking-tight text-slate-900 transition hover:border-slate-200 focus:border-indigo-400 focus:bg-slate-50"
          />
          <p className="px-2 text-xs text-slate-500">
            Click any category header or clue tile below to quickly edit before projecting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {answeredTiles > 0 ? (
            <button
              type="button"
              onClick={() => onResetBoard(deck.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Progress
            </button>
          ) : null}
          <Link
            to={`/play/${deck.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            <Play className="h-4 w-4 fill-white" />
            Launch Fullscreen Whiteboard
          </Link>
        </div>
      </div>

      {/* Editable 4x4 Preview Grid */}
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
                onChange={(e) => handleCategoryNameChange(category.id, e.target.value)}
                className="w-full rounded-lg bg-white/10 px-2 py-1 text-center text-xs font-extrabold uppercase tracking-wide text-white placeholder-white/60 transition focus:bg-white/20"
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
                      ? "border-slate-200 bg-slate-100 text-slate-500"
                      : "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/50"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                      ${tile.points}
                    </span>
                    <span className="flex items-center gap-1">
                      {tile.isDailyDouble ? (
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-label="Daily Double" />
                      ) : null}
                      {tile.answered ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-label="Answered" />
                      ) : (
                        <Edit3 className="h-3.5 w-3.5 text-slate-400 opacity-0 transition group-hover:opacity-100" />
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug">
                    {tile.question}
                  </p>
                </button>
              );
            }),
          )}
        </div>
      </div>

      {/* Inline Tile Editor Modal */}
      {editingRef !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tile-editor-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 id="tile-editor-title" className="text-base font-bold text-slate-900">
                Edit Question Tile
              </h3>
              <button
                type="button"
                onClick={() => setEditingRef(null)}
                aria-label="Close tile editor"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTile} className="space-y-4 p-6">
              <div>
                <label htmlFor="edit-question" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Question (5–280 chars)
                </label>
                <textarea
                  id="edit-question"
                  rows={3}
                  minLength={5}
                  maxLength={280}
                  required
                  value={draftQuestion}
                  onChange={(e) => setDraftQuestion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="edit-answer" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Answer (1–200 chars)
                </label>
                <input
                  id="edit-answer"
                  type="text"
                  minLength={1}
                  maxLength={200}
                  required
                  value={draftAnswer}
                  onChange={(e) => setDraftAnswer(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
                />
              </div>

              <div>
                <label htmlFor="edit-hint" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Optional Hint (max 160 chars)
                </label>
                <input
                  id="edit-hint"
                  type="text"
                  maxLength={160}
                  value={draftHint}
                  onChange={(e) => setDraftHint(e.target.value)}
                  placeholder="Give students a gentle nudge without giving it away"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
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
                Mark as Daily Double (2× Points surprise!)
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingRef(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  Save Tile
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
