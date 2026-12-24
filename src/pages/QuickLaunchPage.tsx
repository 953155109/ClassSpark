import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Laptop,
  Maximize2,
  Monitor,
  Play,
  RefreshCw,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Volume2,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { GeneratorSkeleton } from "../components/GeneratorSkeleton";
import { Navbar } from "../components/Navbar";
import { GoogleLogoSvg } from "../components/TeacherSignInModal";
import { useT } from "../i18n/useT";
import { GeneratorModeSchema } from "../schemas/appSchema";
import {
  DEMO_GOOGLE_ACCOUNTS,
  type DisplayMode,
} from "../schemas/authSchema";
import {
  ENGINE_TYPES,
  GRADE_LEVELS,
  GradeLevelSchema,
  getEngineLabel,
  type EngineType,
  type GradeLevel,
  type InteractiveDeck,
} from "../schemas/deckSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { useClassroomStore } from "../store/useClassroomStore";
import { useTeacherAuthStore } from "../store/useTeacherAuthStore";
import { generateByokDeck, generateDemoDeck } from "../utils/aiGenerator";
import { trackDeckGenerated } from "../utils/analytics";
import {
  anonymizeRosterDraft,
  detectPromptPii,
  generateAnonymousNicknames,
  scrubPromptPii,
  validateRosterLines,
  type PiiViolation,
} from "../utils/piiGuard";
import { playClick, playCorrect } from "../utils/soundEngine";

const StepSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);
type LaunchStep = z.infer<typeof StepSchema>;

interface StandardPreset {
  id: string;
  badge: string;
  labelEn: string;
  labelZh: string;
  grade: GradeLevel;
  standardCode: string;
  engineType: EngineType;
  topic: string;
}

const STANDARD_PRESETS: readonly StandardPreset[] = [
  {
    id: "preset-ecosystems",
    badge: "NGSS 5-LS2-1",
    labelEn: "Ecosystems & Food Webs",
    labelZh: "生态系统与食物网",
    grade: "Grade 5",
    standardCode: "NGSS 5-LS2-1",
    engineType: "jeopardy_battle",
    topic: "Ecosystems, producers, consumers, decomposers, and energy flow in food webs.",
  },
  {
    id: "preset-ratios",
    badge: "CCSS 6.RP.A.1",
    labelEn: "Ratios & Proportions",
    labelZh: "比与比例",
    grade: "Grade 6",
    standardCode: "CCSS 6.RP.A.1",
    engineType: "jeopardy_battle",
    topic: "Ratio language, equivalent ratios, unit rates, and real-world scaling.",
  },
  {
    id: "preset-fractions",
    badge: "CCSS 4.NF.A.1",
    labelEn: "Equivalent Fractions Escape",
    labelZh: "等值分数密室闯关",
    grade: "Grade 4",
    standardCode: "CCSS 4.NF.A.1",
    engineType: "escape_lock",
    topic: "Equivalent fractions, comparing denominators, and unlocking a 4-digit fraction vault.",
  },
  {
    id: "preset-matter",
    badge: "NGSS MS-PS1-2",
    labelEn: "Physical vs. Chemical Changes",
    labelZh: "物理与化学变化分类",
    grade: "Grade 6",
    standardCode: "NGSS MS-PS1-2",
    engineType: "touch_sort",
    topic: "Sort everyday lab and kitchen observations into physical vs. chemical changes.",
  },
  {
    id: "preset-races",
    badge: "CCSS 5.RL.1",
    labelEn: "Text Evidence (RACES)",
    labelZh: "阅读证据 RACES 写作",
    grade: "Grade 5",
    standardCode: "CCSS 5.RL.1",
    engineType: "step_explorer",
    topic: "Teach RACES constructed response: Restate, Answer, Cite evidence, Explain, and Summarize.",
  },
  {
    id: "preset-civics",
    badge: "C3 D2.Civ.2",
    labelEn: "US Constitution & Rights",
    labelZh: "美国宪法与公民辩论",
    grade: "Grade 7",
    standardCode: "C3 D2.Civ.2",
    engineType: "four_corners",
    topic: "Debate constitutional rights, checks and balances, and digital citizenship in middle school.",
  },
];

