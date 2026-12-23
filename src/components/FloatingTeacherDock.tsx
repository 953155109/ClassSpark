import {
  ChevronDown,
  Clock,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Trash2,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { TEAM_COLORS, type Team, type TeamColor } from "../schemas/appSchema";
import { useClassSparkStore } from "../store/useClassSparkStore";
import { useT } from "../i18n/useT";
import {
  anonymizeRosterDraft,
  generateAnonymousNicknames,
  validateRosterLines,
  type PiiViolation,
} from "../utils/piiGuard";
import {
  playClick,
  playSpinTick,
  playTimerDone,
  playWinner,
} from "../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../utils/teamStyles";

const DockTabSchema = z.enum(["none", "teams", "picker", "timer"]);
type DockTab = z.infer<typeof DockTabSchema>;

const TIMER_PRESETS = [
  { label: "30s", seconds: 30 },
  { label: "1m", seconds: 60 },
  { label: "3m", seconds: 180 },
  { label: "5m", seconds: 300 },
] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function FloatingTeacherDock() {
  const { t, lang } = useT();
  const teams = useClassSparkStore((state) => state.teams);
  const roster = useClassSparkStore((state) => state.roster);
  const soundMuted = useClassSparkStore((state) => state.soundMuted);

  const addTeam = useClassSparkStore((state) => state.addTeam);
  const removeTeam = useClassSparkStore((state) => state.removeTeam);
  const updateTeam = useClassSparkStore((state) => state.updateTeam);
  const adjustTeamScore = useClassSparkStore((state) => state.adjustTeamScore);
  const resetAllScores = useClassSparkStore((state) => state.resetAllScores);

  const setRosterNames = useClassSparkStore((state) => state.setRosterNames);
  const recordPickedName = useClassSparkStore((state) => state.recordPickedName);
  const resetPickedNames = useClassSparkStore((state) => state.resetPickedNames);
  const setNoRepeat = useClassSparkStore((state) => state.setNoRepeat);
  const toggleSoundMuted = useClassSparkStore((state) => state.toggleSoundMuted);

  const [activeTab, setActiveTab] = useState<DockTab>("none");

  // Random Picker state
  const [displayedName, setDisplayedName] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [rosterDraft, setRosterDraft] = useState(roster.names.join("\n"));
  const [piiViolations, setPiiViolations] = useState<PiiViolation[]>([]);
  const [rosterSavedNotice, setRosterSavedNotice] = useState<string | null>(null);
  const spinIntervalRef = useRef<number | null>(null);

  // Classroom Timer state (continues ticking even when collapsed)
  const [timerPreset, setTimerPreset] = useState(60);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  useEffect(() => {
    setRosterDraft(roster.names.join("\n"));
  }, [roster.names]);

  useEffect(() => {
    if (!timerRunning) {
      return;
    }
    const intervalId = window.setInterval(() => {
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
    return () => window.clearInterval(intervalId);
  }, [timerRunning, soundMuted]);

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current !== null) {
        window.clearInterval(spinIntervalRef.current);
      }
    };
  }, []);

  const toggleTab = (tab: Exclude<DockTab, "none">) => {
    playClick(soundMuted);
    setActiveTab((prev) => {
      const next = prev === tab ? "none" : tab;
      const parsed = DockTabSchema.safeParse(next);
      return parsed.success ? parsed.data : "none";
    });
  };

  const remainingPool = roster.noRepeat
    ? roster.names.filter((name) => !roster.pickedNames.includes(name))
    : roster.names;

  const handleSpinPicker = () => {
    if (isSpinning) {
      return;
    }
    if (roster.names.length === 0) {
      setDisplayedName(t("Add student initials in Roster!", "请先在名单中添加学生姓名缩写！"));
      setRosterOpen(true);
      return;
    }
    if (remainingPool.length === 0) {
      setDisplayedName(t("Everyone picked! Reset round to spin again.", "大家都抽过了！重置本轮后再抽。"));
      return;
    }

    setIsSpinning(true);
    let ticks = 0;
    const totalTicks = 16;

    spinIntervalRef.current = window.setInterval(() => {
      ticks += 1;
      const randomIndex = Math.floor(Math.random() * remainingPool.length);
      const previewName = remainingPool[randomIndex] ?? roster.names[0] ?? "Student";
      setDisplayedName(previewName);
      playSpinTick(soundMuted);

      if (ticks >= totalTicks) {
        if (spinIntervalRef.current !== null) {
          window.clearInterval(spinIntervalRef.current);
          spinIntervalRef.current = null;
        }
        const winnerIndex = Math.floor(Math.random() * remainingPool.length);
        const winner = remainingPool[winnerIndex] ?? previewName;
        setDisplayedName(winner);
        recordPickedName(winner);
        playWinner(soundMuted);
        setIsSpinning(false);
      }
    }, 85);
  };

  const handleSaveRoster = () => {
    setRosterSavedNotice(null);
    const result = validateRosterLines(rosterDraft);
    if (!result.ok) {
      setPiiViolations(result.violations);
      return;
    }
    setPiiViolations([]);
    setRosterNames(result.names);
    setRosterSavedNotice(
      t(`Saved ${result.names.length} Zero-PII display ${result.names.length === 1 ? "name" : "names"} locally.`, `已在本地保存 ${result.names.length} 个零隐私显示名。`),
    );
    window.setTimeout(() => setRosterSavedNotice(null), 2500);
  };

  const handleInsertAnonymousRoster = () => {
    const aliases = generateAnonymousNicknames(8);
    setRosterDraft(aliases.join("\n"));
    setPiiViolations([]);
    playClick(soundMuted);
  };

  const handleAutoAnonymizeRoster = () => {
    const cleaned = anonymizeRosterDraft(rosterDraft);
    setRosterDraft(cleaned);
    const recheck = validateRosterLines(cleaned);
    setPiiViolations(recheck.ok ? [] : recheck.violations);
    playClick(soundMuted);
  };

  const selectPreset = (seconds: number) => {
    playClick(soundMuted);
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerPreset(seconds);
    setSecondsLeft(seconds);
  };

  const progressPercent =
    timerPreset > 0 ? Math.min(100, Math.max(0, (secondsLeft / timerPreset) * 100)) : 0;

  const cycleTeamColor = (team: Team) => {
    const currentIndex = TEAM_COLORS.indexOf(team.color);
    const nextColor: TeamColor =
      TEAM_COLORS[(currentIndex + 1) % TEAM_COLORS.length] ?? "indigo";
    updateTeam(team.id, { color: nextColor });
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-3 pb-3 pointer-events-none">
      {/* Expandable Tool Drawer */}
      {activeTab !== "none" ? (
        <div className="pointer-events-auto mb-2.5 w-full max-w-5xl rounded-2xl border border-slate-700 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-slate-200">
              {activeTab === "teams" ? (
                <>
                  <Users className="h-4 w-4 text-indigo-400" />
                  {t("Team Scoreboard", "小组计分板")} ({teams.length}/6)
                </>
              ) : activeTab === "picker" ? (
                <>
                  <Shuffle className="h-4 w-4 text-amber-300" />
                  {t("Zero-PII Random Name Picker", "零隐私随机点名")}
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 text-cyan-300" />
                  {t("Classroom Timer", "课堂计时器")}
                </>
              )}
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab("none")}
              aria-label="Collapse tool drawer"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              {t("Collapse", "收起")}
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Tool 1: Team Scoreboard */}
          {activeTab === "teams" ? (
            <div className="space-y-3">
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {teams.map((team) => {
                  const style = TEAM_COLOR_STYLES[team.color];
                  return (
                    <div
                      key={team.id}
                      className={`rounded-xl border p-3 ${style.bgSoft} ${style.border}`}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => cycleTeamColor(team)}
                          title="Click to cycle team color"
                          aria-label={`Change color for ${team.name}`}
                          className={`h-4 w-4 shrink-0 rounded-full ring-2 ring-white/40 ${style.dot}`}
                        />
                        <input
                          type="text"
                          aria-label={`Team name ${team.name}`}
                          maxLength={24}
                          value={team.name}
                          onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                          className="min-w-0 flex-1 rounded-md bg-black/20 px-2 py-0.5 text-sm font-bold text-white"
                        />
                        {teams.length > 2 ? (
                          <button
                            type="button"
                            onClick={() => removeTeam(team.id)}
                            aria-label={`Remove ${team.name}`}
                            className="rounded p-1 text-slate-300 hover:bg-rose-500/30 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="text-2xl font-black tabular-nums text-white">
                          {team.score}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              playClick(soundMuted);
                              adjustTeamScore(team.id, -100);
                            }}
                            aria-label={`Subtract 100 from ${team.name}`}
                            className="inline-flex h-8 items-center gap-0.5 rounded-lg bg-black/35 px-2 text-xs font-bold text-rose-200 hover:bg-rose-600/60"
                          >
                            <Minus className="h-3 w-3" />
                            100
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playClick(soundMuted);
                              adjustTeamScore(team.id, 100);
                            }}
                            aria-label={`Add 100 to ${team.name}`}
                            className="inline-flex h-8 items-center gap-0.5 rounded-lg bg-black/35 px-2 text-xs font-bold text-emerald-200 hover:bg-emerald-600/60"
                          >
                            <Plus className="h-3 w-3" />
                            100
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={teams.length >= 6}
                  onClick={() => {
                    playClick(soundMuted);
                    addTeam();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  {t("Add Team (Max 6)", "添加小组（最多 6 个）")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick(soundMuted);
                    resetAllScores();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("Reset All Scores", "全部分数清零")}
                </button>
              </div>
            </div>
          ) : null}

          {/* Tool 2: Random Name Picker */}
          {activeTab === "picker" ? (
            <div className="space-y-3">
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/90 px-5 py-4 text-center sm:flex-row sm:justify-between sm:text-left">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                    {t("Selected Student", "被抽中的学生")}
                  </p>
                  <p
                    className={`mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl ${
                      isSpinning ? "animate-slot-bounce text-amber-300" : ""
                    }`}
                  >
                    {displayedName ?? t("Ready to spin!", "准备抽人！")}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {t(`${remainingPool.length} of ${roster.names.length} left this round`, `本轮剩余 ${remainingPool.length} / ${roster.names.length} 人`)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleSpinPicker}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300 disabled:opacity-60"
                  >
                    <Shuffle className="h-4 w-4" />
                    {isSpinning ? t("Spinning...", "抽取中...") : t("Spin Picker", "开始抽人")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick(soundMuted);
                      resetPickedNames();
                      setDisplayedName(t("Round reset!", "本轮已重置！"));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-3 text-xs font-bold text-slate-200 hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t("Reset Round", "重置本轮")}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={roster.noRepeat}
                    onChange={(e) => setNoRepeat(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-amber-400"
                  />
                  {t("No repeats this round", "本轮不重复")}
                </label>

                <button
                  type="button"
                  onClick={() => setRosterOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-semibold text-emerald-300 hover:bg-slate-700"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {rosterOpen ? t("Hide Roster", "隐藏名单") : t("Edit Local Roster (Zero-PII)", "编辑本地名单（零隐私）")}
                </button>
              </div>

              {rosterOpen ? (
                <div className="rounded-xl border border-slate-700 bg-slate-950 p-3.5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-300">
                      {lang === "zh" ? (<>只需输入<strong>名 + 姓首字母</strong>（如 <code className="rounded bg-slate-800 px-1 py-0.5 text-amber-200">Alex M.</code>）或匿名昵称（如 <code className="rounded bg-slate-800 px-1 py-0.5 text-emerald-200">Blue Panda</code>）。仅保存在本地。</>) : (<>Enter <strong>First Name + Last Initial</strong> (e.g., <code className="rounded bg-slate-800 px-1 py-0.5 text-amber-200">Alex M.</code>) or anonymous nicknames (e.g., <code className="rounded bg-slate-800 px-1 py-0.5 text-emerald-200">Blue Panda</code>). Stored locally only.</>)}
                    </p>
                    <button
                      type="button"
                      onClick={handleInsertAnonymousRoster}
                      className="rounded-lg border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/70"
                    >
                      {t("Insert Anonymous Nicknames", "填入匿名昵称")}
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    aria-label="Local Zero-PII classroom roster"
                    value={rosterDraft}
                    onChange={(e) => setRosterDraft(e.target.value)}
                    placeholder={t("First Name + Last Initial (e.g., Alex M.) or Blue Panda", "名 + 姓首字母（如 Alex M.）或 Blue Panda")}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-amber-400"
                  />

                  {piiViolations.length > 0 ? (
                    <div
                      className="mt-2.5 rounded-xl border border-rose-400/60 bg-rose-950/70 p-3 text-xs text-rose-100"
                      role="alert"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-bold text-rose-200">
                          <ShieldAlert className="h-4 w-4 text-rose-300" />
                          {t("Save blocked to protect student privacy (Zero-PII Guard)", "为保护学生隐私，已拦截保存（零隐私守卫）")}
                        </p>
                        <button
                          type="button"
                          onClick={handleAutoAnonymizeRoster}
                          className="rounded-lg bg-rose-500/40 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500/60"
                        >
                          {t("Auto-Convert to Initials", "一键脱敏为首字母缩写")}
                        </button>
                      </div>
                      <p className="mt-1 text-rose-200/90">
                        {lang === "zh" ? (<>请只使用“名 + 姓首字母”（如 <strong>Alex M.</strong>）或匿名昵称，并删除全名、邮箱、电话或 6 位以上数字编号：</>) : (<>Please use First Name + Last Initial (like <strong>Alex M.</strong>) or anonymous nicknames. Remove full names, emails, phone numbers, DOBs, or 6+ digit IDs:</>)}
                      </p>
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                        {piiViolations.slice(0, 4).map((violation, idx) => (
                          <li key={`${violation.line}-${idx}`}>
                            <strong>&ldquo;{violation.line}&rdquo;</strong> — {violation.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {rosterSavedNotice !== null ? (
                    <p className="mt-2 text-xs font-semibold text-emerald-300">
                      ✓ {rosterSavedNotice}
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveRoster}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      {t("Save Safe Roster", "保存安全名单")}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Tool 3: Classroom Timer */}
          {activeTab === "timer" ? (
            <div className="space-y-3">
              <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-slate-950/90 px-6 py-4 sm:flex-row">
                <div className="text-center sm:text-left">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                    {timerFinished
                      ? t("Time's Up!", "时间到！")
                      : timerRunning
                        ? t("Countdown Running", "倒计时进行中")
                        : t("Ready", "准备就绪")}
                  </p>
                  <p
                    className={`mt-0.5 font-mono text-5xl font-black tabular-nums ${
                      timerFinished || (timerRunning && secondsLeft <= 10)
                        ? "animate-pulse text-rose-400"
                        : "text-white"
                    }`}
                  >
                    {formatClock(secondsLeft)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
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
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-black text-white transition ${
                      timerRunning
                        ? "bg-amber-600 hover:bg-amber-500"
                        : "bg-cyan-600 hover:bg-cyan-500"
                    }`}
                  >
                    {timerRunning ? (
                      <>
                        <Pause className="h-4 w-4" />
                        {t("Pause", "暂停")}
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-white" />
                        {t("Start", "开始")}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPreset(timerPreset)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-xs font-bold text-slate-200 hover:bg-slate-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t("Reset", "重置")}
                  </button>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    secondsLeft <= 10 ? "bg-rose-500" : "bg-cyan-400"
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-400">{t("Presets:", "预设：")}</span>
                {TIMER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => selectPreset(preset.seconds)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      timerPreset === preset.seconds
                        ? "bg-cyan-600 text-white"
                        : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Persistent Compact Dock Bar */}
      <div className="pointer-events-auto flex w-full max-w-5xl items-center justify-between gap-2 rounded-2xl border border-slate-700/90 bg-slate-900/95 px-3 py-2 text-white shadow-2xl backdrop-blur-xl sm:px-4">
        {/* Live Team Score Pills */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
          {teams.map((team) => {
            const style = TEAM_COLOR_STYLES[team.color];
            return (
              <button
                key={team.id}
                type="button"
                onClick={() => toggleTab("teams")}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition hover:brightness-110 ${style.bgSoft} ${style.border}`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                <span className="hidden max-w-[90px] truncate text-slate-100 md:inline">
                  {team.name}
                </span>
                <span className="font-mono text-sm font-black tabular-nums text-white">
                  {team.score}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tool Buttons */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleTab("teams")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              activeTab === "teams"
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">{t("Teams", "小组")}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleTab("picker")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              activeTab === "picker"
                ? "bg-amber-400 text-slate-950"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            <Shuffle className="h-4 w-4" />
            <span className="hidden sm:inline">{t("Picker", "抽人")}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleTab("timer")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
              activeTab === "timer" || timerRunning
                ? timerFinished || (timerRunning && secondsLeft <= 10)
                  ? "animate-pulse bg-rose-600 text-white"
                  : "bg-cyan-600 text-white"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="font-mono tabular-nums">
              {timerRunning || timerFinished ? formatClock(secondsLeft) : t("Timer", "计时")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleSoundMuted()}
            aria-label={soundMuted ? t("Unmute sound effects", "取消静音") : t("Mute sound effects", "静音")}
            title={soundMuted ? t("Unmute sound effects", "取消静音") : t("Mute sound effects", "静音")}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition ${
              soundMuted
                ? "bg-rose-600/80 text-white hover:bg-rose-500"
                : "bg-slate-800 text-emerald-300 hover:bg-slate-700"
            }`}
          >
            {soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
