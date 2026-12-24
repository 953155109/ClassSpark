import {
  CheckCircle2,
  Lightbulb,
  Lock,
  LockOpen,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useT } from "../../i18n/useT";
import type { Team } from "../../schemas/appSchema";
import type { EscapeLockEngineDeck } from "../../schemas/deckSchema";
import { playClick, playCorrect, playDailyDouble, playWrong } from "../../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../../utils/teamStyles";

interface EscapeLockEngineProps {
  deck: EscapeLockEngineDeck;
  teams: readonly Team[];
  soundMuted: boolean;
  onAwardTeam: (teamId: string, points: number) => void;
}

export function EscapeLockEngine({
  deck,
  teams,
  soundMuted,
  onAwardTeam,
}: EscapeLockEngineProps) {
  const { t } = useT();
  const [unlockedStages, setUnlockedStages] = useState<boolean[]>([
    false,
    false,
    false,
    false,
  ]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [wrongOption, setWrongOption] = useState<number | null>(null);
  const [awardedTeamName, setAwardedTeamName] = useState<string | null>(null);

  const allUnlocked = unlockedStages.every(Boolean);
  const activeStage = deck.stages[activeIndex];

  const handleChooseOption = (optionIndex: number) => {
    if (activeStage === undefined || unlockedStages[activeIndex]) {
      return;
    }
    if (optionIndex === activeStage.correctIndex) {
      setWrongOption(null);
      const next = unlockedStages.map((val, i) => (i === activeIndex ? true : val));
      setUnlockedStages(next);
      if (next.every(Boolean)) {
        playDailyDouble(soundMuted);
      } else {
        playCorrect(soundMuted);
      }
    } else {
      playWrong(soundMuted);
      setWrongOption(optionIndex);
    }
  };

  const handleReset = () => {
    playClick(soundMuted);
    setUnlockedStages([false, false, false, false]);
    setActiveIndex(0);
    setShowHint(false);
    setWrongOption(null);
    setAwardedTeamName(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between gap-3 pb-20 pt-1">
      {/* Vault Passcode Strip */}
      <div className="rounded-3xl border border-slate-700 bg-slate-900/95 p-3.5 text-center shadow-xl sm:p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-amber-300">
          {allUnlocked ? <LockOpen className="h-4 w-4 text-emerald-400" /> : <Lock className="h-4 w-4" />}
          {allUnlocked ? t("VAULT UNLOCKED!", "密码箱已开启！") : t("4-Digit Classroom Vault", "4 位数字密码箱")}
        </p>
        <p className="mx-auto mt-1 max-w-2xl text-xs text-slate-400 sm:text-sm">
          {allUnlocked ? deck.victoryMessage : deck.storyIntro}
        </p>

        <div className="mt-2.5 flex items-center justify-center gap-3 sm:gap-4">
          {deck.stages.map((stage, idx) => {
            const unlocked = unlockedStages[idx] === true;
            const isCurrent = !allUnlocked && activeIndex === idx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  setActiveIndex(idx);
                  setShowHint(false);
                  setWrongOption(null);
                }}
                className={`flex h-16 w-14 flex-col items-center justify-center rounded-2xl border-2 transition sm:h-[4.5rem] sm:w-16 ${
                  unlocked
                    ? "border-emerald-400 bg-emerald-950/80 text-emerald-300 shadow-lg shadow-emerald-500/20"
                    : isCurrent
                      ? "scale-105 border-amber-400 bg-slate-800 text-amber-300 ring-2 ring-amber-400/40"
                      : "border-slate-700 bg-slate-950 text-slate-500 hover:border-slate-500"
                }`}
              >
                <span className="font-mono text-2xl font-black sm:text-3xl">
                  {unlocked ? stage.digit : "?"}
                </span>
                <span className="mt-0.5 text-[10px] font-bold uppercase">
                  {t(`Lock ${idx + 1}`, `第${idx + 1}关`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Stage: Victory or Active Puzzle */}
      {allUnlocked ? (
        <div className="animate-daily-double-pop flex flex-1 flex-col items-center justify-center rounded-3xl border-2 border-emerald-400 bg-gradient-to-b from-emerald-950/90 to-slate-900 p-8 text-center shadow-2xl">
          <Sparkles className="h-12 w-12 text-amber-300" />
          <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">
            {t("CODE CRACKED:", "成功破译密码：")}{" "}
            <span className="font-mono text-amber-300">
              {deck.stages.map((s) => s.digit).join(" - ")}
            </span>
          </h2>
          <p className="mt-3 max-w-xl text-base text-emerald-100 sm:text-lg">
            {deck.victoryMessage}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {awardedTeamName !== null ? (
              <span className="rounded-xl bg-emerald-500/25 px-5 py-2.5 text-sm font-black text-emerald-200">
                {t(`+500 points awarded to ${awardedTeamName}!`, `已给 ${awardedTeamName} 加 500 分！`)}
              </span>
            ) : (
              <>
                <span className="mr-1 text-xs font-bold uppercase text-emerald-200">
                  {t("Award +500:", "加 500 分：")}
                </span>
                {teams.map((team) => {
                  const style = TEAM_COLOR_STYLES[team.color];
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => {
                        playCorrect(soundMuted);
                        onAwardTeam(team.id, 500);
                        setAwardedTeamName(team.name);
                      }}
                      className={`rounded-xl px-4 py-2 text-sm font-extrabold text-white transition hover:scale-105 ${style.bgSolid} ${style.bgHover}`}
                    >
                      {team.name}
                    </button>
                  );
                })}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-slate-900 px-5 py-2.5 text-xs font-bold text-emerald-200 hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            {t("Play Again", "再玩一次")}
          </button>
        </div>
      ) : activeStage !== undefined ? (
        <div className="animate-card-reveal flex flex-1 flex-col justify-between rounded-3xl border-2 border-slate-700 bg-slate-900 p-4 shadow-2xl sm:p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-xl bg-indigo-600 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                {activeStage.clueTitle}
              </span>
              <div className="flex items-center gap-2">
                {activeStage.hint ? (
                  <button
                    type="button"
                    onClick={() => {
                      playClick(soundMuted);
                      setShowHint((prev) => !prev);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                  >
                    <Lightbulb className="h-4 w-4 text-amber-300" />
                    {showHint ? t("Hide Hint", "隐藏提示") : t("Show Hint", "显示提示")}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("Reset", "重置")}
                </button>
              </div>
            </div>

            <h2 className="mt-3 text-xl font-extrabold leading-snug text-white sm:text-2xl">
              {activeStage.question}
            </h2>

            {showHint && activeStage.hint ? (
              <p className="mt-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-200">
                💡 {activeStage.hint}
              </p>
            ) : null}

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {activeStage.options.map((option, idx) => {
                const stageDone = unlockedStages[activeIndex] === true;
                const isCorrectOpt = idx === activeStage.correctIndex;
                const isWrongOpt = wrongOption === idx;
                return (
                  <button
                    key={`${activeStage.id}-${idx}`}
                    type="button"
                    disabled={stageDone}
                    onClick={() => handleChooseOption(idx)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition sm:text-base ${
                      stageDone && isCorrectOpt
                        ? "border-emerald-400 bg-emerald-950/80 text-emerald-100"
                        : isWrongOpt
                          ? "border-rose-400 bg-rose-950/70 text-rose-100"
                          : "border-slate-700 bg-slate-800/80 text-white hover:border-indigo-400 hover:bg-slate-800"
                    }`}
                  >
                    <span>{option}</span>
                    {stageDone && isCorrectOpt ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : isWrongOpt ? (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {unlockedStages[activeIndex] === true ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/50 bg-emerald-950/60 px-4 py-2.5">
              <div>
                <p className="text-sm font-extrabold text-emerald-300">
                  🔓 {t(`Unlocked digit: ${activeStage.digit}`, `解锁数字：${activeStage.digit}`)}
                </p>
                {activeStage.explanation ? (
                  <p className="mt-0.5 text-xs text-emerald-100">{activeStage.explanation}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextLocked = unlockedStages.findIndex((u) => !u);
                  if (nextLocked !== -1) {
                    setActiveIndex(nextLocked);
                    setShowHint(false);
                    setWrongOption(null);
                  }
                }}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
              >
                {t("Next Lock →", "下一道锁 →")}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
