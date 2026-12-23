import {
  AlertCircle,
  BookOpen,
  History,
  KeyRound,
  LayoutGrid,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ByokSettingsModal } from "../components/ByokSettingsModal";
import { DeckEditor } from "../components/DeckEditor";
import { GeneratorSkeleton } from "../components/GeneratorSkeleton";
import { Navbar } from "../components/Navbar";
import { createFreshDemoDecks } from "../data/demoDecks";
import { GeneratorModeSchema } from "../schemas/appSchema";
import {
  GRADE_LEVELS,
  GradeLevelSchema,
  type GradeLevel,
} from "../schemas/deckSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { generateByokDeck, generateDemoDeck } from "../utils/aiGenerator";

interface SamplePrompt {
  label: string;
  grade: GradeLevel;
  standard: string;
  text: string;
}

const SAMPLE_PROMPTS: readonly SamplePrompt[] = [
  {
    label: "5th Science: Ecosystems",
    grade: "Grade 5",
    standard: "NGSS 5-LS2-1",
    text: "Ecosystems, food webs, producers, consumers, decomposers, and how energy flows from the Sun through a forest habitat.",
  },
  {
    label: "6th Math: Ratios",
    grade: "Grade 6",
    standard: "CCSS 6.RP.A.1",
    text: "Ratios, equivalent ratios, unit rates, better buys, and real-world map scaling problems for 6th grade math review.",
  },
  {
    label: "7th History: Revolution",
    grade: "Grade 7",
    standard: "C3 D2.His.1.6-8",
    text: "The American Revolution: Stamp Act, Boston Tea Party, George Washington, Battle of Saratoga, Yorktown, and Declaration of Independence.",
  },
];

interface GenerationError {
  message: string;
  details?: string;
}

