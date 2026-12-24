import {
  AlertCircle,
  BookOpen,
  History,
  KeyRound,
  LayoutGrid,
  Lightbulb,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { ByokSettingsModal } from "../components/ByokSettingsModal";
import { DeckCoverCard } from "../components/DeckCoverCard";
import { DeckEditor } from "../components/DeckEditor";
import { GeneratorSkeleton } from "../components/GeneratorSkeleton";
import { Navbar } from "../components/Navbar";
import {
  TEMPLATE_SUBJECTS,
  getAll93Templates,
} from "../data/templateCatalog93";
import { useT } from "../i18n/useT";
import { GeneratorModeSchema } from "../schemas/appSchema";
import {
  ENGINE_TYPES,
  EngineTypeSchema,
  GRADE_LEVELS,
  GradeLevelSchema,
  ROUTINE_TAGS,
  RoutineTagSchema,
  getEngineLabel,
  getRoutineTagLabel,
  type EngineType,
  type GradeLevel,
  type InteractiveDeck,
  type RoutineTag,
} from "../schemas/deckSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { generateByokDeck, generateDemoDeck } from "../utils/aiGenerator";
import {
  trackDeckGenerated,
  trackTemplateRemixed,
} from "../utils/analytics";
import { detectPromptPii, scrubPromptPii } from "../utils/piiGuard";

const StudioTabSchema = z.enum(["library", "templates"]);
type StudioTab = z.infer<typeof StudioTabSchema>;

interface GenerationError {
  message: string;
  details?: string;
  isPiiBlock?: boolean;
}

export function StudioPage() {
  const { t, lang } = useT();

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

  const allTemplates = useMemo(() => getAll93Templates(), []);

  const [activeTab, setActiveTab] = useState<StudioTab>("templates");
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [byokModalOpen, setByokModalOpen] = useState(false);

  // Template Gallery filters
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [engineFilter, setEngineFilter] = useState<"all" | EngineType>("all");
  const [routineFilter, setRoutineFilter] = useState<"all" | RoutineTag>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Generator form
  const [engineType, setEngineType] = useState<EngineType>("jeopardy_battle");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("Grade 5");
  const [topicOrPassage, setTopicOrPassage] = useState("");
  const [standardCode, setStandardCode] = useState("");

  // Async states
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStepIndex, setGenStepIndex] = useState(0);
  const [genStepLabel, setGenStepLabel] = useState("");
  const [genError, setGenError] = useState<GenerationError | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const editingDeck =
    editingDeckId !== null ? decks.find((d) => d.id === editingDeckId) ?? null : null;

  const recoverableDeck =
    activeSession !== null
      ? decks.find((deck) => deck.id === activeSession.deckId) ?? null
      : null;

  const subjectCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tpl of allTemplates) {
      const key = tpl.subject ?? "General";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [allTemplates]);

  const activeSubjectMeta = TEMPLATE_SUBJECTS.find((s) => s.key === subjectFilter) ?? null;

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTemplates.filter((deck) => {
      const matchesSubject =
        subjectFilter === "all" || (deck.subject ?? "General") === subjectFilter;
      const matchesEngine = engineFilter === "all" || deck.engineType === engineFilter;
      const matchesRoutine = routineFilter === "all" || deck.routineTag === routineFilter;
      const matchesQuery =
        q.length === 0 ||
        deck.title.toLowerCase().includes(q) ||
        deck.gradeLevel.toLowerCase().includes(q) ||
        (deck.standardCode ?? "").toLowerCase().includes(q) ||
        (deck.subject ?? "").toLowerCase().includes(q) ||
        (deck.routineTag ?? "").toLowerCase().includes(q);
      return matchesSubject && matchesEngine && matchesRoutine && matchesQuery;
    });
  }, [allTemplates, subjectFilter, engineFilter, routineFilter, searchQuery]);

  const handleGenerate = async (overrideMode?: "demo" | "byok") => {
    const modeToUse = overrideMode ?? byokConfig.mode;
    if (overrideMode !== undefined) {
      setByokConfig({ mode: overrideMode });
    }

    setGenError(null);
    setStatusBanner(null);

    const piiIssues = detectPromptPii(topicOrPassage);
    if (piiIssues.length > 0) {
      setGenError({
        message: t(
          "Blocked before generating: lesson text contains potential student PII.",
          "已拦截生成：课文内容包含疑似学生隐私信息。",
        ),
        details: piiIssues.join(" "),
        isPiiBlock: true,
      });
      return;
    }

    setIsGenerating(true);
    setGenStepIndex(0);
    setGenStepLabel(t("Initializing ClassSpark generator...", "正在初始化 ClassSpark 生成器..."));

    const result =
      modeToUse === "byok"
        ? await generateByokDeck(
            { engineType, gradeLevel, topicOrPassage, standardCode },
            byokConfig,
            (i, label) => {
              setGenStepIndex(i);
              setGenStepLabel(label);
            },
          )
        : await generateDemoDeck(
            { engineType, gradeLevel, topicOrPassage, standardCode },
            (i, label) => {
              setGenStepIndex(i);
              setGenStepLabel(label);
            },
          );

    setIsGenerating(false);

    if (!result.ok) {
      setGenError({ message: result.error, details: result.details });
      return;
    }

    addDeck(result.deck);
    trackDeckGenerated({
      engineType: result.deck.engineType,
      gradeLevel: result.deck.gradeLevel,
      mode: modeToUse,
    });
    setActiveTab("library");
    setEditingDeckId(result.deck.id);
    setGeneratorOpen(false);
    setStatusBanner(
      t(
        `Created "${result.deck.title}" (${getEngineLabel(result.deck.engineType, lang)}) — ready to edit or present!`,
        `已生成《${result.deck.title}》（${getEngineLabel(result.deck.engineType, lang)}）——可编辑或直接放映！`,
      ),
    );
  };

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
    setStatusBanner(
      t(
        `Added "${remixed.title}" to My Decks!`,
        `已将《${remixed.title}》复制到“我的课件”！`,
      ),
    );
  };

  const openGeneratorWith = (nextEngine: EngineType) => {
    setEngineType(nextEngine);
    setGeneratorOpen(true);
    setGenError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#f5f5f3] text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* Recovery Banner */}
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

        {/* Header */}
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

        {/* Collapsible AI Generator Panel */}
        {generatorOpen ? (
          <section className="mt-5 rounded-3xl border border-indigo-200 bg-white p-6 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Wand2 className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {t("AI Courseware Generator (Structured JSON + Zod)", "AI 互动课件生成器（结构化 JSON + Zod）")}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t("Pick any of the 6 engines and paste your lesson — zero raw HTML crashes.", "选择 6 大引擎之一并粘贴课文，严格校验绝不白屏。")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full bg-stone-100 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = GeneratorModeSchema.safeParse("demo");
                      if (parsed.success) setByokConfig({ mode: parsed.data });
                    }}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      byokConfig.mode === "demo"
                        ? "bg-indigo-600 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    {t("Demo Mode", "Demo 免 Key")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = GeneratorModeSchema.safeParse("byok");
                      if (parsed.success) setByokConfig({ mode: parsed.data });
                    }}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      byokConfig.mode === "byok"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    {t("BYOK API", "自带 API")}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setGeneratorOpen(false)}
                  aria-label={t("Close generator", "收起生成器")}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleGenerate();
              }}
              className="mt-5 grid gap-5 lg:grid-cols-12"
            >
              <div className="space-y-3 lg:col-span-5">
                <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t("1. Pick an Interactive Engine", "1. 选择互动引擎")}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {ENGINE_TYPES.map((type) => {
                    const active = engineType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setEngineType(type)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                          active
                            ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                            : "border-stone-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                        }`}
                      >
                        {getEngineLabel(type, lang)}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                      {t("Grade", "年级")}
                    </label>
                    <select
                      value={gradeLevel}
                      onChange={(e) => {
                        const parsed = GradeLevelSchema.safeParse(e.target.value);
                        if (parsed.success) setGradeLevel(parsed.data);
                      }}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold"
                    >
                      {GRADE_LEVELS.map((g) => (
                        <option key={g} value={g}>
                          {lang === "zh" ? g.replace("Grade ", "") + " 年级" : g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                      {t("Standard", "课标（选填）")}
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={standardCode}
                      onChange={(e) => setStandardCode(e.target.value)}
                      placeholder="NGSS 5-LS2-1"
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-7">
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t("2. Topic or Lesson Passage", "2. 输入主题或粘贴课文")}
                </label>
                <textarea
                  rows={4}
                  value={topicOrPassage}
                  onChange={(e) => setTopicOrPassage(e.target.value)}
                  placeholder={t(
                    "Paste a topic, vocabulary list, or lesson paragraph...",
                    "粘贴主题、词汇表或课文段落...",
                  )}
                  className="flex-1 rounded-2xl border border-stone-300 px-4 py-3 text-sm leading-relaxed focus:border-indigo-500"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-800">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    {t("Zero-PII: Never paste student names or emails.", "零隐私：请勿粘贴学生姓名或邮箱。")}
                  </span>
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" />
                    {isGenerating
                      ? t("Generating...", "生成中...")
                      : t("Generate Interactive Deck", "立即生成互动课件")}
                  </button>
                </div>
              </div>
            </form>
          </section>
        ) : null}

        {/* Loading / Error / Status */}
        {isGenerating ? (
          <div className="mt-5">
            <GeneratorSkeleton
              currentStepIndex={genStepIndex}
              currentStepLabel={genStepLabel}
            />
          </div>
        ) : null}

        {!isGenerating && genError !== null ? (
          <div
            role="alert"
            className="mt-5 rounded-3xl border border-rose-200 bg-rose-50 p-5 text-rose-950"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h3 className="text-sm font-bold">{genError.message}</h3>
                {genError.details ? (
                  <p className="mt-1 text-xs text-rose-800">{genError.details}</p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {genError.isPiiBlock ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTopicOrPassage(scrubPromptPii(topicOrPassage));
                        setGenError(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {t("Scrub PII & Retry", "自动脱敏并重试")}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void handleGenerate()}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {t("Retry", "重试")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGenerate("demo")}
                    className="rounded-full border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-800"
                  >
                    {t("Switch to Demo Mode", "切换 Demo 模式")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {statusBanner !== null ? (
          <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              {statusBanner}
            </span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-emerald-700 hover:underline"
            >
              {t("Dismiss", "关闭")}
            </button>
          </div>
        ) : null}

        {/* Segmented Tabs: My Decks N | Template Gallery 93 */}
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
              {t(`Template Gallery ${allTemplates.length}`, `模板馆 ${allTemplates.length}`)}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-stone-200/80 sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {t("6 Engines", "6 大引擎")}
              <span className="text-stone-300">·</span>
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              {byokConfig.mode === "byok" ? t("BYOK Live", "BYOK 实时") : t("Demo Mode", "Demo 免 Key")}
            </span>
            <Link to="/guide" className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline">
              <BookOpen className="h-3.5 w-3.5" />
              {t("Guide", "说明")}
            </Link>
          </div>
        </div>

        {/* Inline Editor */}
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

        {/* TAB 1: My Decks */}
        {activeTab === "library" ? (
          decks.length === 0 ? (
            <div className="mt-6 rounded-3xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
              <LayoutGrid className="mx-auto h-10 w-10 text-indigo-500" />
              <h2 className="mt-3 text-xl font-bold text-slate-900">
                {t("Your courseware library is empty", "你的课件库是空的")}
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                {t(
                  "Browse all 93 curriculum templates or generate a custom interactive deck with AI.",
                  "浏览模板馆里的全部 93 套课件，或让 AI 为你生成新课件。",
                )}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => restoreDemoTemplates()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t("Restore 5 Starter Decks", "恢复 5 套示例课件")}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("templates")}
                  className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800"
                >
                  {t("Open Template Gallery 93", "打开模板馆 93")}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {decks.map((deck) => (
                <DeckCoverCard
                  key={deck.id}
                  deck={deck}
                  variant="library"
                  isSelected={editingDeckId === deck.id}
                  onEdit={() =>
                    setEditingDeckId((prev) => (prev === deck.id ? null : deck.id))
                  }
                  onDelete={() => {
                    deleteDeck(deck.id);
                    if (editingDeckId === deck.id) {
                      setEditingDeckId(null);
                    }
                  }}
                />
              ))}
            </div>
          )
        ) : null}

        {/* TAB 2: Template Gallery 93 (matching user screenshot!) */}
        {activeTab === "templates" ? (
          <div className="mt-5 space-y-4">
            {/* AI Quick Banner */}
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/90 via-white to-sky-50/80 px-5 py-3.5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    {t("Can't find the exact template? Let AI build it", "模板里没有想要的？让 AI 做")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t("Describe your topic or paste text — validated straight into any engine.", "说清楚想要什么主题，AI 直接生成结构化互动页或对战游戏。")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openGeneratorWith("jeopardy_battle")}
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-stone-200 hover:bg-indigo-50"
                >
                  {t("Battle Grid", "抢答棋盘")}
                </button>
                <button
                  type="button"
                  onClick={() => openGeneratorWith("step_explorer")}
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-stone-200 hover:bg-emerald-50"
                >
                  {t("Step Explorer", "分步讲解")}
                </button>
                <button
                  type="button"
                  onClick={() => openGeneratorWith("escape_lock")}
                  className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-600"
                >
                  {t("Escape Lock", "密码箱闯关")}
                </button>
              </div>
            </div>

            {/* Colored-Dot Subject Pills with Counts (exact screenshot style!) */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSubjectFilter("all")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  subjectFilter === "all"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-50"
                }`}
              >
                {t("All", "全部")}
                <span className={subjectFilter === "all" ? "text-slate-300" : "text-slate-400"}>
                  {allTemplates.length}
                </span>
              </button>

              {TEMPLATE_SUBJECTS.map((meta) => {
                const count = subjectCounts.get(meta.key) ?? 0;
                const active = subjectFilter === meta.key;
                return (
                  <button
                    key={meta.key}
                    type="button"
                    onClick={() => setSubjectFilter(meta.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                    <span>{lang === "zh" ? meta.labelZh : meta.labelEn}</span>
                    <span className={active ? "text-slate-300" : "text-slate-400"}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Subject Tip Strip */}
            {activeSubjectMeta !== null ? (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2 text-xs font-semibold text-amber-900">
                <Lightbulb className="h-4 w-4 shrink-0 text-amber-500" />
                <span>
                  <strong>{lang === "zh" ? activeSubjectMeta.labelZh : activeSubjectMeta.labelEn}:</strong>{" "}
                  {lang === "zh" ? activeSubjectMeta.tipZh : activeSubjectMeta.tipEn}
                </span>
              </div>
            ) : null}

            {/* North American Classroom Routine Filter Row */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                {t("Routine:", "课堂环节：")}
              </span>
              <button
                type="button"
                onClick={() => setRoutineFilter("all")}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  routineFilter === "all"
                    ? "bg-amber-400 text-slate-950"
                    : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-amber-50"
                }`}
              >
                {t("All Routines", "全部环节")}
              </button>
              {ROUTINE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const parsed = RoutineTagSchema.safeParse(tag);
                    if (parsed.success) setRoutineFilter(parsed.data);
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    routineFilter === tag
                      ? "bg-amber-400 text-slate-950"
                      : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-amber-50"
                  }`}
                >
                  {getRoutineTagLabel(tag, lang)}
                </button>
              ))}
            </div>

            {/* Engine Filter Pills + Instant Search */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setEngineFilter("all")}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    engineFilter === "all"
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-50"
                  }`}
                >
                  {t("All Engines", "全部引擎")}
                </button>
                {ENGINE_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      const parsed = EngineTypeSchema.safeParse(type);
                      if (parsed.success) setEngineFilter(parsed.data);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      engineFilter === type
                        ? "bg-indigo-600 text-white"
                        : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    {getEngineLabel(type, lang)}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(
                    "Search 93 templates by topic or standard...",
                    "按主题、课标或年级搜索 93 套模板...",
                  )}
                  className="w-full rounded-full border border-stone-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-800 shadow-sm focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Template Grid */}
            {filteredTemplates.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
                <p className="text-sm font-bold text-slate-700">
                  {t("No templates matched your filters.", "没有匹配的模板，试试清除筛选条件。")}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubjectFilter("all");
                    setEngineFilter("all");
                    setRoutineFilter("all");
                    setSearchQuery("");
                  }}
                  className="mt-3 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white"
                >
                  {t("Clear Filters", "清除筛选")}
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTemplates.map((template) => (
                  <DeckCoverCard
                    key={template.id}
                    deck={template}
                    variant="template"
                    onRemix={() => handleRemixTemplate(template)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}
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
