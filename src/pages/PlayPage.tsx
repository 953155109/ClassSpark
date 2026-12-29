import {
  AlertCircle,
  ArrowLeft,
  BookmarkPlus,
  History,
  Laptop,
  Maximize2,
  Minimize2,
  Monitor,
  Radio,
  RotateCcw,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { EphemeralRoomModal } from "../components/EphemeralRoomModal";
import { FloatingTeacherDock } from "../components/FloatingTeacherDock";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { EscapeLockEngine } from "../components/engines/EscapeLockEngine";
import { FourCornersEngine } from "../components/engines/FourCornersEngine";
import { JeopardyBattleEngine } from "../components/engines/JeopardyBattleEngine";
import { StepExplorerEngine } from "../components/engines/StepExplorerEngine";
import { TouchSortEngine } from "../components/engines/TouchSortEngine";
import { VocabMatchEngine } from "../components/engines/VocabMatchEngine";
import { loadTemplateById } from "../data/templateCatalogLoader";
import { useT } from "../i18n/useT";
import {
  InteractiveDeckSchema,
  getEngineLabel,
  type InteractiveDeck,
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

  const [previewAnsweredIds, setPreviewAnsweredIds] = useState<string[]>([]);
  const [hadProgressOnMount, setHadProgressOnMount] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [ephemeralRoom, setEphemeralRoom] = useState<EphemeralRoom | null>(() =>
    deckId !== undefined ? loadEphemeralRoom(deckId) : null,
  );

  const [lazyTemplate, setLazyTemplate] = useState<InteractiveDeck | null>(null);
  const [loadingTemplateId, setLoadingTemplateId] = useState<string | null>(null);

  const savedDeck = decks.find((item) => item.id === deckId) ?? null;

  useEffect(() => {
    if (savedDeck !== null || deckId === undefined) {
      setLazyTemplate(null);
      setLoadingTemplateId(null);
      return;
    }
    let cancelled = false;
    setLoadingTemplateId(deckId);
    void loadTemplateById(deckId)
      .then((found) => {
        if (!cancelled) {
          setLazyTemplate(found ?? null);
          setLoadingTemplateId(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLazyTemplate(null);
          setLoadingTemplateId(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [deckId, savedDeck]);

  const deck =
    savedDeck ?? (lazyTemplate !== null && lazyTemplate.id === deckId ? lazyTemplate : null);
  const isSavedDeck = savedDeck !== null;
  const isLoadingTemplate =
    savedDeck === null &&
    deckId !== undefined &&
    loadingTemplateId === deckId;

  useEffect(() => {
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
    if (isLoadingTemplate) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/30 border-t-indigo-400" />
        <p className="mt-4 text-sm font-bold text-slate-300">
          {t("Loading interactive board...", "正在加载互动棋盘...")}
        </p>
      </div>
    );
  }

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

  if (isLoadingTemplate) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500/30 border-t-indigo-400" />
        <p className="mt-4 text-sm font-bold text-slate-300">
          {t("Loading interactive board...", "正在加载互动棋盘...")}
        </p>
      </div>
    );
  }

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
          <JeopardyBattleEngine
            key={deck.id}
            deck={deck}
            teams={teams}
            soundMuted={soundMuted}
            isCompact={isCompact}
            isTileAnswered={isTileAnswered}
            onAwardTeam={(teamId, points, tileId) => {
              adjustTeamScore(teamId, points);
              handleMarkTileAnswered(tileId);
            }}
            onMarkNoPoints={handleMarkTileAnswered}
            onResetBoard={handleResetBoard}
          />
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