export function StudioPage() {
  const decks = useClassSparkStore((state) => state.decks);
  const byokConfig = useClassSparkStore((state) => state.byokConfig);
  const activeSession = useClassSparkStore((state) => state.activeSession);
  const recoveredFromStorage = useClassSparkStore((state) => state.recoveredFromStorage);
  const storageCorruptNotice = useClassSparkStore((state) => state.storageCorruptNotice);

  const addDeck = useClassSparkStore((state) => state.addDeck);
  const updateDeck = useClassSparkStore((state) => state.updateDeck);
  const deleteDeck = useClassSparkStore((state) => state.deleteDeck);
  const restoreDemoTemplates = useClassSparkStore((state) => state.restoreDemoTemplates);
  const resetBoard = useClassSparkStore((state) => state.resetBoard);
  const setByokConfig = useClassSparkStore((state) => state.setByokConfig);
  const dismissRecoveryBanner = useClassSparkStore((state) => state.dismissRecoveryBanner);
  const dismissCorruptNotice = useClassSparkStore((state) => state.dismissCorruptNotice);

  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("Grade 5");
  const [topicOrPassage, setTopicOrPassage] = useState("");
  const [standardCode, setStandardCode] = useState("");
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(
    decks[0]?.id ?? null,
  );
  const [byokModalOpen, setByokModalOpen] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [genStepIndex, setGenStepIndex] = useState(0);
  const [genStepLabel, setGenStepLabel] = useState("");
  const [genError, setGenError] = useState<GenerationError | null>(null);
  const [lastMatchedBanner, setLastMatchedBanner] = useState<string | null>(null);

  const activeDeck =
    decks.find((deck) => deck.id === selectedDeckId) ?? decks[0] ?? null;

  const recoverableDeck =
    activeSession !== null
      ? decks.find((deck) => deck.id === activeSession.deckId) ?? null
      : null;

  const handleGenerate = async (overrideMode?: "demo" | "byok") => {
    const modeToUse = overrideMode ?? byokConfig.mode;
    if (overrideMode !== undefined) {
      setByokConfig({ mode: overrideMode });
    }

    setGenError(null);
    setLastMatchedBanner(null);
    setIsGenerating(true);
    setGenStepIndex(0);
    setGenStepLabel("Initializing ClassSpark generator...");

    const input = {
      gradeLevel,
      topicOrPassage,
      standardCode,
    };

    const onProgress = (stepIdx: number, label: string) => {
      setGenStepIndex(stepIdx);
      setGenStepLabel(label);
    };

    const result =
      modeToUse === "byok"
        ? await generateByokDeck(input, byokConfig, onProgress)
        : await generateDemoDeck(input, onProgress);

    setIsGenerating(false);

    if (!result.ok) {
      setGenError({ message: result.error, details: result.details });
      return;
    }

    addDeck(result.deck);
    setSelectedDeckId(result.deck.id);
    setLastMatchedBanner(
      modeToUse === "byok"
        ? `Live AI game validated with Zod (${result.deck.categories.length}×4 board ready).`
        : `Demo Mode ready! Built "${result.deck.title}" (${result.matchedSubject}) — click any tile to edit or launch.`,
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleGenerate();
  };

  const starterTemplates = createFreshDemoDecks();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Recovery Banner */}
        {recoveredFromStorage && recoverableDeck !== null ? (
          <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3.5 text-sm text-indigo-950 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 shrink-0 text-indigo-600" />
              <span>
                <strong>Recovered your live match:</strong> &ldquo;{recoverableDeck.title}&rdquo; is saved locally with your board progress and team scores intact.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/play/${recoverableDeck.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                Resume Game
              </Link>
              <button
                type="button"
                onClick={dismissRecoveryBanner}
                className="rounded-xl px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        {/* Corrupt Storage Safe Reset Banner */}
        {storageCorruptNotice ? (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                Saved browser data failed Zod safety validation, so ClassSpark safely restored fresh starter decks.
              </span>
            </div>
            <button
              type="button"
              onClick={dismissCorruptNotice}
              className="rounded-lg px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              Got it
            </button>
          </div>
        ) : null}

        {/* Studio Header & Dual Mode Switch */}
        <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              AI Game Studio
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Generate a 4×4 Jeopardy Battle board, fine-tune clues, and project fullscreen in seconds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => {
                  const parsed = GeneratorModeSchema.safeParse("demo");
                  if (parsed.success) setByokConfig({ mode: parsed.data });
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  byokConfig.mode === "demo"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Demo Mode (No API Key)
              </button>
              <button
                type="button"
                onClick={() => {
                  const parsed = GeneratorModeSchema.safeParse("byok");
                  if (parsed.success) setByokConfig({ mode: parsed.data });
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  byokConfig.mode === "byok"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                BYOK API Mode
              </button>
            </div>

            <button
              type="button"
              onClick={() => setByokModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-indigo-400 hover:text-indigo-700"
            >
              <KeyRound className="h-4 w-4 text-indigo-600" />
              API Key Settings
              {byokConfig.apiKey.trim().length > 0 ? (
                <span className="ml-0.5 h-2 w-2 rounded-full bg-emerald-500" title="API Key configured" />
              ) : null}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Generator Form */}
          <section className="lg:col-span-4">
            <form
              onSubmit={handleSubmit}
              className="sticky top-24 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Wand2 className="h-5 w-5 text-indigo-600" />
                  Lesson Input
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    byokConfig.mode === "byok"
                      ? "bg-slate-900 text-amber-300"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {byokConfig.mode === "byok" ? "Live BYOK" : "Instant Demo"}
                </span>
              </div>

              <div>
                <label
                  htmlFor="grade-select"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Grade Level
                </label>
                <select
                  id="grade-select"
                  value={gradeLevel}
                  onChange={(e) => {
                    const parsed = GradeLevelSchema.safeParse(e.target.value);
                    if (parsed.success) {
                      setGradeLevel(parsed.data);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500"
                >
                  {GRADE_LEVELS.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="topic-passage"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Topic or Pasted Lesson Passage
                </label>
                <textarea
                  id="topic-passage"
                  rows={5}
                  value={topicOrPassage}
                  onChange={(e) => setTopicOrPassage(e.target.value)}
                  placeholder="Paste a paragraph from your lesson, vocabulary list, or unit topic (e.g., Ratios & unit rates, American Revolution, Ecosystems)..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => {
                        setGradeLevel(sample.grade);
                        setStandardCode(sample.standard);
                        setTopicOrPassage(sample.text);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="standard-code"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  State Standard (Optional)
                </label>
                <input
                  id="standard-code"
                  type="text"
                  maxLength={40}
                  value={standardCode}
                  onChange={(e) => setStandardCode(e.target.value)}
                  placeholder="e.g., NGSS 5-PS1-3 or CCSS 6.RP.A.1"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {isGenerating ? "Generating Board..." : "Generate Jeopardy Battle"}
              </button>

              <p className="flex items-start gap-2 rounded-xl bg-emerald-50/70 p-3 text-[11px] leading-relaxed text-emerald-900">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Only paste lesson content here — never student names, emails, or ID numbers.
              </p>
            </form>
          </section>

          {/* Right Column: Active Output, States & Library */}
          <section className="space-y-6 lg:col-span-8">
            {/* Explicit Loading State */}
            {isGenerating ? (
              <GeneratorSkeleton
                currentStepIndex={genStepIndex}
                currentStepLabel={genStepLabel}
              />
            ) : null}

            {/* Explicit Error State */}
            {!isGenerating && genError !== null ? (
              <div
                className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-950"
                role="alert"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
                  <div className="flex-1">
                    <h3 className="text-base font-bold">{genError.message}</h3>
                    {genError.details ? (
                      <p className="mt-1 text-sm text-rose-800">{genError.details}</p>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleGenerate()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry Generation
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleGenerate("demo")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                      >
                        Switch to Demo Mode
                      </button>
                      {byokConfig.mode === "byok" ? (
                        <button
                          type="button"
                          onClick={() => setByokModalOpen(true)}
                          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-800 underline"
                        >
                          Edit API Settings
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Success Confirmation Toast */}
            {!isGenerating && lastMatchedBanner !== null ? (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{lastMatchedBanner}</span>
              </div>
            ) : null}

            {/* Explicit Empty State vs Active Deck Editor */}
            {!isGenerating && activeDeck === null ? (
              <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <BookOpen className="h-6 w-6" />
                </span>
                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  Your deck library is empty
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                  Generate a brand-new game on the left or restore our 3 ready-to-play Grade 5–7 curriculum templates below.
                </p>

                <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
                  {starterTemplates.map((template) => (
                    <div
                      key={template.id}
                      className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                        {template.gradeLevel} • {template.subject}
                      </span>
                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {template.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {template.standardCode}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          addDeck(template);
                          setSelectedDeckId(template.id);
                        }}
                        className="mt-4 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-50"
                      >
                        Load Template
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    restoreDemoTemplates();
                    setSelectedDeckId("demo-ecosystems");
                  }}
                  className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restore All 3 Starter Templates
                </button>
              </div>
            ) : !isGenerating && activeDeck !== null ? (
              <DeckEditor
                deck={activeDeck}
                onUpdateDeck={updateDeck}
                onResetBoard={resetBoard}
              />
            ) : null}

            {/* Deck Library List */}
            {decks.length > 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <LayoutGrid className="h-5 w-5 text-indigo-600" />
                    Your Deck Library ({decks.length})
                  </h2>
                  <button
                    type="button"
                    onClick={restoreDemoTemplates}
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Restore Missing Templates
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {decks.map((deck) => {
                    const isSelected = activeDeck?.id === deck.id;
                    const playedCount = deck.categories.reduce(
                      (sum, cat) => sum + cat.tiles.filter((tile) => tile.answered).length,
                      0,
                    );
                    return (
                      <div
                        key={deck.id}
                        className={`flex flex-col rounded-2xl border p-4 transition ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500"
                            : "border-slate-200 bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-slate-200">
                            {deck.gradeLevel}
                          </span>
                          <button
                            type="button"
                            aria-label={`Delete ${deck.title}`}
                            onClick={() => {
                              deleteDeck(deck.id);
                              if (selectedDeckId === deck.id) {
                                setSelectedDeckId(null);
                              }
                            }}
                            className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedDeckId(deck.id)}
                          className="mt-2.5 text-left"
                        >
                          <h3 className="line-clamp-1 text-sm font-bold text-slate-900">
                            {deck.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {deck.standardCode ?? "General Review"} • {playedCount}/16 played
                          </p>
                        </button>

                        <div className="mt-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedDeckId(deck.id)}
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                          >
                            Edit
                          </button>
                          <Link
                            to={`/play/${deck.id}`}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-600"
                          >
                            <Play className="h-3 w-3 fill-white" />
                            Play
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </main>

      <ByokSettingsModal
        isOpen={byokModalOpen}
        config={byokConfig}
        onSave={setByokConfig}
        onClose={() => setByokModalOpen(false)}
      />
    </div>
  );
}
