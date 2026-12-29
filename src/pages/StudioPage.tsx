import {
  AlertCircle,
  BookOpen,
  History,
  KeyRound,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { ByokSettingsModal } from "../components/ByokSettingsModal";
import { DeckEditor } from "../components/DeckEditor";
import { GeneratorSkeleton } from "../components/GeneratorSkeleton";
import { Navbar } from "../components/Navbar";
import { AiGeneratorPanel } from "../components/studio/AiGeneratorPanel";
import { MyDecksGrid } from "../components/studio/MyDecksGrid";
import { TemplateGallery93 } from "../components/studio/TemplateGallery93";
import { loadAll93Templates } from "../data/templateCatalogLoader";
import { useDeckGenerator } from "../hooks/useDeckGenerator";
import { useT } from "../i18n/useT";
import {
  type EngineType,
  type GradeLevel,
  type InteractiveDeck,
} from "../schemas/deckSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { trackTemplateRemixed } from "../utils/analytics";
import { scrubPromptPii } from "../utils/piiGuard";

const StudioTabSchema = z.enum(["library", "templates"]);
type StudioTab = z.infer<typeof StudioTabSchema>;

export function StudioPage() {
  const { t } = useT();

  const decks = useClassSparkStore((state) => state.decks);
  const byokConfig = useClassSparkStore((state) => state.byokConfig);
  const soundMuted = useClassSparkStore((state) => state.soundMuted);
  const activeSession = useClassSparkStore((state) => state.activeSession);
  const recoveredFromStorage = useClassSparkStore(
    (state) => state.recoveredFromStorage,
  );
  const storageCorruptNotice = useClassSparkStore(
    (state) => state.storageCorruptNotice,
  );

  const addDeck = useClassSparkStore((state) => state.addDeck);
  const updateDeck = useClassSparkStore((state) => state.updateDeck);
  const deleteDeck = useClassSparkStore((state) => state.deleteDeck);
  const restoreDemoTemplates = useClassSparkStore(
    (state) => state.restoreDemoTemplates,
  );
  const resetBoard = useClassSparkStore((state) => state.resetBoard);
  const setByokConfig = useClassSparkStore((state) => state.setByokConfig);
  const dismissRecoveryBanner = useClassSparkStore(
    (state) => state.dismissRecoveryBanner,
  );
  const dismissCorruptNotice = useClassSparkStore(
    (state) => state.dismissCorruptNotice,
  );

  const [allTemplates, setAllTemplates] = useState<InteractiveDeck[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void loadAll93Templates()
      .then((loaded) => {
        if (!cancelled) {
          setAllTemplates(loaded);
          setTemplatesLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTemplatesLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [activeTab, setActiveTab] = useState<StudioTab>("templates");
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [byokModalOpen, setByokModalOpen] = useState(false);

  const [engineType, setEngineType] = useState<EngineType>("jeopardy_battle");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("Grade 5");
  const [topicOrPassage, setTopicOrPassage] = useState("");
  const [standardCode, setStandardCode] = useState("");

  const handleDeckReady = useCallback(
    (deck: InteractiveDeck) => {
      addDeck(deck);
      setActiveTab("library");
      setEditingDeckId(deck.id);
      setGeneratorOpen(false);
    },
    [addDeck],
  );

  const gen = useDeckGenerator({
    byokConfig,
    soundMuted,
    onModeChange: (mode) => setByokConfig({ mode }),
    onDeckReady: handleDeckReady,
  });

  const editingDeck =
    editingDeckId !== null
      ? decks.find((d) => d.id === editingDeckId) ?? null
      : null;

  const recoverableDeck =
    activeSession !== null
      ? decks.find((deck) => deck.id === activeSession.deckId) ?? null
      : null;

  const handleRemixTemplate = (template: InteractiveDeck) => {
    const remixed: InteractiveDeck = {
      ...JSON.parse(JSON.stringify(template)),
      id: `remix-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    addDeck(remixed);
    trackTemplateRemixed({
      engineType: template.engineType,
      subject: template.subject,
    });
    setActiveTab("library");
    setEditingDeckId(remixed.id);
    gen.setStatusBanner(
      t(
        `Added "${remixed.title}" to My Decks!`,
        `已将《${remixed.title}》复制到“我的课件”！`,
      ),
    );
  };

  const openGeneratorWith = (nextEngine: EngineType) => {
    setEngineType(nextEngine);
    setGeneratorOpen(true);
    gen.clearError();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const triggerGenerate = (overrideMode?: "demo" | "byok") => {
    void gen.generate(
      { engineType, gradeLevel, topicOrPassage, standardCode },
      overrideMode,
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f5f3] text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {recoveredFromStorage && recoverableDeck !== null ? (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm text-indigo-950 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 shrink-0 text-indigo-600" />
              <span>
                <strong>{t("Recovered session:", "已恢复对局：")}</strong>{" "}
                &ldquo;{recoverableDeck.title}&rdquo;
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/play/${recoverableDeck.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Play className="h-3 w-3 fill-white" />
                {t("Resume", "继续")}
              </Link>
              <button
                type="button"
                onClick={dismissRecoveryBanner}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                {t("Dismiss", "忽略")}
              </button>
            </div>
          </div>
        ) : null}

        {storageCorruptNotice ? (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              {t(
                "Saved browser data failed Zod checks — starter decks were safely restored.",
                "本地缓存未通过 Zod 校验，已安全恢复内置模板。",
              )}
            </span>
            <button
              type="button"
              onClick={dismissCorruptNotice}
              className="text-xs font-bold underline"
            >
              {t("Got it", "知道了")}
            </button>
          </div>
        ) : null}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {t("Interactive Courseware", "互动课件")}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {t(
                "93 ready-to-play Grade 3–8 templates across 6 whiteboard engines — drag, flip, unlock, debate & teach step by step.",
                "93 套拿来就能用的互动课件模板，覆盖 6 大通用引擎——能拖、能点、能闯关、能辩论、能分步讲解。",
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setByokModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-indigo-300"
            >
              <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
              {t("API Key", "API 设置")}
              {byokConfig.apiKey.trim().length > 0 ? (
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => openGeneratorWith(engineType)}
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {t("AI Generate Deck", "AI 出一份课件")}
            </button>

            <button
              type="button"
              onClick={() => openGeneratorWith("jeopardy_battle")}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-600"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("New Deck", "新建课件")}
            </button>
          </div>
        </div>

        {generatorOpen ? (
          <AiGeneratorPanel
            engineType={engineType}
            gradeLevel={gradeLevel}
            topicOrPassage={topicOrPassage}
            standardCode={standardCode}
            mode={byokConfig.mode}
            isGenerating={gen.isGenerating}
            onChangeEngine={setEngineType}
            onChangeGrade={setGradeLevel}
            onChangeTopic={setTopicOrPassage}
            onChangeStandard={setStandardCode}
            onChangeMode={(mode) => setByokConfig({ mode })}
            onSubmit={() => triggerGenerate()}
            onClose={() => setGeneratorOpen(false)}
          />
        ) : null}

        {gen.isGenerating ? (
          <div className="mt-5">
            <GeneratorSkeleton
              currentStepIndex={gen.generationStepIndex}
              currentStepLabel={gen.generationStepLabel}
            />
          </div>
        ) : null}

        {!gen.isGenerating && gen.generationError !== null ? (
          <div
            role="alert"
            className="mt-5 rounded-3xl border border-rose-200 bg-rose-50 p-5 text-rose-950"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h3 className="text-sm font-bold">
                  {gen.generationError.message}
                </h3>
                {gen.generationError.details ? (
                  <p className="mt-1 text-xs text-rose-800">
                    {gen.generationError.details}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {gen.generationError.isPiiBlock ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTopicOrPassage(scrubPromptPii(topicOrPassage));
                        gen.clearError();
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t("Scrub PII & Retry", "自动脱敏并重试")}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => triggerGenerate()}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {t("Retry", "重试")}
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerGenerate("demo")}
                    className="rounded-full border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-800"
                  >
                    {t("Switch to Demo Mode", "切换 Demo 模式")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {gen.statusBanner !== null ? (
          <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              {gen.statusBanner}
            </span>
            <button
              type="button"
              onClick={gen.clearStatus}
              className="text-emerald-700 hover:underline"
            >
              {t("Dismiss", "关闭")}
            </button>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-stone-200/80">
            <button
              type="button"
              onClick={() => {
                const parsed = StudioTabSchema.safeParse("library");
                if (parsed.success) setActiveTab(parsed.data);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                activeTab === "library"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t(`My Decks ${decks.length}`, `我的课件 ${decks.length}`)}
            </button>
            <button
              type="button"
              onClick={() => {
                const parsed = StudioTabSchema.safeParse("templates");
                if (parsed.success) {
                  setActiveTab(parsed.data);
                  setEditingDeckId(null);
                }
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition ${
                activeTab === "templates"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t(
                `Template Gallery ${allTemplates.length || 93}`,
                `模板馆 ${allTemplates.length || 93}`,
              )}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200/80 sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {t("6 Engines", "6 大引擎")}
              <span className="text-stone-300">·</span>
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              {byokConfig.mode === "byok"
                ? t("BYOK Live", "BYOK 实时")
                : byokConfig.mode === "proxy"
                  ? t("Server AI", "服务端 AI")
                  : t("Demo Mode", "Demo 免 Key")}
            </span>
            <Link
              to="/guide"
              className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t("Guide", "说明")}
            </Link>
          </div>
        </div>

        {editingDeck !== null ? (
          <div className="mt-5">
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setEditingDeckId(null)}
                className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                <X className="h-3.5 w-3.5" />
                {t("Close Editor", "收起编辑")}
              </button>
            </div>
            <DeckEditor
              deck={editingDeck}
              onUpdateDeck={updateDeck}
              onResetBoard={resetBoard}
            />
          </div>
        ) : null}

        {activeTab === "library" ? (
          <MyDecksGrid
            decks={decks}
            editingDeckId={editingDeckId}
            onEditDeck={(id) =>
              setEditingDeckId((prev) => (prev === id ? null : id))
            }
            onDeleteDeck={(id) => {
              deleteDeck(id);
              if (editingDeckId === id) {
                setEditingDeckId(null);
              }
            }}
            onRestoreStarterDecks={restoreDemoTemplates}
            onOpenTemplates={() => setActiveTab("templates")}
          />
        ) : (
          <TemplateGallery93
            templates={allTemplates}
            loading={templatesLoading}
            onOpenGeneratorWith={openGeneratorWith}
            onRemixTemplate={handleRemixTemplate}
          />
        )}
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
