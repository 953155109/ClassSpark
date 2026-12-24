import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Team } from "../schemas/appSchema";
import type { JeopardyTile } from "../schemas/deckSchema";
import {
  playClick,
  playCorrect,
  playDailyDouble,
  playWrong,
} from "../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../utils/teamStyles";
import { useT } from "../i18n/useT";

interface QuestionModalProps {
  categoryName: string;
  tile: JeopardyTile | null;
  teams: readonly Team[];
  soundMuted: boolean;
  onAwardTeam: (teamId: string, points: number, tileId: string) => void;
  onMarkNoPoints: (tileId: string) => void;
  onClose: () => void;
}

const CONFETTI_PIECES = [
  { left: "8%", delay: "0s", color: "bg-amber-400" },
  { left: "16%", delay: "0.08s", color: "bg-indigo-400" },
  { left: "26%", delay: "0.14s", color: "bg-emerald-400" },
  { left: "36%", delay: "0.04s", color: "bg-rose-400" },
  { left: "46%", delay: "0.18s", color: "bg-cyan-400" },
  { left: "56%", delay: "0.06s", color: "bg-amber-300" },
  { left: "66%", delay: "0.12s", color: "bg-violet-400" },
  { left: "76%", delay: "0.02s", color: "bg-emerald-300" },
  { left: "85%", delay: "0.16s", color: "bg-rose-300" },
  { left: "92%", delay: "0.1s", color: "bg-indigo-300" },
] as const;