interface GenerationError {
  message: string;
  details?: string;
  isPiiBlock?: boolean;
}

export function QuickLaunchPage() {
  const { t, lang } = useT();
  const navigate = useNavigate();

  const teacher = useTeacherAuthStore((state) => state.teacher);
  const displayMode = useTeacherAuthStore((state) => state.displayMode);
  const signInWithGoogle = useTeacherAuthStore((state) => state.signInWithGoogle);
  const signInWithEmail = useTeacherAuthStore((state) => state.signInWithEmail);
  const signOut = useTeacherAuthStore((state) => state.signOut);
  const setDisplayMode = useTeacherAuthStore((state) => state.setDisplayMode);

  const classes = useClassroomStore((state) => state.classes);
  const activeClassId = useClassroomStore((state) => state.activeClassId);
  const setActiveClass = useClassroomStore((state) => state.setActiveClass);
  const addClass = useClassroomStore((state) => state.addClass);
  const addStudents = useClassroomStore((state) => state.addStudents);

  const addDeck = useClassSparkStore((state) => state.addDeck);
  const byokConfig = useClassSparkStore((state) => state.byokConfig);
  const setByokConfig = useClassSparkStore((state) => state.setByokConfig);
  const setRosterNames = useClassSparkStore((state) => state.setRosterNames);
  const roster = useClassSparkStore((state) => state.roster);
  const soundMuted = useClassSparkStore((state) => state.soundMuted);

  const [step, setStep] = useState<LaunchStep>(teacher !== null ? 2 : 1);

  // Step 1: Experience Mode
  const [personaDrawerOpen, setPersonaDrawerOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);

  // Step 2: Class Roster
  const [rosterTab, setRosterTab] = useState<"existing" | "new">("existing");
  const [selectedClassId, setSelectedClassId] = useState<string>(activeClassId);
  const [newClassName, setNewClassName] = useState("Period 3 – Science");
  const [rosterDraft, setRosterDraft] = useState(
    "Alex M.\nMaya R.\nNoah K.\nSofia T.",
  );
  const [piiViolations, setPiiViolations] = useState<PiiViolation[]>([]);
  const [syncedCount, setSyncedCount] = useState<number>(roster.names.length);

  // Step 3: Topic + Standard + AI Generate
  const [engineType, setEngineType] = useState<EngineType>("jeopardy_battle");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("Grade 5");
  const [standardCode, setStandardCode] = useState("NGSS 5-LS2-1");
  const [topicOrPassage, setTopicOrPassage] = useState(
    "Ecosystems, producers, consumers, decomposers, and energy flow in food webs.",
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStepIndex, setGenStepIndex] = useState(0);
  const [genStepLabel, setGenStepLabel] = useState("");
  const [genError, setGenError] = useState<GenerationError | null>(null);

  // Step 4: Generated deck ready to project
  const [generatedDeck, setGeneratedDeck] = useState<InteractiveDeck | null>(null);

  const stepLabels: ReadonlyArray<{ num: LaunchStep; en: string; zh: string }> = [
    { num: 1, en: "Get Started", zh: "选择体验方式" },
    { num: 2, en: "Class Roster", zh: "班级名单" },
    { num: 3, en: "Topic & Standard", zh: "主题与课标" },
    { num: 4, en: "Project & Play", zh: "全屏开玩" },
  ];

  const handleGoogleContinue = (profile: { name: string; email: string }) => {
    playCorrect(soundMuted);
    signInWithGoogle(profile);
    setStep(2);
  };

  const handleEmailSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = signInWithEmail(emailInput);
    if (!ok) {
      setEmailError(
        t("Please enter a valid school email address.", "请输入有效的学校邮箱地址。"),
      );
      return;
    }
    setEmailError(null);
    playCorrect(soundMuted);
    setStep(2);
  };

  const handleInsertNicknames = () => {
    playClick(soundMuted);
    setRosterDraft(generateAnonymousNicknames(8).join("\n"));
    setPiiViolations([]);
  };

  const handleAutoAnonymize = () => {
    playClick(soundMuted);
    const cleaned = anonymizeRosterDraft(rosterDraft);
    setRosterDraft(cleaned);
    const check = validateRosterLines(cleaned);
    setPiiViolations(check.ok ? [] : check.violations);
  };

  const handleConfirmRoster = () => {
    if (rosterTab === "existing") {
      const target = classes.find((c) => c.id === selectedClassId) ?? classes[0];
      if (target !== undefined) {
        setActiveClass(target.id);
        const names = target.students.map((s) => s.name);
        if (names.length > 0) {
          setRosterNames(names);
          setSyncedCount(names.length);
        }
      }
      playClick(soundMuted);
      setStep(3);
      return;
    }

    const validation = validateRosterLines(rosterDraft);
    if (!validation.ok) {
      setPiiViolations(validation.violations);
      return;
    }
    if (validation.names.length === 0) {
      setPiiViolations([
        {
          line: "(empty)",
          kind: "length",
          reason: t(
            "Please add at least 1 student initial or anonymous nickname.",
            "请至少输入 1 个学生缩写或匿名昵称。",
          ),
        },
      ]);
      return;
    }
    setPiiViolations([]);
    addClass(newClassName.trim() || "New Period", 4, 6);
    addStudents(validation.names);
    setRosterNames(validation.names);
    setSyncedCount(validation.names.length);
    playCorrect(soundMuted);
    setStep(3);
  };

  const applyPreset = (preset: StandardPreset) => {
    playClick(soundMuted);
    setGradeLevel(preset.grade);
    setStandardCode(preset.standardCode);
    setEngineType(preset.engineType);
    setTopicOrPassage(preset.topic);
    setGenError(null);
  };

  const handleGenerate = async (overrideMode?: "demo" | "byok") => {
    const modeToUse = overrideMode ?? byokConfig.mode;
    if (overrideMode !== undefined) {
      setByokConfig({ mode: overrideMode });
    }
    setGenError(null);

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
    setGenStepLabel(
      t("Aligning lesson to US standards...", "正在对齐美国课标..."),
    );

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
    setGeneratedDeck(result.deck);
    playCorrect(soundMuted);
    setStep(4);
  };

  const handleLaunchWhiteboard = async (mode: DisplayMode) => {
    if (generatedDeck === null) {
      return;
    }
    playClick(soundMuted);
    setDisplayMode(mode);
    if (mode === "whiteboard_16_9") {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        // Ignore fullscreen denial in automated or restricted contexts.
      }
    }
    navigate(`/play/${generatedDeck.id}?mode=${mode}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-4xl px-4 py-7 sm:px-6 lg:py-10">
        {/* Title & 3-Min Promise */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700 ring-1 ring-indigo-200/70">
            <Rocket className="h-3.5 w-3.5" />
            {t("3-Minute Classroom Launch Loop", "3 分钟极爽开课闭环")}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t(
              "From Zero Setup to Live Whiteboard Game",
              "零门槛启动，直达全屏白板互动游戏",
            )}
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
            {t(
              "Built for 16:9 classroom whiteboards and 13\" Chromebooks — zero student logins required.",
              "针对 16:9 教室白板与 13 寸 Chromebook 双端适配——学生全程零登录。",
            )}
          </p>
        </div>

        {/* 4-Step Progress Bar */}
        <nav aria-label={t("Launch steps", "开课步骤")} className="mt-6">
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stepLabels.map((item) => {
              const active = step === item.num;
              const completed = step > item.num;
              return (
                <li key={item.num}>
                  <button
                    type="button"
                    disabled={item.num === 4 && generatedDeck === null}
                    onClick={() => {
                      const parsed = StepSchema.safeParse(item.num);
                      if (parsed.success) {
                        playClick(soundMuted);
                        setStep(parsed.data);
                      }
                    }}
                    className={`flex w-full items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-bold transition disabled:opacity-45 ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                        : completed
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300"
                          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-black ${
                        active
                          ? "bg-white text-indigo-700"
                          : completed
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.num}
                    </span>
                    <span className="truncate">
                      {lang === "zh" ? item.zh : item.en}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Active Step Card */}
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          {/* STEP 1: Choose Experience Mode (Honest Guest-First + Optional Demo Persona) */}
          {step === 1 ? (
            <div className="mx-auto max-w-lg text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                {t("Step 1 · Choose How to Start", "第 1 步 · 选择体验方式")}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                {teacher !== null
                  ? t("Demo Persona Active", "已启用示例教师身份")
                  : t(
                      "Launch Instantly — No Sign-In Required",
                      "免登录立即开始体验",
                    )}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                {t(
                  "Try the full classroom workflow right in your browser. Zero student accounts and zero data sent to our servers.",
                  "直接在浏览器里体验完整课堂流程。零学生账号、零数据上传服务器。",
                )}
              </p>

              {teacher !== null ? (
                <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-left">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {teacher.name}
                        </p>
                        <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900">
                          Demo Preview
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-600">{teacher.email}</p>
                      <p className="mt-1 text-[11px] font-semibold text-amber-900">
                        {teacher.provider === "google_sso"
                          ? t(
                              "Simulated Workspace persona stored locally (not live Google OAuth).",
                              "本地模拟教育账号身份（非真实 Google OAuth 登录）。",
                            )
                          : t("Local demo school email", "本地演示学校邮箱")}
                      </p>
                    </div>
                    <GoogleLogoSvg className="h-7 w-7 shrink-0" />
                  </div>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-indigo-500"
                    >
                      {t("Continue to Class Roster", "下一步：导入班级名单")}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {t("Switch to Guest", "切回访客模式")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      playCorrect(soundMuted);
                      setStep(2);
                    }}
                    className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-indigo-600 px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500"
                  >
                    <Rocket className="h-5 w-5 shrink-0" />
                    {t(
                      "Launch Instantly as Guest (No Sign-In)",
                      "以访客身份立即开始（免登录）",
                    )}
                    <ArrowRight className="h-5 w-5 shrink-0" />
                  </button>

                  <p className="text-[11px] font-semibold text-emerald-700">
                    {t(
                      "100% Zero-Student-PII • Works on SMART Boards & Chromebooks • COPPA & FERPA Safe",
                      "100% 零学生个人信息 • 适配 SMART 白板与 Chromebook • 符合 COPPA & FERPA",
                    )}
                  </p>

                  {/* Collapsible Simulated Workspace Demo Persona Section */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-left">
                    <button
                      type="button"
                      aria-expanded={personaDrawerOpen}
                      onClick={() => {
                        playClick(soundMuted);
                        setPersonaDrawerOpen((prev) => !prev);
                      }}
                      className="flex w-full items-center justify-between gap-2 px-4 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <span>
                          {t(
                            "Preview Demo Teacher Persona (Simulated Workspace Account)",
                            "预览示例教师身份（模拟教育账号）",
                          )}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-amber-800">
                          Demo Preview
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          personaDrawerOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {personaDrawerOpen ? (
                      <div className="space-y-3 border-t border-slate-200 bg-white p-4">
                        <p className="text-[11px] leading-relaxed text-slate-500">
                          {t(
                            "Preview only — these are simulated local accounts to test teacher-facing branding (not live Google OAuth). Real Google Workspace SSO launches in v1.1.",
                            "仅作演示预览——以下为本地模拟账号，用于体验教师端界面（非真实 Google OAuth 登录）。真实 Google SSO 将在 v1.1 上线。",
                          )}
                        </p>

                        <div className="space-y-2">
                          {DEMO_GOOGLE_ACCOUNTS.map((acct) => (
                            <button
                              key={acct.email}
                              type="button"
                              onClick={() => handleGoogleContinue(acct)}
                              className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-white"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <GoogleLogoSvg className="h-5 w-5 shrink-0" />
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-extrabold text-slate-900">
                                    {acct.name}
                                  </p>
                                  <p className="truncate text-[11px] text-slate-500">
                                    {acct.email} · {lang === "zh" ? acct.roleZh : acct.roleEn}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-amber-800">
                                Demo Preview
                              </span>
                            </button>
                          ))}
                        </div>

                        <div className="my-2 flex items-center gap-3">
                          <span className="h-px flex-1 bg-slate-200" />
                          <span className="text-[10px] font-bold uppercase text-slate-400">
                            {t("Or local school email", "或本地演示邮箱")}
                          </span>
                          <span className="h-px flex-1 bg-slate-200" />
                        </div>

                        <form onSubmit={handleEmailSignIn} className="flex gap-2">
                          <input
                            type="email"
                            value={emailInput}
                            onChange={(e) => {
                              setEmailInput(e.target.value);
                              if (emailError !== null) setEmailError(null);
                            }}
                            placeholder="teacher@school.edu"
                            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500"
                          />
                          <button
                            type="submit"
                            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                          >
                            {t("Preview", "体验")}
                          </button>
                        </form>
                        {emailError !== null ? (
                          <p className="text-left text-xs font-semibold text-rose-600">
                            {emailError}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* STEP 2: Import Class Roster / Create Class */}
          {step === 2 ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                    <Users className="h-3.5 w-3.5" />
                    {t("Step 2 · Zero-PII Class Roster", "第 2 步 · 零隐私班级名单")}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                    {t(
                      "Pick a Period or Import Safe Initials",
                      "选择走班班级或导入脱敏名单",
                    )}
                  </h2>
                </div>

                <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setRosterTab("existing")}
                    className={`rounded-full px-3.5 py-1.5 transition ${
                      rosterTab === "existing"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    {t("Existing Period", "已有班级")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRosterTab("new")}
                    className={`rounded-full px-3.5 py-1.5 transition ${
                      rosterTab === "new"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    {t("Create & Import", "新建并导入")}
                  </button>
                </div>
              </div>

              {rosterTab === "existing" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {classes.map((cls) => {
                    const selected = selectedClassId === cls.id;
                    return (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => {
                          playClick(soundMuted);
                          setSelectedClassId(cls.id);
                        }}
                        className={`rounded-2xl border-2 p-4 text-left transition ${
                          selected
                            ? "border-indigo-600 bg-indigo-50/70"
                            : "border-slate-200 bg-white hover:border-indigo-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base font-extrabold text-slate-900">
                            {cls.name}
                          </span>
                          <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {cls.students.length} {t("students", "人")}
                          </span>
                        </div>
                        <p className="mt-2 truncate text-xs text-slate-500">
                          {cls.students
                            .slice(0, 5)
                            .map((s) => s.name)
                            .join(", ")}
                          {cls.students.length > 5 ? " ..." : ""}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <label
                      htmlFor="launch-class-name"
                      className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
                    >
                      {t("Class / Period Name", "班级名称")}
                    </label>
                    <input
                      id="launch-class-name"
                      type="text"
                      maxLength={40}
                      value={newClassName}
                      onChange={(e) => setNewClassName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="launch-roster-textarea"
                      className="text-xs font-bold text-slate-700"
                    >
                      {t(
                        "Paste First Name + Last Initial (Alex M.) or Nicknames (Blue Panda)",
                        "粘贴“名 + 姓首字母”（如 Alex M.）或匿名昵称（如 Blue Panda）",
                      )}
                    </label>
                    <button
                      type="button"
                      onClick={handleInsertNicknames}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      {t("Insert 8 Anonymous Nicknames", "填入 8 个匿名昵称")}
                    </button>
                  </div>

                  <textarea
                    id="launch-roster-textarea"
                    rows={5}
                    value={rosterDraft}
                    onChange={(e) => setRosterDraft(e.target.value)}
                    placeholder={"Alex M.\nMaya R.\nBlue Panda"}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500"
                  />

                  {piiViolations.length > 0 ? (
                    <div
                      role="alert"
                      className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-bold">
                          <ShieldAlert className="h-4 w-4 text-rose-600" />
                          {t("Save blocked (Zero-PII Guard)", "已拦截（零隐私守卫）")}
                        </p>
                        <button
                          type="button"
                          onClick={handleAutoAnonymize}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
                        >
                          {t(
                            "Auto-Convert to Initials (Alex M.)",
                            "一键脱敏为首字母缩写",
                          )}
                        </button>
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5">
                        {piiViolations.slice(0, 4).map((v, idx) => (
                          <li key={`${v.line}-${idx}`}>
                            <strong>&ldquo;{v.line}&rdquo;</strong> — {v.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("Back", "上一步")}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRoster}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-500"
                >
                  {t("Sync Roster & Continue", "同步名单并继续")}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 3: Topic + US Standard + AI Generate */}
          {step === 3 ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    {t("Step 3 · Align Standard & Generate", "第 3 步 · 对齐课标并 AI 生成")}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                    {t(
                      "Pick a US Standard (CCSS / NGSS) or Paste Your Topic",
                      "选择美国课标（CCSS / NGSS）或粘贴课文",
                    )}
                  </h2>
                </div>

                <div className="inline-flex rounded-full bg-slate-100 p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = GeneratorModeSchema.safeParse("demo");
                      if (parsed.success) setByokConfig({ mode: parsed.data });
                    }}
                    className={`rounded-full px-3 py-1 transition ${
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
                    className={`rounded-full px-3 py-1 transition ${
                      byokConfig.mode === "byok"
                        ? "bg-slate-900 text-white"
                        : "text-slate-600"
                    }`}
                  >
                    {t("BYOK API", "自带 API")}
                  </button>
                </div>
              </div>

              {/* 1-Click US Standard Preset Chips */}
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t("Quick-Fill US Standards", "一键填入美国高频课标")}
                </p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {STANDARD_PRESETS.map((preset) => {
                    const active = standardCode === preset.standardCode && engineType === preset.engineType;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          active
                            ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-500/40"
                            : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-white"
                        }`}
                      >
                        <span className="inline-block rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                          {preset.badge}
                        </span>
                        <p className="mt-1 text-xs font-extrabold text-slate-900">
                          {lang === "zh" ? preset.labelZh : preset.labelEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                    {t("Grade Level", "年级")}
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => {
                      const parsed = GradeLevelSchema.safeParse(e.target.value);
                      if (parsed.success) setGradeLevel(parsed.data);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold"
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
                    {t("Standard Code (CCSS / NGSS)", "课标代码")}
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={standardCode}
                    onChange={(e) => setStandardCode(e.target.value)}
                    placeholder="NGSS 5-LS2-1"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t("Interactive Game Engine", "选择互动游戏引擎")}
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ENGINE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEngineType(type)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        engineType === type
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                      }`}
                    >
                      {getEngineLabel(type, lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {t("Topic or Lesson Passage", "课程主题或课文")}
                </label>
                <textarea
                  rows={3}
                  value={topicOrPassage}
                  onChange={(e) => setTopicOrPassage(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-2.5 text-sm focus:border-indigo-500"
                />
              </div>

              {isGenerating ? (
                <GeneratorSkeleton
                  currentStepIndex={genStepIndex}
                  currentStepLabel={genStepLabel}
                />
              ) : null}

              {!isGenerating && genError !== null ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-950"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    <div>
                      <p className="text-sm font-bold">{genError.message}</p>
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
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            {t("Scrub PII & Retry", "自动脱敏并重试")}
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => void handleGenerate()}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <RefreshCw className="h-3 w-3" />
                          {t("Retry", "重试")}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleGenerate("demo")}
                          className="rounded-full border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-800"
                        >
                          {t("Use Demo Mode", "切换 Demo 模式")}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("Back", "上一步")}
                </button>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => void handleGenerate()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {isGenerating
                    ? t("Generating...", "正在生成...")
                    : t("Generate Live Game (30s)", "30 秒生成互动游戏")}
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 4: Choose Display Target & Launch Fullscreen */}
          {step === 4 && generatedDeck !== null ? (
            <div className="space-y-6 text-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {t("Step 4 · Ready to Project!", "第 4 步 · 已就绪，全屏开玩！")}
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {generatedDeck.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-800">
                    {getEngineLabel(generatedDeck.engineType, lang)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                    {generatedDeck.gradeLevel}
                  </span>
                  {generatedDeck.standardCode ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-emerald-800">
                      {generatedDeck.standardCode}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Included live tools strip */}
              <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 text-xs font-bold text-slate-700 sm:grid-cols-4">
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                  <Volume2 className="h-4 w-4 text-indigo-600" />
                  {t("Offline SFX", "离线音效")}
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                  <Users className="h-4 w-4 text-amber-600" />
                  {syncedCount} {t("in Picker", "人点名器")}
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                  <Clock className="h-4 w-4 text-emerald-600" />
                  {t("Live Timer", "倒计时")}
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  {t("Zero-PII", "零隐私")}
                </div>
              </div>

              {/* Display Mode Selector: 16:9 Whiteboard vs 13" Chromebook */}
              <div className="mx-auto grid max-w-2xl gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    playClick(soundMuted);
                    setDisplayMode("whiteboard_16_9");
                  }}
                  className={`rounded-2xl border-2 p-5 text-left transition ${
                    displayMode === "whiteboard_16_9"
                      ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                      : "border-slate-200 bg-white hover:border-indigo-300"
                  }`}
                >
                  <Monitor className="h-7 w-7 text-indigo-600" />
                  <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                    {t("16:9 Classroom Whiteboard", "16:9 教室白板模式")}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {t(
                      "Extra-large fonts & wide spacing built for SMART Boards and Promethean panels.",
                      "大字号高对比度，专为 SMART 白板与教室投影大屏优化。",
                    )}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick(soundMuted);
                    setDisplayMode("chromebook_13");
                  }}
                  className={`rounded-2xl border-2 p-5 text-left transition ${
                    displayMode === "chromebook_13"
                      ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                      : "border-slate-200 bg-white hover:border-emerald-300"
                  }`}
                >
                  <Laptop className="h-7 w-7 text-emerald-600" />
                  <h3 className="mt-2.5 text-base font-extrabold text-slate-900">
                    {t("13\" Chromebook Mode", "13 寸 Chromebook 模式")}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {t(
                      "Compact spacing tuned for 1366×768 screens so the entire board & dock fit with zero scroll.",
                      "紧凑布局适配 1366×768 屏幕，整张棋盘与底部工具条一屏显示不滚动。",
                    )}
                  </p>
                </button>
              </div>

              <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void handleLaunchWhiteboard(displayMode)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-indigo-600/25 transition hover:-translate-y-0.5 hover:bg-indigo-500"
                >
                  {displayMode === "whiteboard_16_9" ? (
                    <Maximize2 className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5 fill-white" />
                  )}
                  {displayMode === "whiteboard_16_9"
                    ? t(
                        "Launch Fullscreen Whiteboard & Play!",
                        "全屏投到教室白板开玩！",
                      )
                    : t(
                        "Launch 13\" Chromebook View & Play!",
                        "以 13 寸 Chromebook 视图开玩！",
                      )}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {t("Generate Another", "再生成一份")}
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
