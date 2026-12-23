import {
  ArrowLeftRight,
  Award,
  Check,
  Clock,
  Eye,
  EyeOff,
  FlipVertical2,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings2,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Star,
  Trash2,
  UserMinus,
  UserPlus,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import {
  ClassroomSceneSvg,
  type FloatingSceneBurst,
} from "../components/ClassroomSceneSvg";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { PraiseCardModal } from "../components/PraiseCardModal";
import { StudentAvatar } from "../components/StudentAvatar";
import { useT } from "../i18n/useT";
import { TEAM_COLORS } from "../schemas/appSchema";
import type { Student } from "../schemas/classroomSchema";
import { useClassroomStore } from "../store/useClassroomStore";
import { useClassSparkStore } from "../store/useClassSparkStore";
import {
  anonymizeRosterDraft,
  generateAnonymousNicknames,
  validateRosterLines,
  type PiiViolation,
} from "../utils/piiGuard";
import {
  playClick,
  playCorrect,
  playSpinTick,
  playTimerDone,
  playWinner,
} from "../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../utils/teamStyles";

const DockModeSchema = z.enum(["class", "stars", "arrange"]);
type DockMode = z.infer<typeof DockModeSchema>;

const TIMER_PRESETS = [
  { label: "30s", seconds: 30 },
  { label: "1m", seconds: 60 },
  { label: "3m", seconds: 180 },
  { label: "5m", seconds: 300 },
] as const;

const PRAISE_CHIPS: ReadonlyArray<{ labelEn: string; labelZh: string }> = [
  { labelEn: "Teamwork", labelZh: "团队合作" },
  { labelEn: "Great Question", labelZh: "善于提问" },
  { labelEn: "Helped a Peer", labelZh: "友善互助" },
  { labelEn: "Focused Effort", labelZh: "专注努力" },
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface DeskPopoverState {
  studentId: string;
  x: number;
  y: number;
}

export function ClassroomPage() {
  const { t, lang } = useT();
  const navigate = useNavigate();

  const classes = useClassroomStore((state) => state.classes);
  const activeClassId = useClassroomStore((state) => state.activeClassId);
  const showStars = useClassroomStore((state) => state.showStars);

  const setActiveClass = useClassroomStore((state) => state.setActiveClass);
  const addClass = useClassroomStore((state) => state.addClass);
  const deleteClass = useClassroomStore((state) => state.deleteClass);
  const updateLayout = useClassroomStore((state) => state.updateLayout);
  const addStudents = useClassroomStore((state) => state.addStudents);
  const removeStudent = useClassroomStore((state) => state.removeStudent);
  const setStudentColor = useClassroomStore((state) => state.setStudentColor);
  const seatStudent = useClassroomStore((state) => state.seatStudent);
  const moveSeat = useClassroomStore((state) => state.moveSeat);
  const unseat = useClassroomStore((state) => state.unseat);
  const shuffleSeats = useClassroomStore((state) => state.shuffleSeats);
  const awardStar = useClassroomStore((state) => state.awardStar);
  const awardAll = useClassroomStore((state) => state.awardAll);
  const resetStars = useClassroomStore((state) => state.resetStars);
  const toggleShowStars = useClassroomStore((state) => state.toggleShowStars);

  const decks = useClassSparkStore((state) => state.decks);
  const soundMuted = useClassSparkStore((state) => state.soundMuted);
  const toggleSoundMuted = useClassSparkStore((state) => state.toggleSoundMuted);
  const setRosterNames = useClassSparkStore((state) => state.setRosterNames);

  const activeClass =
    classes.find((item) => item.id === activeClassId) ?? classes[0] ?? null;

  const [mode, setMode] = useState<DockMode>("class");
  const [teacherView, setTeacherView] = useState(false);
  const [zoomScale, setZoomScale] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Popovers & menus
  const [popover, setPopover] = useState<DeskPopoverState | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);

  // Arrange & placement
  const [swapFromKey, setSwapFromKey] = useState<string | null>(null);
  const [placingUnseatedId, setPlacingUnseatedId] = useState<string | null>(null);

  // Random spotlight
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [isSpotlighting, setIsSpotlighting] = useState(false);
  const spotlightTimerRef = useRef<number | null>(null);

  // Hand raises & floating +1 ★ bursts
  const [handRaisedIds, setHandRaisedIds] = useState<string[]>([]);
  const [floatingBursts, setFloatingBursts] = useState<FloatingSceneBurst[]>([]);

  // Timer (reflects live on Smart Screen too!)
  const [timerPreset, setTimerPreset] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  // Modals
  const [praiseStudentId, setPraiseStudentId] = useState<string | null>(null);
  const [addStudentsOpen, setAddStudentsOpen] = useState(false);
  const [rosterDraft, setRosterDraft] = useState("");
  const [piiViolations, setPiiViolations] = useState<PiiViolation[]>([]);

  const [addClassOpen, setAddClassOpen] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassRows, setNewClassRows] = useState(4);
  const [newClassCols, setNewClassCols] = useState(6);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          playTimerDone(soundMuted);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, soundMuted]);

  useEffect(() => {
    return () => {
      if (spotlightTimerRef.current !== null) {
        window.clearInterval(spotlightTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPopover(null);
        setSettingsOpen(false);
        setTimerOpen(false);
        setSwapFromKey(null);
        setPlacingUnseatedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setPopover(null);
    setSwapFromKey(null);
    setPlacingUnseatedId(null);
    setSpotlightId(null);
  }, [activeClassId]);

  if (activeClass === null) {
    return null;
  }

  const studentById = new Map<string, Student>();
  for (const stu of activeClass.students) {
    studentById.set(stu.id, stu);
  }
  const seatedIds = new Set(Object.values(activeClass.seats));
  const unseatedStudents = activeClass.students.filter((stu) => !seatedIds.has(stu.id));
  const occupiedIds = Array.from(seatedIds).filter((id) => studentById.has(id));

  const popoverStudent =
    popover !== null ? studentById.get(popover.studentId) ?? null : null;
  const spotlightStudent =
    spotlightId !== null ? studentById.get(spotlightId) ?? null : null;
  const praiseStudent =
    praiseStudentId !== null ? studentById.get(praiseStudentId) ?? null : null;

  const firstDeck = decks[0];
  const nextDeckTitle = firstDeck?.title ?? "Ecosystems & Food Webs";
  const launchGameTarget = firstDeck !== undefined ? `/play/${firstDeck.id}` : "/app";

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  };

  const celebrate = (studentIds: readonly string[], label = "+1 ★") => {
    if (studentIds.length === 0) {
      return;
    }
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newBursts: FloatingSceneBurst[] = studentIds.map((studentId) => ({
      id: `${stamp}-${studentId}`,
      studentId,
      label,
    }));
    setHandRaisedIds((prev) => Array.from(new Set([...prev, ...studentIds])));
    setFloatingBursts((prev) => [...prev, ...newBursts]);

    window.setTimeout(() => {
      setHandRaisedIds((prev) => prev.filter((id) => !studentIds.includes(id)));
    }, 1150);
    window.setTimeout(() => {
      const drop = new Set(newBursts.map((b) => b.id));
      setFloatingBursts((prev) => prev.filter((b) => !drop.has(b.id)));
    }, 1250);
  };

  const handleAwardSingle = (studentId: string, label?: string) => {
    awardStar(studentId, 1);
    playCorrect(soundMuted);
    celebrate([studentId], label ? `${label} +1` : "+1 ★");
  };

  const handleAwardAll = () => {
    if (activeClass.students.length === 0) {
      return;
    }
    awardAll();
    playCorrect(soundMuted);
    celebrate(
      activeClass.students.map((s) => s.id),
      "+1 ★",
    );
    showToast(
      t(
        `Whole class +1 ★ (${activeClass.students.length} students)!`,
        `全班 ${activeClass.students.length} 人各 +1 ★！`,
      ),
    );
  };

  const handleSpotlight = () => {
    if (isSpotlighting || occupiedIds.length === 0) {
      return;
    }
    setPopover(null);
    setSettingsOpen(false);
    setTimerOpen(false);
    setSwapFromKey(null);
    setIsSpotlighting(true);
    let ticks = 0;

    spotlightTimerRef.current = window.setInterval(() => {
      ticks += 1;
      const idx = Math.floor(Math.random() * occupiedIds.length);
      const picked = occupiedIds[idx] ?? occupiedIds[0] ?? null;
      setSpotlightId(picked);
      playSpinTick(soundMuted);

      if (ticks >= 14) {
        if (spotlightTimerRef.current !== null) {
          window.clearInterval(spotlightTimerRef.current);
          spotlightTimerRef.current = null;
        }
        if (picked !== null) {
          celebrate([picked], "🎉");
        }
        playWinner(soundMuted);
        setIsSpotlighting(false);
      }
    }, 85);
  };

  const handleSeatClick = (
    key: string,
    student: Student | null,
    clientX: number,
    clientY: number,
  ) => {
    setSettingsOpen(false);
    setTimerOpen(false);

    if (placingUnseatedId !== null) {
      playClick(soundMuted);
      seatStudent(placingUnseatedId, key);
      setPlacingUnseatedId(null);
      return;
    }

    if (mode === "arrange") {
      playClick(soundMuted);
      if (swapFromKey === null) {
        if (student !== null) {
          setSwapFromKey(key);
        }
      } else {
        moveSeat(swapFromKey, key);
        setSwapFromKey(null);
      }
      return;
    }

    if (student === null) {
      setPopover(null);
      return;
    }

    playClick(soundMuted);
    setSpotlightId(null);

    if (popover?.studentId === student.id) {
      setPopover(null);
      return;
    }

    const clampedX = Math.max(16, Math.min(window.innerWidth - 320, clientX - 148));
    const clampedY = Math.max(70, Math.min(window.innerHeight - 360, clientY + 18));
    setPopover({ studentId: student.id, x: clampedX, y: clampedY });
  };

  const handleSaveNewStudents = () => {
    const result = validateRosterLines(rosterDraft);
    if (!result.ok) {
      setPiiViolations(result.violations);
      return;
    }
    if (result.names.length === 0) {
      return;
    }
    setPiiViolations([]);
    addStudents(result.names);
    setRosterDraft("");
    setAddStudentsOpen(false);
    playCorrect(soundMuted);
    showToast(
      t(
        `Added ${result.names.length} Zero-PII ${result.names.length === 1 ? "student" : "students"}.`,
        `已添加 ${result.names.length} 名零隐私学生。`,
      ),
    );
  };

  const handleInsertAnonymousNicknames = () => {
    const existing = activeClass.students.map((s) => s.name);
    const aliases = generateAnonymousNicknames(6, existing);
    setRosterDraft(aliases.join("\n"));
    setPiiViolations([]);
    playClick(soundMuted);
  };

  const handleAutoAnonymizeDraft = () => {
    const cleaned = anonymizeRosterDraft(rosterDraft);
    setRosterDraft(cleaned);
    const recheck = validateRosterLines(cleaned);
    setPiiViolations(recheck.ok ? [] : recheck.violations);
    playClick(soundMuted);
  };

  const handleCreateClass = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = newClassName.trim();
    if (!clean) {
      return;
    }
    addClass(clean, newClassRows, newClassCols);
    setNewClassName("");
    setAddClassOpen(false);
    playClick(soundMuted);
  };

  const handleSyncRoster = () => {
    const names = activeClass.students.map((s) => s.name);
    if (names.length === 0) {
      return;
    }
    setRosterNames(names);
    setSettingsOpen(false);
    playCorrect(soundMuted);
    showToast(
      t(
        `Synced ${names.length} names to Game Picker!`,
        `已同步 ${names.length} 名缩写至游戏抽人器！`,
      ),
    );
  };

  const handleToggleFullscreen = async () => {
    playClick(soundMuted);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes.
    }
  };

  const selectMode = (next: DockMode) => {
    const parsed = DockModeSchema.safeParse(next);
    if (!parsed.success) {
      return;
    }
    playClick(soundMuted);
    setMode(parsed.data);
    setPopover(null);
    setSwapFromKey(null);
    setSettingsOpen(false);
    setTimerOpen(false);
  };

  const timerDisplay = timerRunning || timerFinished ? formatClock(secondsLeft) : null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f4f4f2] text-slate-900">
      {/* Sleek Single Top Bar */}
      <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-stone-200/90 bg-white/95 px-3 backdrop-blur-md sm:px-4">
        {/* Left: Logo + Period Pills + Class & Desks */}
        <div className="flex min-w-0 items-center gap-2">
          <Link
            to="/"
            title={t("Back to Home", "返回首页")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-amber-300 shadow-sm transition hover:bg-indigo-500"
          >
            <Zap className="h-4 w-4 fill-amber-300" />
          </Link>

          {/* Period Pill Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto rounded-full bg-stone-100 p-1">
            {classes.map((cls, idx) => {
              const active = cls.id === activeClass.id;
              const dotColors = ["bg-indigo-500", "bg-rose-500", "bg-emerald-500", "bg-amber-500"] as const;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    playClick(soundMuted);
                    setActiveClass(cls.id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                    active
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${dotColors[idx % 4] ?? "bg-indigo-500"}`} />
                  <span>{cls.name}</span>
                </button>
              );
            })}
            <button
              type="button"
              aria-label={t("Add period", "新建班级")}
              onClick={() => setAddClassOpen(true)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-white hover:text-slate-900"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Class & Desks Popover Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                setTimerOpen(false);
                setSettingsOpen((prev) => !prev);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                settingsOpen
                  ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                  : "border-stone-200 bg-white text-slate-700 hover:bg-stone-50"
              }`}
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t("Class & Desks", "班级与桌椅")}</span>
            </button>

            {settingsOpen ? (
              <div className="absolute left-0 top-11 z-40 w-72 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                  <span className="text-xs font-extrabold text-slate-900">{activeClass.name}</span>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-stone-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600">{t("Rows (1–6)", "排数（1–6）")}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateLayout(Math.max(1, activeClass.rows - 1), activeClass.cols)}
                        className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center font-bold">{activeClass.rows}</span>
                      <button
                        type="button"
                        onClick={() => updateLayout(Math.min(6, activeClass.rows + 1), activeClass.cols)}
                        className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600">{t("Columns (2–8)", "列数（2–8）")}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateLayout(activeClass.rows, Math.max(2, activeClass.cols - 1))}
                        className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center font-bold">{activeClass.cols}</span>
                      <button
                        type="button"
                        onClick={() => updateLayout(activeClass.rows, Math.min(8, activeClass.cols + 1))}
                        className="rounded-lg border border-stone-200 p-1 hover:bg-stone-100"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(false);
                      setPiiViolations([]);
                      setAddStudentsOpen(true);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {t("Add Students (Zero-PII)", "添加学生（零隐私）")}
                  </button>
                  <button
                    type="button"
                    onClick={handleSyncRoster}
                    disabled={activeClass.students.length === 0}
                    className="flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {t("Sync to Game Picker", "同步名单到游戏抽人器")}
                  </button>
                  {classes.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        deleteClass(activeClass.id);
                        setSettingsOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t("Delete This Period", "删除当前班级")}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right: Random Seat, Timer, View Flip, Zoom, Mute, Lang, Fullscreen */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={isSpotlighting || occupiedIds.length === 0}
            onClick={handleSpotlight}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm transition hover:border-amber-400 hover:bg-amber-50 disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5 text-amber-500" />
            <span className="hidden sm:inline">
              {isSpotlighting ? t("Picking...", "抽取中...") : t("Random Seat", "随机点名")}
            </span>
          </button>

          {/* Timer Popover Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                setSettingsOpen(false);
                setTimerOpen((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm transition ${
                timerFinished
                  ? "animate-pulse border-rose-400 bg-rose-600 text-white"
                  : timerRunning
                    ? "border-cyan-400 bg-cyan-600 text-white"
                    : "border-stone-200 bg-white text-slate-800 hover:bg-stone-50"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span className="font-mono tabular-nums">
                {timerDisplay ?? t("Timer", "计时")}
              </span>
            </button>

            {timerOpen ? (
              <div className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl">
                <div className="text-center">
                  <p className="font-mono text-3xl font-black tabular-nums text-slate-900">
                    {formatClock(secondsLeft)}
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-1">
                  {TIMER_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        playClick(soundMuted);
                        setTimerRunning(false);
                        setTimerFinished(false);
                        setTimerPreset(preset.seconds);
                        setSecondsLeft(preset.seconds);
                      }}
                      className={`rounded-lg py-1.5 text-xs font-bold transition ${
                        timerPreset === preset.seconds
                          ? "bg-slate-900 text-white"
                          : "bg-stone-100 text-slate-700 hover:bg-stone-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClick(soundMuted);
                      if (secondsLeft === 0) {
                        setSecondsLeft(timerPreset);
                      }
                      setTimerFinished(false);
                      setTimerRunning((prev) => !prev);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-white" />}
                    {timerRunning ? t("Pause", "暂停") : t("Start", "开始")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick(soundMuted);
                      setTimerRunning(false);
                      setTimerFinished(false);
                      setSecondsLeft(timerPreset);
                    }}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-stone-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              setTeacherView((prev) => !prev);
              setPopover(null);
            }}
            className="hidden items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-stone-50 lg:inline-flex"
          >
            <FlipVertical2 className="h-3.5 w-3.5 text-slate-500" />
            {teacherView ? t("Teacher View", "老师视角") : t("Student View", "学生视角")}
          </button>

          {/* Zoom Controls */}
          <div className="hidden items-center rounded-full border border-stone-200 bg-white p-0.5 shadow-sm xl:flex">
            <button
              type="button"
              aria-label={t("Zoom out", "缩小")}
              onClick={() => setZoomScale((prev) => Math.max(0.55, (prev ?? 0.9) - 0.12))}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-stone-100"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale(null)}
              className="rounded-full px-2.5 text-xs font-semibold text-slate-700 hover:bg-stone-100"
            >
              {zoomScale === null ? t("Fit", "适应") : `${Math.round(zoomScale * 100)}%`}
            </button>
            <button
              type="button"
              aria-label={t("Zoom in", "放大")}
              onClick={() => setZoomScale((prev) => Math.min(1.6, (prev ?? 0.9) + 0.12))}
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 hover:bg-stone-100"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => toggleSoundMuted()}
            aria-label={soundMuted ? t("Unmute", "取消静音") : t("Mute", "静音")}
            className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition ${
              soundMuted
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-stone-200 bg-white text-emerald-600 hover:bg-stone-50"
            }`}
          >
            {soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <LanguageSwitch />

          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-stone-50"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">
              {isFullscreen ? t("Exit", "退出") : t("Fullscreen", "全屏")}
            </span>
          </button>
        </div>
      </header>

      {/* Main Architectural Classroom Canvas Stage */}
      <main
        className={`scene-stage relative flex min-h-0 flex-1 items-center justify-center overflow-auto px-3 pb-24 pt-2 sm:px-6 ${
          spotlightId !== null ? "picking" : ""
        }`}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setPopover(null);
            setSettingsOpen(false);
            setTimerOpen(false);
          }
        }}
      >
        <ClassroomSceneSvg
          classroom={activeClass}
          teacherView={teacherView}
          mode={mode}
          showStars={showStars}
          selectedStudentId={popover?.studentId ?? null}
          swapFromKey={swapFromKey}
          spotlightId={spotlightId}
          isSpotlighting={isSpotlighting}
          placingMode={placingUnseatedId !== null}
          handRaisedIds={handRaisedIds}
          floatingBursts={floatingBursts}
          timerDisplay={timerDisplay}
          nextDeckTitle={nextDeckTitle}
          teacherLabel={t("Ms. Rivera • Grade 5", "Rivera 老师 • 5 年级")}
          zoomScale={zoomScale}
          onSeatClick={handleSeatClick}
          onLaunchGame={() => navigate(launchGameTarget)}
          onOpenStarsBoard={() => selectMode("stars")}
        />
      </main>

      {/* Contextual Floating Toast */}
      {toast !== null ? (
        <div className="pointer-events-none fixed left-1/2 top-16 z-40 -translate-x-1/2 rounded-full bg-slate-900/95 px-4 py-2 text-xs font-bold text-white shadow-xl">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            {toast}
          </span>
        </div>
      ) : null}

      {/* Floating Contextual Student Desk Popover */}
      {popover !== null && popoverStudent !== null ? (
        <div
          className="fixed z-50 w-[296px] rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl"
          style={{ left: popover.x, top: popover.y }}
          role="dialog"
          aria-label={popoverStudent.name}
        >
          <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
            <StudentAvatar
              id={popoverStudent.id}
              color={popoverStudent.color}
              size={48}
              cheering={handRaisedIds.includes(popoverStudent.id)}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-extrabold text-slate-900">
                {popoverStudent.name}
              </p>
              <p className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                {activeClass.stars[popoverStudent.id] ?? 0} {t("positive stars", "颗鼓励星")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPopover(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-1.5">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
              {t("Group", "分组")}
            </span>
            {TEAM_COLORS.map((color) => {
              const style = TEAM_COLOR_STYLES[color];
              const active = popoverStudent.color === color;
              return (
                <button
                  key={color}
                  type="button"
                  aria-label={style.label}
                  onClick={() => setStudentColor(popoverStudent.id, color)}
                  className={`h-5 w-5 rounded-full transition ${style.dot} ${
                    active ? "scale-110 ring-2 ring-slate-900 ring-offset-1" : "opacity-75 hover:opacity-100"
                  }`}
                />
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {PRAISE_CHIPS.map((chip) => {
              const label = lang === "zh" ? chip.labelZh : chip.labelEn;
              return (
                <button
                  key={chip.labelEn}
                  type="button"
                  onClick={() => handleAwardSingle(popoverStudent.id, label)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-2 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
                >
                  <Plus className="h-3 w-3" />
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setPraiseStudentId(popoverStudent.id);
              setPopover(null);
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-indigo-500"
          >
            <Award className="h-3.5 w-3.5" />
            {t("Multilingual Praise Card", "生成多语言表扬卡")}
          </button>

          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-[11px] font-semibold">
            {(activeClass.stars[popoverStudent.id] ?? 0) > 0 ? (
              <button
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  awardStar(popoverStudent.id, -1);
                }}
                className="text-slate-500 hover:text-slate-900"
              >
                {t("Undo -1", "撤回 -1")}
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  unseat(popoverStudent.id);
                  setPopover(null);
                }}
                className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
              >
                <UserMinus className="h-3 w-3" />
                {t("Unseat", "移出")}
              </button>
              <button
                type="button"
                onClick={() => {
                  removeStudent(popoverStudent.id);
                  setPopover(null);
                }}
                className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800"
              >
                <Trash2 className="h-3 w-3" />
                {t("Remove", "删除")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Floating Bottom Capsule Dock (Exact Reference Aesthetic) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex flex-col items-center gap-2 px-3">
        {/* Contextual Subbar Pill */}
        {spotlightStudent !== null ? (
          <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 rounded-full border border-amber-300 bg-white px-4 py-1.5 text-xs font-bold shadow-xl">
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {isSpotlighting
                ? t("Picking...", "抽取中...")
                : `${t("Picked:", "选中：")} ${spotlightStudent.name}`}
            </span>
            {!isSpotlighting ? (
              <>
                <button
                  type="button"
                  onClick={() => handleAwardSingle(spotlightStudent.id)}
                  className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-500"
                >
                  +1 ★
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPraiseStudentId(spotlightStudent.id);
                    setSpotlightId(null);
                  }}
                  className="rounded-full bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-500"
                >
                  {t("Praise Card", "表扬卡")}
                </button>
                <button
                  type="button"
                  onClick={() => setSpotlightId(null)}
                  className="text-slate-500 hover:text-slate-900"
                >
                  {t("Clear", "清除")}
                </button>
              </>
            ) : null}
          </div>
        ) : mode === "stars" ? (
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-bold shadow-xl">
            <button
              type="button"
              onClick={handleAwardAll}
              className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-500"
            >
              {t("Class +1 ★", "全班 +1 ★")}
            </button>
            <button
              type="button"
              onClick={toggleShowStars}
              className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-slate-700 hover:bg-stone-200"
            >
              {showStars ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showStars ? t("Hide Stars", "隐藏星星") : t("Show Stars", "显示星星")}
            </button>
            <button
              type="button"
              onClick={() => {
                playClick(soundMuted);
                resetStars();
                showToast(t("Stars cleared for a fresh week.", "已清空鼓励星。"));
              }}
              className="rounded-full px-2.5 py-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
            >
              {t("Reset", "重置")}
            </button>
          </div>
        ) : mode === "arrange" || unseatedStudents.length > 0 ? (
          <div className="pointer-events-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-bold shadow-xl">
            {mode === "arrange" ? (
              <>
                <span className="text-slate-600">
                  {swapFromKey !== null
                    ? t("Click target desk to swap", "点击目标课桌交换座位")
                    : t("Click two desks to swap", "依次点击两张课桌交换")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playClick(soundMuted);
                    shuffleSeats();
                    setSwapFromKey(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-white hover:bg-indigo-600"
                >
                  <Shuffle className="h-3 w-3" />
                  {t("Shuffle", "打乱")}
                </button>
              </>
            ) : null}
            {unseatedStudents.slice(0, 6).map((stu) => (
              <button
                key={stu.id}
                type="button"
                onClick={() =>
                  setPlacingUnseatedId((prev) => (prev === stu.id ? null : stu.id))
                }
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                  placingUnseatedId === stu.id
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-amber-300 bg-amber-50 text-amber-900"
                }`}
              >
                + {stu.name}
              </button>
            ))}
          </div>
        ) : null}

        {/* Main Segmented Capsule */}
        <nav
          aria-label={t("Classroom modes", "课堂模式")}
          className="pointer-events-auto flex items-center gap-1 rounded-full border border-stone-200 bg-white p-1.5 shadow-2xl"
        >
          <button
            type="button"
            onClick={() => selectMode("class")}
            className={`rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              mode === "class"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
            }`}
          >
            {t("Class", "上课")}
          </button>
          <button
            type="button"
            onClick={() => selectMode("stars")}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              mode === "stars"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            {t("Positive Stars", "课堂鼓励")}
          </button>
          <button
            type="button"
            onClick={() => selectMode("arrange")}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              mode === "arrange"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-stone-100 hover:text-slate-900"
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {t("Arrange", "调座位")}
          </button>
          <button
            type="button"
            disabled={activeClass.students.length === 0}
            onClick={() => {
              const first = activeClass.students[0];
              if (first !== undefined) {
                setPraiseStudentId(first.id);
              }
            }}
            className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-40 sm:text-sm"
          >
            <Award className="h-3.5 w-3.5" />
            {t("Praise Cards", "表扬卡")}
          </button>
          <Link
            to={launchGameTarget}
            className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-500 sm:text-sm"
          >
            <Zap className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
            {t("Live Game", "互动游戏")}
          </Link>
        </nav>
      </div>

      {/* Add Students Modal (Zero-PII Guarded) */}
      {addStudentsOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {t("Add Students (Zero-PII Guarded)", "添加学生（零隐私自动拦截）")}
              </h2>
              <button
                type="button"
                onClick={() => setAddStudentsOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {t(
                "Enter First Name + Last Initial (e.g., Alex M., Maya R.) or anonymous nicknames (e.g., Blue Panda). Full names, emails, phones, DOBs, and 6+ digit IDs are blocked automatically. Stored locally inside this browser.",
                "请只输入“名 + 姓首字母”（如 Alex M., Maya R.）或匿名昵称（如 Blue Panda）。系统会自动拦截全名、邮箱、电话、生日和 6 位以上编号，数据仅保存在当前浏览器本地。",
              )}
            </p>
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={handleInsertAnonymousNicknames}
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                {t("Insert 6 Anonymous Nicknames", "填入 6 个匿名昵称")}
              </button>
            </div>
            <textarea
              rows={5}
              value={rosterDraft}
              onChange={(e) => setRosterDraft(e.target.value)}
              placeholder={"Alex M.\nMaya R.\nBlue Panda"}
              className="mt-2 w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500"
            />
            {piiViolations.length > 0 ? (
              <div role="alert" className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-bold">
                    <ShieldAlert className="h-4 w-4 text-rose-600" />
                    {t("Save blocked to protect student privacy", "为保护学生隐私，已拦截保存")}
                  </p>
                  <button
                    type="button"
                    onClick={handleAutoAnonymizeDraft}
                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
                  >
                    {t("Auto-Convert to Initials (Alex M.)", "一键脱敏为首字母缩写")}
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
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddStudentsOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t("Cancel", "取消")}
              </button>
              <button
                type="button"
                onClick={handleSaveNewStudents}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                {t("Add to Classroom", "加入教室")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* New Period Modal */}
      {addClassOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateClass}
            className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {t("New Class / Period", "新建班级 / 走班时段")}
              </h2>
              <button
                type="button"
                onClick={() => setAddClassOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label htmlFor="new-period-name" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                {t("Class Name", "班级名称")}
              </label>
              <input
                id="new-period-name"
                type="text"
                required
                maxLength={40}
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder={t("e.g., Period 3 – ELA", "例如：第三节 – 语文")}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-period-rows" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  {t("Rows (1–6)", "排数（1–6）")}
                </label>
                <input
                  id="new-period-rows"
                  type="number"
                  min={1}
                  max={6}
                  value={newClassRows}
                  onChange={(e) => setNewClassRows(Math.min(6, Math.max(1, Number(e.target.value) || 4)))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="new-period-cols" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  {t("Columns (2–8)", "列数（2–8）")}
                </label>
                <input
                  id="new-period-cols"
                  type="number"
                  min={2}
                  max={8}
                  value={newClassCols}
                  onChange={(e) => setNewClassCols(Math.min(8, Math.max(2, Number(e.target.value) || 6)))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAddClassOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {t("Cancel", "取消")}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
              >
                {t("Create Class", "创建班级")}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Multilingual Praise Card Modal */}
      <PraiseCardModal
        isOpen={praiseStudent !== null}
        student={praiseStudent}
        allStudents={activeClass.students}
        classNameLabel={activeClass.name}
        starsByStudent={activeClass.stars}
        onSelectStudent={(id) => setPraiseStudentId(id)}
        onClose={() => setPraiseStudentId(null)}
      />
    </div>
  );
}
