import {
  AlertCircle,
  ArrowLeft,
  BookmarkPlus,
  Check,
  History,
  Laptop,
  Maximize2,
  Minimize2,
  Monitor,
  Radio,
  RotateCcw,
  Star,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { EphemeralRoomModal } from "../components/EphemeralRoomModal";
import { FloatingTeacherDock } from "../components/FloatingTeacherDock";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { QuestionModal } from "../components/QuestionModal";
import { EscapeLockEngine } from "../components/engines/EscapeLockEngine";
import { FourCornersEngine } from "../components/engines/FourCornersEngine";
import { StepExplorerEngine } from "../components/engines/StepExplorerEngine";
import { TouchSortEngine } from "../components/engines/TouchSortEngine";
import { VocabMatchEngine } from "../components/engines/VocabMatchEngine";
import { getTemplateById } from "../data/templateCatalog93";
import { useT } from "../i18n/useT";
import {
  InteractiveDeckSchema,
  getEngineLabel,
  type JeopardyTile,
} from "../schemas/deckSchema";
import { DisplayModeSchema } from "../schemas/authSchema";
import {
  createEphemeralRoom,
  destroyEphemeralRoom,
  loadEphemeralRoom,
  saveEphemeralRoom,
  type EphemeralRoom,
} from "../schemas/ephemeralRoomSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { useTeacherAuthStore } from "../store/useTeacherAuthStore";
import { trackWhiteboardLaunched } from "../utils/analytics";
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
  const [searchParams] = useSearchParams();
  const { t, lang } = useT();

  const displayMode = useTeacherAuthStore((state) => state.displayMode);
  const setDisplayMode = useTeacherAuthStore((state) => state.setDisplayMode);
  const isCompact = displayMode === "chromebook_13";

  const modeParam = searchParams.get("mode");
  useEffect(() => {
    if (modeParam === null) {
      return;
    }
    const parsed = DisplayModeSchema.safeParse(modeParam);
    if (parsed.success) {
      setDisplayMode(parsed.data);
    }
  }, [modeParam, setDisplayMode]);

  const decks = useClassSparkStore((state) => state.decks);
  const teams = useClassSparkStore((state) => state.teams);
  const soundMuted = useClassSparkStore((state) => state.soundMuted);
  const recoveredFromStorage = useClassSparkStore((state) => state.recoveredFromStorage);

  const addDeck = useClassSparkStore((state) => state.addDeck);
  const markTileAnswered = useClassSparkStore((state) => state.markTileAnswered);
  const resetBoard = useClassSparkStore((state) => state.resetBoard);
  const adjustTeamScore = useClassSparkStore((state) => state.adjustTeamScore);
  const setActiveSession = useClassSparkStore((state) => state.setActiveSession);
  const dismissRecoveryBanner = useClassSparkStore((state) => state.dismissRecoveryBanner);

  const [selectedTile, setSelectedTile] = useState<ActiveTileSelection | null>(null);
  const [previewAnsweredIds, setPreviewAnsweredIds] = useState<string[]>([]);
  const [hadProgressOnMount, setHadProgressOnMount] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [ephemeralRoom, setEphemeralRoom] = useState<EphemeralRoom | null>(() =>
    deckId !== undefined ? loadEphemeralRoom(deckId) : null,
  );

  const savedDeck = decks.find((item) => item.id === deckId) ?? null;
  const deck =
    savedDeck ?? (deckId !== undefined ? getTemplateById(deckId) ?? null : null);
  const isSavedDeck = savedDeck !== null;

  useEffect(() => {
    setSelectedTile(null);
    setPreviewAnsweredIds([]);
    setEphemeralRoom(deckId !== undefined ? loadEphemeralRoom(deckId) : null);
    const initialSaved =
      deckId !== undefined
        ? useClassSparkStore.getState().decks.find((item) => item.id === deckId)
        : undefined;
    const hasExistingProgress =
      initialSaved !== undefined &&
      initialSaved.engineType === "jeopardy_battle" &&
      initialSaved.categories.some((cat) => cat.tiles.some((tile) => tile.answered));
    setHadProgressOnMount(hasExistingProgress);
  }, [deckId]);

  const deckKeyId = deck?.id ?? null;
  const deckEngineType = deck?.engineType ?? null;
  useEffect(() => {
    if (deckKeyId === null || deckEngineType === null) {
      return;
    }
    trackWhiteboardLaunched({
      engineType: deckEngineType,
      displayMode: useTeacherAuthStore.getState().displayMode,
    });
  }, [deckKeyId, deckEngineType]);

  const handleCreateRoom = useCallback(() => {
    if (deck === null) {
      return;
    }
    const created = createEphemeralRoom(deck.id);
    saveEphemeralRoom(created);
    setEphemeralRoom(created);
  }, [deck]);

  const handleUpdateRoom = useCallback((next: EphemeralRoom) => {
    saveEphemeralRoom(next);
    setEphemeralRoom(next);
  }, []);

  const handleDestroyRoom = useCallback(() => {
    destroyEphemeralRoom();
    setEphemeralRoom(null);
  }, []);

  useEffect(() => {
    if (deck !== null && isSavedDeck) {
      setActiveSession({
        deckId: deck.id,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [deck?.id, isSavedDeck, setActiveSession]);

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
      // Ignore fullscreen denial in restricted environments.
    }
  };

  if (deck === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <AlertCircle className="h-12 w-12 text-amber-400" />
        <h1 className="mt-4 text-2xl font-extrabold">
          {t("Interactive deck not found", "未找到互动课件")}
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          {t(
            "This deck may have been deleted from your browser storage. Return to Courseware Studio or launch our built-in 5th Grade Science board.",
            "这个课件可能已被删除。请返回互动课件工作室，或启动内置的 5 年级科学示范棋盘。",
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/app"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
          >
            {t("Back to Studio", "返回工作室")}
          </Link>
          <Link
            to="/play/demo-ecosystems"
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-800"
          >
            {t("Play Demo Board", "试玩 Demo 棋盘")}
          </Link>
        </div>
      </div>
    );
  }

  const isJeopardy = deck.engineType === "jeopardy_battle";
  const isTileAnswered = (tile: JeopardyTile) =>
    isSavedDeck ? tile.answered : previewAnsweredIds.includes(tile.id);

  const handleMarkTileAnswered = (tileId: string) => {
    if (isSavedDeck) {
      markTileAnswered(deck.id, tileId, true);
      return;
    }
    setPreviewAnsweredIds((prev) =>
      prev.includes(tileId) ? prev : [...prev, tileId],
    );
  };

  const handleResetBoard = () => {
    setHadProgressOnMount(false);
    if (isSavedDeck) {
      resetBoard(deck.id);
      return;
    }
    setPreviewAnsweredIds([]);
  };

  const handleSaveToLibrary = () => {
    playClick(soundMuted);
    const cloned: unknown = JSON.parse(JSON.stringify(deck));
    const parsed = InteractiveDeckSchema.safeParse(cloned);
    if (!parsed.success) {
      return;
    }
    if (
      parsed.data.engineType === "jeopardy_battle" &&
      previewAnsweredIds.length > 0
    ) {
      const answeredSet = new Set(previewAnsweredIds);
      addDeck({
        ...parsed.data,
        categories: parsed.data.categories.map((cat) => ({
          ...cat,
          tiles: cat.tiles.map((tile) => ({
            ...tile,
            answered: answeredSet.has(tile.id) || tile.answered,
          })),
        })),
      });
      setPreviewAnsweredIds([]);
      return;
    }
    addDeck(parsed.data);
  };

  const totalTiles = isJeopardy
    ? deck.categories.reduce((sum, cat) => sum + cat.tiles.length, 0)
    : 0;
  const answeredTiles = isJeopardy
    ? deck.categories.reduce(
        (sum, cat) => sum + cat.tiles.filter((tile) => isTileAnswered(tile)).length,
        0,
      )
    : 0;
  const allComplete = isJeopardy && answeredTiles === totalTiles && totalTiles > 0;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-950 text-white">
      {/* Shared Whiteboard Top Bar */}
      <header
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 ${
          isCompact ? "px-3 py-1.5" : "px-4 py-2.5 sm:px-6"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/app"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{t("Studio", "课件库")}</span>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-xl">
              {deck.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-400">
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-indigo-300">
                {getEngineLabel(deck.engineType, lang)}
              </span>
              <span>{deck.gradeLevel}</span>
              {deck.standardCode ? (
                <>
                  <span>•</span>
                  <span className="text-emerald-300">{deck.standardCode}</span>
                </>
              ) : null}
              {isJeopardy ? (
                <>
                  <span>•</span>
                  <span>
                    {answeredTiles} / {totalTiles} {t("answered", "已答")}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitch tone="dark" />
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              setDisplayMode(isCompact ? "whiteboard_16_9" : "chromebook_13");
            }}
            title={
              isCompact
                ? t("Switch to 16:9 Whiteboard Mode", "切换为 16:9 白板大屏模式")
                : t("Switch to 13\" Chromebook Mode", "切换为 13 寸 Chromebook 紧凑模式")
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 transition hover:border-indigo-400/60 hover:bg-slate-800 hover:text-white"
          >
            {isCompact ? (
              <>
                <Laptop className="h-4 w-4 text-emerald-400" />
                <span className="hidden md:inline">13&quot; Chromebook</span>
              </>
            ) : (
              <>
                <Monitor className="h-4 w-4 text-indigo-400" />
                <span className="hidden md:inline">16:9 Board</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              setRoomModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:border-emerald-400/60 hover:bg-slate-800 hover:text-white"
          >
            <Radio className="h-4 w-4 text-emerald-400" />
            <span className="hidden sm:inline">{t("Buzz-In", "抢答器")}</span>
            {ephemeralRoom !== null ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {ephemeralRoom.participants.length}
              </span>
            ) : null}
          </button>
          {!isSavedDeck ? (
            <button
              type="button"
              onClick={handleSaveToLibrary}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-950/60 px-3 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900/70 hover:text-white"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span className="hidden sm:inline">
                {t("Save to My Decks", "保存到我的课件")}
              </span>
            </button>
          ) : null}
          {isJeopardy ? (
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                handleResetBoard();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">{t("Reset Board", "重置棋盘")}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span className="hidden sm:inline">{t("Exit", "退出全屏")}</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span className="hidden sm:inline">{t("Fullscreen", "全屏")}</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Recovery Toast */}
      {isJeopardy && isSavedDeck && recoveredFromStorage && hadProgressOnMount && answeredTiles > 0 ? (
        <div className="mx-4 mt-2 flex shrink-0 items-center justify-between gap-2 rounded-xl border border-indigo-400/40 bg-indigo-950/70 px-4 py-1.5 text-xs text-indigo-100 sm:mx-6">
          <span className="inline-flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-indigo-300" />
            {t(
              `Live match recovered from local browser storage (${answeredTiles}/${totalTiles} tiles already played).`,
              `已从本地浏览器存储恢复对局（已玩 ${answeredTiles}/${totalTiles} 格）。`,
            )}
          </span>
          <button
            type="button"
            onClick={dismissRecoveryBanner}
            className="font-bold text-indigo-200 hover:text-white"
          >
            {t("Dismiss", "忽略")}
          </button>
        </div>
      ) : null}

      {/* Engine Stage */}
      <main
        className={`flex min-h-0 flex-1 flex-col overflow-y-auto ${
          isCompact
            ? "px-3 pb-1 pt-2"
            : "px-3 pb-2 pt-3 sm:px-6 sm:pt-4"
        }`}
      >
        {deck.engineType === "jeopardy_battle" ? (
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
                    handleResetBoard();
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
        ) : deck.engineType === "touch_sort" ? (
          <TouchSortEngine
            key={deck.id}
            deck={deck}
            teams={teams}
            soundMuted={soundMuted}
            onAwardTeam={adjustTeamScore}
          />
        ) : deck.engineType === "escape_lock" ? (
          <EscapeLockEngine
            key={deck.id}
            deck={deck}
            teams={teams}
            soundMuted={soundMuted}
            onAwardTeam={adjustTeamScore}
          />
        ) : deck.engineType === "four_corners" ? (
          <FourCornersEngine key={deck.id} deck={deck} soundMuted={soundMuted} />
        ) : deck.engineType === "step_explorer" ? (
          <StepExplorerEngine
            key={deck.id}
            deck={deck}
            teams={teams}
            soundMuted={soundMuted}
            onAwardTeam={adjustTeamScore}
          />
        ) : (
          <VocabMatchEngine
            key={deck.id}
            deck={deck}
            teams={teams}
            soundMuted={soundMuted}
            onAwardTeam={adjustTeamScore}
          />
        )}
      </main>

      {/* Jeopardy Question Modal */}
      {isJeopardy ? (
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
          teams={teams}
          soundMuted={soundMuted}
          onAwardTeam={(teamId, points, tileId) => {
            adjustTeamScore(teamId, points);
            handleMarkTileAnswered(tileId);
          }}
          onMarkNoPoints={(tileId) => {
            handleMarkTileAnswered(tileId);
          }}
          onClose={() => setSelectedTile(null)}
        />
      ) : null}

      {/* Persistent Collapsible Floating Teacher Dock across ALL 6 engines */}
      <FloatingTeacherDock />

      <EphemeralRoomModal
        isOpen={roomModalOpen}
        room={ephemeralRoom}
        deckTitle={deck.title}
        soundMuted={soundMuted}
        onCreateRoom={handleCreateRoom}
        onUpdateRoom={handleUpdateRoom}
        onDestroyRoom={handleDestroyRoom}
        onClose={() => setRoomModalOpen(false)}
      />
    </div>
  );
}
