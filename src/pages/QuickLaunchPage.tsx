import { CheckCircle2, Rocket } from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LAUNCH_STEP_LABELS,
  StepSchema,
  type LaunchStep,
} from "../components/launch/launchPresets";
import { LaunchStepAuth } from "../components/launch/LaunchStepAuth";
import { LaunchStepDisplay } from "../components/launch/LaunchStepDisplay";
import { LaunchStepGenerate } from "../components/launch/LaunchStepGenerate";
import { LaunchStepRoster } from "../components/launch/LaunchStepRoster";
import { Navbar } from "../components/Navbar";
import { useDeckGenerator } from "../hooks/useDeckGenerator";
import { useT } from "../i18n/useT";
import type { DisplayMode } from "../schemas/authSchema";
import type {
  EngineType,
  GradeLevel,
  InteractiveDeck,
} from "../schemas/deckSchema";
import { useClassroomStore } from "../store/useClassroomStore";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { useTeacherAuthStore } from "../store/useTeacherAuthStore";
import { playClick, playCorrect } from "../utils/soundEngine";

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
  const [syncedCount, setSyncedCount] = useState<number>(roster.names.length);

  const [engineType, setEngineType] = useState<EngineType>("jeopardy_battle");
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>("Grade 5");
  const [standardCode, setStandardCode] = useState("NGSS 5-LS2-1");
  const [topicOrPassage, setTopicOrPassage] = useState(
    "Ecosystems, producers, consumers, decomposers, and energy flow in food webs.",
  );
  const [generatedDeck, setGeneratedDeck] = useState<InteractiveDeck | null>(null);

  const handleDeckReady = useCallback(
    (deck: InteractiveDeck) => {
      addDeck(deck);
      setGeneratedDeck(deck);
      setStep(4);
    },
    [addDeck],
  );

  const gen = useDeckGenerator({
    byokConfig,
    soundMuted,
    onModeChange: (mode) => setByokConfig({ mode }),
    onDeckReady: handleDeckReady,
  });

  const handleSelectExistingClass = (classId: string) => {
    const target = classes.find((c) => c.id === classId) ?? classes[0];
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
  };

  const handleCreateAndImport = (className: string, names: string[]) => {
    addClass(className, 4, 6);
    addStudents(names);
    setRosterNames(names);
    setSyncedCount(names.length);
    playCorrect(soundMuted);
    setStep(3);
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

        <nav aria-label={t("Launch steps", "开课步骤")} className="mt-6">
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LAUNCH_STEP_LABELS.map((item) => {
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

        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          {step === 1 ? (
            <LaunchStepAuth
              teacher={teacher}
              soundMuted={soundMuted}
              onContinueAsGuest={() => setStep(2)}
              onGoogleDemoPick={(profile) => {
                signInWithGoogle(profile);
                setStep(2);
              }}
              onEmailSignIn={(email) => signInWithEmail(email)}
              onSignOut={signOut}
              onProceed={() => setStep(2)}
            />
          ) : step === 2 ? (
            <LaunchStepRoster
              classes={classes}
              activeClassId={activeClassId}
              soundMuted={soundMuted}
              onSelectExistingClass={handleSelectExistingClass}
              onCreateAndImport={handleCreateAndImport}
              onBack={() => setStep(1)}
            />
          ) : step === 3 ? (
            <LaunchStepGenerate
              engineType={engineType}
              gradeLevel={gradeLevel}
              standardCode={standardCode}
              topicOrPassage={topicOrPassage}
              mode={byokConfig.mode}
              soundMuted={soundMuted}
              isGenerating={gen.isGenerating}
              genStepIndex={gen.generationStepIndex}
              genStepLabel={gen.generationStepLabel}
              genError={gen.generationError}
              onChangeEngine={setEngineType}
              onChangeGrade={setGradeLevel}
              onChangeStandard={setStandardCode}
              onChangeTopic={setTopicOrPassage}
              onChangeMode={(mode) => setByokConfig({ mode })}
              onClearError={gen.clearError}
              onGenerate={(overrideMode) =>
                void gen.generate(
                  { engineType, gradeLevel, topicOrPassage, standardCode },
                  overrideMode,
                )
              }
              onBack={() => setStep(2)}
            />
          ) : generatedDeck !== null ? (
            <LaunchStepDisplay
              deck={generatedDeck}
              syncedCount={syncedCount}
              displayMode={displayMode}
              soundMuted={soundMuted}
              onChangeDisplayMode={setDisplayMode}
              onLaunch={(mode) => void handleLaunchWhiteboard(mode)}
              onGenerateAnother={() => setStep(3)}
            />
          ) : null}
        </section>
      </main>
    </div>
  );
}
