import { CheckCircle2, RotateCcw, Sparkles, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "../../i18n/useT";
import type { Team } from "../../schemas/appSchema";
import type { VocabMatchEngineDeck } from "../../schemas/deckSchema";
import { playClick, playCorrect, playWinner, playWrong } from "../../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../../utils/teamStyles";

interface VocabMatchEngineProps {
  deck: VocabMatchEngineDeck;
  teams: readonly Team[];
  soundMuted: boolean;
  onAwardTeam: (teamId: string, points: number) => void;
}

interface MatchCard {
  cardId: string;
  pairId: string;
  kind: "term" | "match";
  text: string;
  tag?: string;
}

function buildShuffledCards(deck: VocabMatchEngineDeck): MatchCard[] {
  const cards: MatchCard[] = [];
  for (const pair of deck.pairs) {
    cards.push({
      cardId: `${pair.id}-term`,
      pairId: pair.id,
      kind: "term",
      text: pair.term,
      tag: pair.categoryTag,
    });
    cards.push({
      cardId: `${pair.id}-match`,
      pairId: pair.id,
      kind: "match",
      text: pair.match,
      tag: pair.categoryTag,
    });
  }
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = cards[i];
    const b = cards[j];
    if (a !== undefined && b !== undefined) {
      cards[i] = b;
      cards[j] = a;
    }
  }
  return cards;
}

export function VocabMatchEngine({
  deck,
  teams,
  soundMuted,
  onAwardTeam,
}: VocabMatchEngineProps) {
  const { t } = useT();
  const [cards, setCards] = useState<MatchCard[]>(() => buildShuffledCards(deck));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [locked, setLocked] = useState(false);
  const [awardedTeamName, setAwardedTeamName] = useState<string | null>(null);

  const isComplete = matchedPairIds.length === deck.pairs.length;

  useEffect(() => {
    if (isComplete) {
      return;
    }
    const id = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isComplete]);

  const handleFlip = (card: MatchCard) => {
    if (locked || flippedIds.includes(card.cardId) || matchedPairIds.includes(card.pairId)) {
      return;
    }
    playClick(soundMuted);
    const nextFlipped = [...flippedIds, card.cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) {
      return;
    }

    setMoves((prev) => prev + 1);
    const firstId = nextFlipped[0];
    const firstCard = cards.find((c) => c.cardId === firstId);
    if (firstCard !== undefined && firstCard.pairId === card.pairId) {
      const nextMatched = [...matchedPairIds, card.pairId];
      setMatchedPairIds(nextMatched);
      setFlippedIds([]);
      if (nextMatched.length === deck.pairs.length) {
        playWinner(soundMuted);
      } else {
        playCorrect(soundMuted);
      }
    } else {
      playWrong(soundMuted);
      setLocked(true);
      window.setTimeout(() => {
        setFlippedIds([]);
        setLocked(false);
      }, 850);
    }
  };

  const handleReset = () => {
    playClick(soundMuted);
    setCards(buildShuffledCards(deck));
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setElapsed(0);
    setLocked(false);
    setAwardedTeamName(null);
  };

  const mins = Math.floor(elapsed / 60);
  const secs = elapsed % 60;
  const formattedTime = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-4 pb-24 pt-2">
      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700 bg-slate-900/95 px-5 py-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-300">
            {t("Memory & Vocab Arena", "词汇配对消除赛")}
          </p>
          <p className="text-sm font-semibold text-slate-300">
            {deck.subtitle ?? t("Flip two cards to match each pair.", "翻开两张卡片完成配对。")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold sm:text-sm">
          <span className="rounded-xl bg-slate-800 px-3 py-1.5 text-emerald-300">
            {t("Pairs:", "配对：")} {matchedPairIds.length}/{deck.pairs.length}
          </span>
          <span className="rounded-xl bg-slate-800 px-3 py-1.5 text-amber-300">
            {t("Moves:", "步数：")} {moves}
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-1.5 font-mono text-cyan-300">
            <Timer className="h-4 w-4" />
            {formattedTime}
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t("Shuffle", "重洗")}
          </button>
        </div>
      </div>

      {/* Card Grid */}
      <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card, index) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFaceUp = isMatched || flippedIds.includes(card.cardId);
          return (
            <button
              key={card.cardId}
              type="button"
              onClick={() => handleFlip(card)}
              className={`flex min-h-[108px] flex-col items-center justify-center rounded-2xl border-2 p-4 text-center transition-all duration-200 ${
                isMatched
                  ? "border-emerald-400/70 bg-emerald-950/70 text-emerald-100"
                  : isFaceUp
                    ? card.kind === "term"
                      ? "border-indigo-400 bg-indigo-900/90 text-white shadow-lg"
                      : "border-amber-400 bg-amber-950/80 text-amber-100 shadow-lg"
                    : "border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400 hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-200"
              }`}
            >
              {isFaceUp ? (
                <>
                  <span className="mb-1 flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider opacity-75">
                    {isMatched ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : null}
                    {card.kind === "term" ? t("Term", "术语") : t("Match", "释义/译文")}
                  </span>
                  <span className="text-base font-extrabold leading-snug sm:text-xl">
                    {card.text}
                  </span>
                </>
              ) : (
                <span className="font-mono text-2xl font-black sm:text-3xl">
                  #{index + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Completion Banner */}
      {isComplete ? (
        <div className="animate-daily-double-pop flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-950/90 px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-emerald-100">
            <Sparkles className="h-6 w-6 text-amber-300" />
            <div>
              <p className="text-base font-black">
                {t(`All ${deck.pairs.length} pairs matched in ${moves} moves (${formattedTime})!`, `全部 ${deck.pairs.length} 组配对完成！共 ${moves} 步（${formattedTime}）`)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {awardedTeamName !== null ? (
              <span className="text-xs font-extrabold text-emerald-200">
                {t(`+300 awarded to ${awardedTeamName}!`, `已给 ${awardedTeamName} 加 300 分！`)}
              </span>
            ) : (
              <>
                <span className="text-xs font-bold text-emerald-200">
                  {t("Award +300:", "加 300 分：")}
                </span>
                {teams.map((team) => {
                  const style = TEAM_COLOR_STYLES[team.color];
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => {
                        playCorrect(soundMuted);
                        onAwardTeam(team.id, 300);
                        setAwardedTeamName(team.name);
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-extrabold text-white hover:scale-105 ${style.bgSolid} ${style.bgHover}`}
                    >
                      {team.name}
                    </button>
                  );
                })}
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
