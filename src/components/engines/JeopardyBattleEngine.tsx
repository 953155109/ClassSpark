import { Check, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { QuestionModal } from "../QuestionModal";
import { useT } from "../../i18n/useT";
import type { Team } from "../../schemas/appSchema";
import type { JeopardyEngineDeck, JeopardyTile } from "../../schemas/deckSchema";
import { playClick } from "../../utils/soundEngine";

const CATEGORY_COLORS = [
  "from-indigo-600 to-indigo-700 border-indigo-400/50",
  "from-emerald-600 to-emerald-700 border-emerald-400/50",
  "from-amber-500 to-amber-600 border-amber-300/60",
  "from-rose-600 to-rose-700 border-rose-400/50",
] as const;

interface ActiveTileSelection {
  categoryName: string;
  tile: JeopardyTile;
}

export interface JeopardyBattleEngineProps {
  deck: JeopardyEngineDeck;
  teams: readonly Team[];
  soundMuted: boolean;
  isCompact: boolean;
  isTileAnswered: (tile: JeopardyTile) => boolean;
  onAwardTeam: (teamId: string, points: number, tileId: string) => void;
  onMarkNoPoints: (tileId: string) => void;
  onResetBoard: () => void;
}

export function JeopardyBattleEngine({
  deck,
  teams,
  soundMuted,
  isCompact,
  isTileAnswered,
  onAwardTeam,
  onMarkNoPoints,
  onResetBoard,
}: JeopardyBattleEngineProps) {
  const { t } = useT();
  const [selectedTile, setSelectedTile] = useState<ActiveTileSelection | null>(null);

  useEffect(() => {
    setSelectedTile(null);
  }, [deck.id]);

  const totalTiles = deck.categories.reduce((sum, cat) => sum + cat.tiles.length, 0);
  const answeredTiles = deck.categories.reduce(
    (sum, cat) => sum + cat.tiles.filter((tile) => isTileAnswered(tile)).length,
    0,
  );
  const allComplete = answeredTiles === totalTiles && totalTiles > 0;

  return (
    <>
      <div
        className={`mx-auto flex min-h-0 w-full flex-1 flex-col ${
          isCompact ? "pb-16" : "max-w-[1600px] pb-20 sm:pb-24"
        }`}
      >
        {allComplete ? (
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-950/70 px-5 py-2.5 text-sm font-bold text-emerald-100">
            <span>
              🎉{" "}
              {t(
                "Board complete! Check the Team Scoreboard below or start a fresh rematch.",
                "棋盘已全部完成！查看下方小组计分板，或重新开始一局。",
              )}
            </span>
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                onResetBoard();
              }}
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              {t("Play Again", "再玩一次")}
            </button>
          </div>
        ) : null}

        <div
          className={`grid min-h-0 flex-1 grid-cols-4 grid-rows-[auto_repeat(4,minmax(0,1fr))] ${
            isCompact ? "gap-2" : "gap-2.5 sm:gap-3.5"
          }`}
        >
          {deck.categories.map((category, idx) => (
            <div
              key={category.id}
              className={`flex items-center justify-center rounded-2xl border bg-gradient-to-b text-center shadow-lg ${
                isCompact ? "px-2 py-2" : "px-2 py-3 sm:px-4 sm:py-4"
              } ${CATEGORY_COLORS[idx] ?? CATEGORY_COLORS[0]}`}
            >
              <span
                className={`line-clamp-2 font-black uppercase tracking-wide text-white ${
                  isCompact
                    ? "text-xs sm:text-sm lg:text-base"
                    : "text-xs sm:text-base lg:text-xl"
                }`}
              >
                {category.name}
              </span>
            </div>
          ))}

          {[0, 1, 2, 3].map((rowIndex) =>
            deck.categories.map((category) => {
              const tile = category.tiles[rowIndex];
              if (tile === undefined) {
                return null;
              }
              const answered = isTileAnswered(tile);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() =>
                    setSelectedTile({
                      categoryName: category.name,
                      tile: { ...tile, answered },
                    })
                  }
                  aria-label={`${category.name} for ${tile.points} points${
                    answered ? " (already answered)" : ""
                  }`}
                  className={`group relative flex min-h-0 flex-col items-center justify-center rounded-2xl border-2 transition-all duration-150 ${
                    answered
                      ? "border-slate-800 bg-slate-900/50 text-slate-600 hover:border-slate-600 hover:text-slate-400"
                      : "border-indigo-500/40 bg-gradient-to-b from-slate-900 to-indigo-950/90 text-amber-300 shadow-lg hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-amber-400/15"
                  }`}
                >
                  {answered ? (
                    <div className="flex flex-col items-center gap-1">
                      <Check className="h-7 w-7 text-slate-600 sm:h-9 sm:w-9" />
                      <span className="text-xs font-bold line-through sm:text-sm">
                        ${tile.points}
                      </span>
                    </div>
                  ) : (
                    <span
                      className={`font-black tracking-tight tabular-nums ${
                        isCompact
                          ? "text-2xl sm:text-4xl lg:text-[2.75rem]"
                          : "text-3xl sm:text-5xl lg:text-6xl"
                      }`}
                    >
                      ${tile.points}
                    </span>
                  )}
                  {!answered && tile.isDailyDouble ? (
                    <Star className="sr-only" aria-hidden="true" />
                  ) : null}
                </button>
              );
            }),
          )}
        </div>
      </div>

      <QuestionModal
        categoryName={selectedTile?.categoryName ?? ""}
        tile={
          selectedTile !== null
            ? {
                ...selectedTile.tile,
                answered: isTileAnswered(selectedTile.tile),
              }
            : null
        }
        teams={[...teams]}
        soundMuted={soundMuted}
        onAwardTeam={onAwardTeam}
        onMarkNoPoints={onMarkNoPoints}
        onClose={() => setSelectedTile(null)}
      />
    </>
  );
}
