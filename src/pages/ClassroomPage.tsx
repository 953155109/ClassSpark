import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import {
  ClassroomBottomDock,
  type ClassroomDockMode,
} from "../components/classroom/ClassroomBottomDock";
import {
  AddStudentsModal,
  NewPeriodModal,
} from "../components/classroom/ClassroomModals";
import { ClassroomTopBar } from "../components/classroom/ClassroomTopBar";
import { StudentDeskPopover } from "../components/classroom/StudentDeskPopover";
import {
  ClassroomSceneSvg,
  type FloatingSceneBurst,
} from "../components/ClassroomSceneSvg";
import { PraiseCardModal } from "../components/PraiseCardModal";
import { formatClock, useClassroomTimer } from "../hooks/useClassroomTimer";
import { useT } from "../i18n/useT";
import type { Student } from "../schemas/classroomSchema";
import { useClassroomStore } from "../store/useClassroomStore";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { playClick, playCorrect, playSpinTick, playWinner } from "../utils/soundEngine";

const DockModeSchema = z.enum(["class", "stars", "arrange"]);

interface DeskPopoverState {
  studentId: string;
  x: number;
  y: number;
}

export function ClassroomPage() {
  const { t } = useT();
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

  const [mode, setMode] = useState<ClassroomDockMode>("class");
  const [teacherView, setTeacherView] = useState(false);
  const [zoomScale, setZoomScale] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [popover, setPopover] = useState<DeskPopoverState | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);

  const [swapFromKey, setSwapFromKey] = useState<string | null>(null);
  const [placingUnseatedId, setPlacingUnseatedId] = useState<string | null>(null);

  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [isSpotlighting, setIsSpotlighting] = useState(false);
  const spotlightTimerRef = useRef<number | null>(null);

  const [handRaisedIds, setHandRaisedIds] = useState<string[]>([]);
  const [floatingBursts, setFloatingBursts] = useState<FloatingSceneBurst[]>([]);

  const timer = useClassroomTimer(soundMuted, 60);

  const [praiseStudentId, setPraiseStudentId] = useState<string | null>(null);
  const [addStudentsOpen, setAddStudentsOpen] = useState(false);
  const [addClassOpen, setAddClassOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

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

  const selectMode = (next: ClassroomDockMode) => {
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

  const timerDisplay =
    timer.timerRunning || timer.timerFinished ? formatClock(timer.secondsLeft) : null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f4f4f2] text-slate-900">
      <ClassroomTopBar
        classes={classes}
        activeClass={activeClass}
        soundMuted={soundMuted}
        isSpotlighting={isSpotlighting}
        occupiedCount={occupiedIds.length}
        settingsOpen={settingsOpen}
        timerOpen={timerOpen}
        teacherView={teacherView}
        zoomScale={zoomScale}
        isFullscreen={isFullscreen}
        timerPreset={timer.timerPreset}
        secondsLeft={timer.secondsLeft}
        timerRunning={timer.timerRunning}
        timerFinished={timer.timerFinished}
        timerDisplay={timerDisplay}
        onSelectClass={setActiveClass}
        onOpenNewClass={() => setAddClassOpen(true)}
        onToggleSettings={() => {
          playClick(soundMuted);
          setTimerOpen(false);
          setSettingsOpen((prev) => !prev);
        }}
        onCloseSettings={() => setSettingsOpen(false)}
        onUpdateLayout={updateLayout}
        onOpenAddStudents={() => {
          setSettingsOpen(false);
          setAddStudentsOpen(true);
        }}
        onSyncRoster={handleSyncRoster}
        onDeleteClass={deleteClass}
        onSpotlight={handleSpotlight}
        onToggleTimer={() => {
          playClick(soundMuted);
          setSettingsOpen(false);
          setTimerOpen((prev) => !prev);
        }}
        onSelectTimerPreset={timer.selectPreset}
        onToggleTimerRunning={timer.toggleRunning}
        onResetTimer={timer.resetTimer}
        onToggleTeacherView={() => {
          playClick(soundMuted);
          setTeacherView((prev) => !prev);
          setPopover(null);
        }}
        onZoomOut={() => setZoomScale((prev) => Math.max(0.55, (prev ?? 0.9) - 0.12))}
        onZoomFit={() => setZoomScale(null)}
        onZoomIn={() => setZoomScale((prev) => Math.min(1.6, (prev ?? 0.9) + 0.12))}
        onToggleMute={toggleSoundMuted}
        onToggleFullscreen={() => void handleToggleFullscreen()}
      />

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

      {toast !== null ? (
        <div className="pointer-events-none fixed left-1/2 top-16 z-40 -translate-x-1/2 rounded-full bg-slate-900/95 px-4 py-2 text-xs font-bold text-white shadow-xl">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            {toast}
          </span>
        </div>
      ) : null}

      {popover !== null && popoverStudent !== null ? (
        <StudentDeskPopover
          student={popoverStudent}
          stars={activeClass.stars[popoverStudent.id] ?? 0}
          x={popover.x}
          y={popover.y}
          cheering={handRaisedIds.includes(popoverStudent.id)}
          soundMuted={soundMuted}
          onClose={() => setPopover(null)}
          onSetColor={setStudentColor}
          onAward={handleAwardSingle}
          onUndoStar={(id) => awardStar(id, -1)}
          onOpenPraiseCard={setPraiseStudentId}
          onUnseat={unseat}
          onRemove={removeStudent}
        />
      ) : null}

      <ClassroomBottomDock
        mode={mode}
        showStars={showStars}
        spotlightStudent={spotlightStudent}
        isSpotlighting={isSpotlighting}
        swapFromKey={swapFromKey}
        unseatedStudents={unseatedStudents}
        placingUnseatedId={placingUnseatedId}
        hasStudents={activeClass.students.length > 0}
        launchGameTarget={launchGameTarget}
        onSelectMode={selectMode}
        onAwardSingle={(id) => handleAwardSingle(id)}
        onOpenPraiseCard={setPraiseStudentId}
        onOpenFirstPraiseCard={() => {
          const first = activeClass.students[0];
          if (first !== undefined) {
            setPraiseStudentId(first.id);
          }
        }}
        onClearSpotlight={() => setSpotlightId(null)}
        onAwardAll={handleAwardAll}
        onToggleShowStars={toggleShowStars}
        onResetStars={() => {
          playClick(soundMuted);
          resetStars();
          showToast(t("Stars cleared for a fresh week.", "已清空鼓励星。"));
        }}
        onShuffleSeats={() => {
          playClick(soundMuted);
          shuffleSeats();
          setSwapFromKey(null);
        }}
        onTogglePlaceUnseated={(id) =>
          setPlacingUnseatedId((prev) => (prev === id ? null : id))
        }
      />

      <AddStudentsModal
        isOpen={addStudentsOpen}
        existingNames={activeClass.students.map((s) => s.name)}
        soundMuted={soundMuted}
        onAddNames={(names) => {
          addStudents(names);
          playCorrect(soundMuted);
          showToast(
            t(
              `Added ${names.length} Zero-PII ${names.length === 1 ? "student" : "students"}.`,
              `已添加 ${names.length} 名零隐私学生。`,
            ),
          );
        }}
        onClose={() => setAddStudentsOpen(false)}
      />

      <NewPeriodModal
        isOpen={addClassOpen}
        onCreate={(name, rows, cols) => {
          addClass(name, rows, cols);
          playClick(soundMuted);
        }}
        onClose={() => setAddClassOpen(false)}
      />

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
