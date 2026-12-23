import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useT } from "../../i18n/useT";
import type { Team } from "../../schemas/appSchema";
import type { StepExplorerEngineDeck } from "../../schemas/deckSchema";
import { playClick, playCorrect, playWrong } from "../../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../../utils/teamStyles";

interface StepExplorerEngineProps {
  deck: StepExplorerEngineDeck;
  teams: readonly Team[];
  soundMuted: boolean;
  onAwardTeam: (teamId: string, points: number) => void;
}

export function StepExplorerEngine({
  deck,
  teams,
  soundMuted,
  onAwardTeam,
}: StepExplorerEngineProps) {
  const { t } = useT();
  const totalSlides = deck.steps.length + 1; // steps + final Quick Check
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [awardedTeamName, setAwardedTeamName] = useState<string | null>(null);

  const isQuizSlide = currentSlide === deck.steps.length;
  const activeStep = isQuizSlide ? undefined : deck.steps[currentSlide];
  const isRightAnswer =
    selectedOption !== null && selectedOption === deck.quickCheck.correctIndex;

  const goTo = (index: number) => {
    playClick(soundMuted);
    setCurrentSlide(Math.max(0, Math.min(totalSlides - 1, index)));
  };

  const handleReset = () => {
    playClick(soundMuted);
    setCurrentSlide(0);
    setSelectedOption(null);
    setAwardedTeamName(null);
  };

  const handlePickOption = (idx: number) => {
    setSelectedOption(idx);
    if (idx === deck.quickCheck.correctIndex) {
      playCorrect(soundMuted);
    } else {
      playWrong(soundMuted);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between gap-4 pb-24 pt-2">
      {/* Top Interactive Flowchart Progress Bar */}
      <div className="rounded-3xl border border-slate-700 bg-slate-900/95 p-5 shadow-xl">
        <p className="text-center text-xs font-semibold text-slate-300 sm:text-sm">
          {deck.overview}
        </p>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {deck.steps.map((step, idx) => {
            const active = currentSlide === idx;
            const visited = idx < currentSlide;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => goTo(idx)}
                className={`flex min-w-[118px] flex-1 items-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-left transition ${
                  active
                    ? "border-emerald-400 bg-emerald-950/80 text-white shadow-lg shadow-emerald-500/15"
                    : visited
                      ? "border-indigo-400/50 bg-indigo-950/50 text-indigo-100 hover:border-indigo-400"
                      : "border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                    active
                      ? "bg-emerald-500 text-slate-950"
                      : visited
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {visited ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                </span>
                <span className="line-clamp-1 text-xs font-bold">{step.heading}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => goTo(deck.steps.length)}
            className={`flex min-w-[126px] shrink-0 items-center gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
              isQuizSlide
                ? "border-amber-400 bg-amber-950/80 text-amber-100 shadow-lg"
                : "border-slate-700 bg-slate-950 text-amber-300/80 hover:border-amber-400/60"
            }`}
          >
            <HelpCircle className="h-5 w-5 shrink-0 text-amber-400" />
            <span className="text-xs font-extrabold">
              {t("Quick Check", "随堂小测")}
            </span>
          </button>
        </div>
      </div>

      {/* Main Slide Card */}
      {isQuizSlide ? (
        <div className="animate-card-reveal flex flex-1 flex-col justify-between rounded-3xl border-2 border-amber-400/50 bg-slate-900 p-6 shadow-2xl sm:p-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-amber-300">
              <Sparkles className="h-4 w-4" />
              {t("Live Formative Quick Check", "实时随堂检测")}
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-snug text-white sm:text-3xl">
              {deck.quickCheck.question}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {deck.quickCheck.options.map((opt, idx) => {
                const chosen = selectedOption === idx;
                const isCorrectOpt = idx === deck.quickCheck.correctIndex;
                return (
                  <button
                    key={`qc-${idx}`}
                    type="button"
                    onClick={() => handlePickOption(idx)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-5 py-4 text-left text-base font-bold transition sm:text-lg ${
                      chosen && isCorrectOpt
                        ? "border-emerald-400 bg-emerald-950/80 text-emerald-100"
                        : chosen && !isCorrectOpt
                          ? "border-rose-400 bg-rose-950/80 text-rose-100"
                          : selectedOption !== null && isCorrectOpt
                            ? "border-emerald-500/60 bg-emerald-950/40 text-emerald-200"
                            : "border-slate-700 bg-slate-800 text-white hover:border-indigo-400"
                    }`}
                  >
                    <span>{opt}</span>
                    {chosen && isCorrectOpt ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    ) : chosen && !isCorrectOpt ? (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && deck.quickCheck.explanation ? (
              <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-950/90 px-5 py-3.5 text-sm text-slate-200">
                <strong className={isRightAnswer ? "text-emerald-400" : "text-amber-300"}>
                  {isRightAnswer ? t("Spot on!", "回答正确！") : t("Good try — review:", "再看看解析：")}
                </strong>{" "}
                {deck.quickCheck.explanation}
              </div>
            ) : null}
          </div>

          {isRightAnswer ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-950/50 px-5 py-3">
              {awardedTeamName !== null ? (
                <span className="text-sm font-black text-emerald-200">
                  {t(`+200 awarded to ${awardedTeamName}!`, `已给 ${awardedTeamName} 加 200 分！`)}
                </span>
              ) : (
                <>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                    {t("Award +200 to team:", "给小组加 200 分：")}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {teams.map((team) => {
                      const style = TEAM_COLOR_STYLES[team.color];
                      return (
                        <button
                          key={team.id}
                          type="button"
                          onClick={() => {
                            playCorrect(soundMuted);
                            onAwardTeam(team.id, 200);
                            setAwardedTeamName(team.name);
                          }}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:scale-105 ${style.bgSolid} ${style.bgHover}`}
                        >
                          {team.name}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : activeStep !== undefined ? (
        <div
          key={activeStep.id}
          className="animate-card-reveal flex flex-1 flex-col justify-center rounded-3xl border-2 border-slate-700 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-2xl sm:p-10"
        >
          <span className="inline-flex w-fit items-center rounded-xl bg-emerald-500/20 px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-emerald-300">
            {t(`Step ${currentSlide + 1} of ${deck.steps.length}`, `第 ${currentSlide + 1} / ${deck.steps.length} 步`)}
          </span>

          <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            {activeStep.heading}
          </h2>

          <p className="mt-5 max-w-4xl text-xl font-medium leading-relaxed text-slate-200 sm:text-2xl">
            {activeStep.detail}
          </p>

          {activeStep.formulaOrExample ? (
            <div className="mt-6 rounded-2xl border-2 border-indigo-400/50 bg-indigo-950/60 px-6 py-4 font-mono text-lg font-bold text-indigo-100 sm:text-2xl">
              {activeStep.formulaOrExample}
            </div>
          ) : null}

          {activeStep.keyTakeaway ? (
            <div className="mt-5 inline-flex items-start gap-2.5 rounded-2xl border border-amber-400/40 bg-amber-500/10 px-5 py-3 text-sm font-semibold text-amber-200 sm:text-base">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <span>{activeStep.keyTakeaway}</span>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Navigation Bar */}
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-900/95 px-4 py-3">
        <button
          type="button"
          disabled={currentSlide === 0}
          onClick={() => goTo(currentSlide - 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30 sm:text-sm"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("Previous Step", "上一步")}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("Restart", "重新开始")}
        </button>

        <button
          type="button"
          disabled={currentSlide >= totalSlides - 1}
          onClick={() => goTo(currentSlide + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-30 sm:text-sm"
        >
          {currentSlide === deck.steps.length - 1
            ? t("Go to Quick Check", "进入随堂检测")
            : t("Next Step", "下一步")}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
