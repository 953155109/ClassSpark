import { LayoutGrid, RotateCcw } from "lucide-react";
import { DeckCoverCard } from "../DeckCoverCard";
import { useT } from "../../i18n/useT";
import type { InteractiveDeck } from "../../schemas/deckSchema";

export interface MyDecksGridProps {
  decks: readonly InteractiveDeck[];
  editingDeckId: string | null;
  onEditDeck: (deckId: string) => void;
  onDeleteDeck: (deckId: string) => void;
  onRestoreStarterDecks: () => void;
  onOpenTemplates: () => void;
}

export function MyDecksGrid({
  decks,
  editingDeckId,
  onEditDeck,
  onDeleteDeck,
  onRestoreStarterDecks,
  onOpenTemplates,
}: MyDecksGridProps) {
  const { t } = useT();

  if (decks.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
        <LayoutGrid className="mx-auto h-10 w-10 text-indigo-500" />
        <h2 className="mt-3 text-xl font-bold text-slate-900">
          {t("Your courseware library is empty", "你的课件库是空的")}
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
          {t(
            "Browse all 93 curriculum templates or generate a custom interactive deck with AI.",
            "浏览模板馆里的全部 93 套课件，或让 AI 为你生成新课件。",
          )}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onRestoreStarterDecks}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            {t("Restore 5 Starter Decks", "恢复 5 套示例课件")}
          </button>
          <button
            type="button"
            onClick={onOpenTemplates}
            className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800"
          >
            {t("Open Template Gallery 93", "打开模板馆 93")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {decks.map((deck) => (
        <DeckCoverCard
          key={deck.id}
          deck={deck}
          variant="library"
          isSelected={editingDeckId === deck.id}
          onEdit={() => onEditDeck(deck.id)}
          onDelete={() => onDeleteDeck(deck.id)}
        />
      ))}
    </div>
  );
}