export function QuestionModal({
  categoryName,
  tile,
  teams,
  soundMuted,
  onAwardTeam,
  onMarkNoPoints,
  onClose,
}: QuestionModalProps) {
  const { t, lang } = useT();
  const [showDailyDoubleSplash, setShowDailyDoubleSplash] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [celebrationTeamName, setCelebrationTeamName] = useState<string | null>(null);
  const tileRef = useRef<JeopardyTile | null>(tile);
  const soundMutedRef = useRef(soundMuted);
  const closeTimerRef = useRef<number | null>(null);

  tileRef.current = tile;
  soundMutedRef.current = soundMuted;

  const tileId = tile?.id ?? null;

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    const activeTile = tileRef.current;
    if (tileId === null || activeTile === null) {
      return;
    }

    setShowHint(false);
    setAnswerRevealed(false);
    setCelebrationTeamName(null);

    if (activeTile.isDailyDouble && !activeTile.answered) {
      setShowDailyDoubleSplash(true);
      playDailyDouble(soundMutedRef.current);
    } else {
      setShowDailyDoubleSplash(false);
      playClick(soundMutedRef.current);
    }

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [tileId]);

  useEffect(() => {
    if (tileId === null) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tileId, onClose]);

  if (tile === null) {
    return null;
  }

  const effectivePoints = tile.isDailyDouble ? tile.points * 2 : tile.points;

  const handleAwardClick = (team: Team) => {
    if (celebrationTeamName !== null) {
      return;
    }
    playCorrect(soundMuted);
    setCelebrationTeamName(team.name);
    onAwardTeam(team.id, effectivePoints, tile.id);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onClose();
    }, 950);
  };

  const handleNoPointsClick = () => {
    playWrong(soundMuted);
    onMarkNoPoints(tile.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-slate-950/95 p-4 text-white backdrop-blur-md sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
    >
      {/* Celebratory Confetti Overlay */}
      {celebrationTeamName !== null ? (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {CONFETTI_PIECES.map((piece, index) => (
            <span
              key={`confetti-${index}`}
              className={`absolute top-0 h-4 w-3 animate-confetti-fall rounded-sm ${piece.color}`}
              style={{ left: piece.left, animationDelay: piece.delay }}
            />
          ))}
          <div className="flex h-full items-center justify-center">
            <div className="animate-daily-double-pop rounded-3xl border-2 border-emerald-300 bg-emerald-600/95 px-10 py-6 text-center shadow-2xl">
              <p className="text-sm font-extrabold uppercase tracking-widest text-emerald-100">
                {t("Points Awarded!", "加分成功！")}
              </p>
              <p className="mt-1 text-4xl font-black text-white sm:text-5xl">
                +{effectivePoints} → {celebrationTeamName}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-indigo-600 px-4 py-1.5 text-sm font-extrabold uppercase tracking-wider text-white sm:text-base">
            {categoryName}
          </span>
          <span
            className={`rounded-xl px-4 py-1.5 text-sm font-black sm:text-base ${
              tile.isDailyDouble
                ? "bg-amber-400 text-slate-950"
                : "bg-slate-800 text-amber-300"
            }`}
          >
            {tile.isDailyDouble
              ? t(`★ DAILY DOUBLE • ${effectivePoints} PTS`, `★ 双倍题 • ${effectivePoints} 分`)
              : `$${tile.points}`}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close question card"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
          {t("Back to Board", "返回棋盘")}
        </button>
      </div>

      {/* Center Stage */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-6">
        {showDailyDoubleSplash ? (
          <div className="animate-daily-double-pop flex flex-col items-center text-center">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-5 py-2 text-sm font-extrabold uppercase tracking-widest text-amber-300 ring-2 ring-amber-400/60">
              <Sparkles className="h-5 w-5" />
              {t("Surprise Bonus Tile!", "惊喜奖励格！")}
            </span>
            <h2
              id="question-modal-title"
              className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-6xl font-black tracking-tight text-transparent sm:text-8xl"
            >
              {t("DAILY DOUBLE!", "DAILY DOUBLE 双倍！")}
            </h2>
            <p className="mt-4 text-2xl font-bold text-white sm:text-3xl">
              {lang === "zh" ? (<>这道题价值 <span className="text-amber-300">{effectivePoints} 分</span>（2 倍分值）！</>) : (<>This clue is worth <span className="text-amber-300">{effectivePoints} points</span> (2× value)!</>)}
            </p>
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                setShowDailyDoubleSplash(false);
              }}
              className="mt-8 rounded-2xl bg-amber-400 px-8 py-4 text-lg font-black text-slate-950 shadow-xl shadow-amber-500/30 transition hover:scale-105 hover:bg-amber-300"
            >
              {t("Reveal the Question →", "揭晓题目 →")}
            </button>
          </div>
        ) : (
          <div className="animate-card-reveal w-full rounded-3xl border-2 border-slate-700 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center shadow-2xl sm:p-12">
            <h2
              id="question-modal-title"
              className="text-2xl font-extrabold leading-snug tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-tight"
            >
              {tile.question}
            </h2>

            {/* Optional Hint & Answer Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {tile.hint ? (
                <button
                  type="button"
                  onClick={() => {
                    playClick(soundMuted);
                    setShowHint((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border border-amber-400/50 bg-amber-500/15 px-5 py-3 text-sm font-bold text-amber-200 transition hover:bg-amber-500/25 sm:text-base"
                >
                  <Lightbulb className="h-5 w-5 text-amber-300" />
                  {showHint ? t("Hide Hint", "隐藏提示") : t("Show Hint", "显示提示")}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  setAnswerRevealed((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 sm:text-base"
              >
                <Eye className="h-5 w-5" />
                {answerRevealed ? t("Hide Answer", "隐藏答案") : t("Reveal Answer", "翻转看答案")}
              </button>
            </div>

            {showHint && tile.hint ? (
              <div className="mx-auto mt-6 max-w-2xl rounded-2xl border border-amber-400/40 bg-amber-500/10 px-6 py-3.5 text-base font-semibold text-amber-200 sm:text-lg">
                💡 {t("Hint", "提示")}: {tile.hint}
              </div>
            ) : null}

            {answerRevealed ? (
              <div className="animate-card-reveal mx-auto mt-6 max-w-3xl rounded-2xl border-2 border-emerald-400/60 bg-emerald-950/60 px-6 py-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  {t("Correct Answer", "正确答案")}
                </p>
                <p className="mt-2 text-2xl font-black text-white sm:text-3xl">
                  {tile.answer}
                </p>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Bottom Scoring Bar */}
      {!showDailyDoubleSplash ? (
        <div className="mx-auto w-full max-w-6xl rounded-2xl border border-slate-800 bg-slate-900/90 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-slate-400">
              {t(`Award +${effectivePoints} to:`, `给以下小组加 ${effectivePoints} 分:`)}
            </span>
            {teams.map((team) => {
              const style = TEAM_COLOR_STYLES[team.color];
              return (
                <button
                  key={team.id}
                  type="button"
                  disabled={celebrationTeamName !== null}
                  onClick={() => handleAwardClick(team)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:scale-105 disabled:opacity-60 sm:text-base ${style.bgSolid} ${style.bgHover}`}
                >
                  <span>{team.name}</span>
                  <span className="rounded-lg bg-black/25 px-2 py-0.5 text-xs">
                    +{effectivePoints}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              disabled={celebrationTeamName !== null}
              onClick={handleNoPointsClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-rose-600/80 hover:text-white"
            >
              <XCircle className="h-4 w-4" />
              {t("No Points", "无人得分")}
            </button>
          </div>
        </div>
      ) : (
        <div className="h-12" />
      )}
    </div>
  );
}
