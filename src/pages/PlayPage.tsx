import {
  AlertCircle,
  ArrowLeft,
  Check,
  History,
  Maximize2,
  Minimize2,
  RotateCcw,
  Star,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FloatingTeacherDock } from "../components/FloatingTeacherDock";
import { QuestionModal } from "../components/QuestionModal";
import type { JeopardyTile } from "../schemas/deckSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { playClick } from "../utils/soundEngine";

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

export function PlayPage() {
  const { deckId } = useParams<{ deckId: string }>();

  const decks = useClassSparkStore((state) => state.decks);
  const teams = useClassSparkStore((state) => state.teams);
  const soundMuted = useClassSparkStore((state) => state.soundMuted);
  const recoveredFromStorage = useClassSparkStore((state) => state.recoveredFromStorage);

  const markTileAnswered = useClassSparkStore((state) => state.markTileAnswered);
  const resetBoard = useClassSparkStore((state) => state.resetBoard);
  const adjustTeamScore = useClassSparkStore((state) => state.adjustTeamScore);
  const setActiveSession = useClassSparkStore((state) => state.setActiveSession);
  const dismissRecoveryBanner = useClassSparkStore((state) => state.dismissRecoveryBanner);

  const [selectedTile, setSelectedTile] = useState<ActiveTileSelection | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const deck = decks.find((item) => item.id === deckId) ?? null;

  useEffect(() => {
    if (deck !== null) {
      setActiveSession({
        deckId: deck.id,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [deck?.id, setActiveSession]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleToggleFullscreen = async () => {
    playClick(soundMuted);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked by browser sandbox/iframe permissions.
    }
  };

  if (deck === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <AlertCircle className="h-12 w-12 text-amber-400" />
        <h1 className="mt-4 text-2xl font-extrabold">Game board not found</h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          This deck may have been deleted from your browser storage. Return to the studio or launch our built-in 5th Grade Science demo board.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/app"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
          >
            Back to Studio
          </Link>
          <Link
            to="/play/demo-ecosystems"
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-800"
          >
            Play Demo Board
          </Link>
        </div>
      </div>
    );
  }

  const totalTiles = deck.categories.reduce((sum, cat) => sum + cat.tiles.length, 0);
  const answeredTiles = deck.categories.reduce(
    (sum, cat) => sum + cat.tiles.filter((tile) => tile.answered).length,
    0,
  );
  const allComplete = answeredTiles === totalTiles && totalTiles > 0;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-white">
      {/* Top Whiteboard Control Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/app"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Studio</span>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-xl">
              {deck.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-400">
              <span className="text-indigo-300">{deck.gradeLevel}</span>
              {deck.standardCode ? (
                <>
                  <span>•</span>
                  <span className="text-emerald-300">{deck.standardCode}</span>
                </>
              ) : null}
              <span>•</span>
              <span>
                {answeredTiles} / {totalTiles} answered
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              resetBoard(deck.id);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Reset Board</span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span className="hidden sm:inline">Exit</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Subtle Recovery Notice Toast */}
      {recoveredFromStorage && answeredTiles > 0 ? (
        <div className="mx-4 mt-2 flex shrink-0 items-center justify-between gap-2 rounded-xl border border-indigo-400/40 bg-indigo-950/70 px-4 py-1.5 text-xs text-indigo-100 sm:mx-6">
          <span className="inline-flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-indigo-300" />
            Live match recovered from local browser storage ({answeredTiles}/{totalTiles} tiles already played).
          </span>
          <button
            type="button"
            onClick={dismissRecoveryBanner}
            className="font-bold text-indigo-200 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Main 4x4 Battle Grid */}
      <main className="flex min-h-0 flex-1 flex-col px-3 pb-20 pt-3 sm:px-6 sm:pb-24 sm:pt-4">
        {allComplete ? (
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/50 bg-emerald-950/70 px-5 py-2.5 text-sm font-bold text-emerald-100">
            <span>
              🎉 Board complete! Check the Team Scoreboard below or start a fresh rematch.
            </span>
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                resetBoard(deck.id);
              }}
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Play Again
            </button>
          </div>
        ) : null}

        <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-[auto_repeat(4,minmax(0,1fr))] gap-2.5 sm:gap-3.5">
          {/* Category Headers */}
          {deck.categories.map((category, idx) => (
            <div
              key={category.id}
              className={`flex items-center justify-center rounded-2xl border bg-gradient-to-b px-2 py-3 text-center shadow-lg sm:px-4 sm:py-4 ${
                CATEGORY_COLORS[idx] ?? CATEGORY_COLORS[0]
              }`}
            >
              <span className="line-clamp-2 text-xs font-black uppercase tracking-wide text-white sm:text-base lg:text-xl">
                {category.name}
              </span>
            </div>
          ))}

          {/* 4x4 Point Tiles */}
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
                  onClick={() =>
                    setSelectedTile({ categoryName: category.name, tile })
                  }
                  aria-label={`${category.name} for ${tile.points} points${
                    tile.answered ? " (already answered)" : ""
                  }`}
                  className={`group relative flex min-h-0 flex-col items-center justify-center rounded-2xl border-2 transition-all duration-150 ${
                    tile.answered
                      ? "border-slate-800 bg-slate-900/50 text-slate-600 hover:border-slate-600 hover:text-slate-400"
                      : "border-indigo-500/40 bg-gradient-to-b from-slate-900 to-indigo-950/90 text-amber-300 shadow-lg hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-amber-400/15"
                  }`}
                >
                  {tile.answered ? (
                    <div className="flex flex-col items-center gap-1">
                      <Check className="h-7 w-7 text-slate-600 sm:h-9 sm:w-9" />
                      <span className="text-xs font-bold line-through sm:text-sm">
                        ${tile.points}
                      </span>
                    </div>
                  ) : (
                    <span className="text-3xl font-black tracking-tight tabular-nums sm:text-5xl lg:text-6xl">
                      ${tile.points}
                    </span>
                  )}

                  {!tile.answered && tile.isDailyDouble ? (
                    <Star
                      className="sr-only"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            }),
          )}
        </div>
      </main>

      {/* Fullscreen Question Modal */}
      <QuestionModal
        categoryName={selectedTile?.categoryName ?? ""}
        tile={selectedTile?.tile ?? null}
        teams={teams}
        soundMuted={soundMuted}
        onAwardTeam={(teamId, points, tileId) => {
          adjustTeamScore(teamId, points);
          markTileAnswered(deck.id, tileId, true);
        }}
        onMarkNoPoints={(tileId) => {
          markTileAnswered(deck.id, tileId, true);
        }}
        onClose={() => setSelectedTile(null)}
      />

      {/* Persistent Collapsible Floating Teacher Dock */}
      <FloatingTeacherDock />
    </div>
  );
}
