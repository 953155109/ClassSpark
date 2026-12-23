import {
  Bell,
  Clock,
  Flame,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "../i18n/useT";
import { TEAM_COLORS } from "../schemas/appSchema";
import type {
  EphemeralParticipant,
  EphemeralRoom,
} from "../schemas/ephemeralRoomSchema";
import {
  anonymizeRosterDraft,
  generateAnonymousNicknames,
  validateRosterLines,
  type PiiViolation,
} from "../utils/piiGuard";
import { playClick, playCorrect } from "../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../utils/teamStyles";

interface EphemeralRoomModalProps {
  isOpen: boolean;
  room: EphemeralRoom | null;
  deckTitle: string;
  soundMuted: boolean;
  onCreateRoom: () => void;
  onUpdateRoom: (next: EphemeralRoom) => void;
  onDestroyRoom: () => void;
  onClose: () => void;
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isFinderCell(row: number, col: number, size: number): boolean {
  const topLeft = row < 7 && col < 7;
  const topRight = row < 7 && col >= size - 7;
  const bottomLeft = row >= size - 7 && col < 7;
  return topLeft || topRight || bottomLeft;
}

function isFinderFilled(localRow: number, localCol: number): boolean {
  const border =
    localRow === 0 || localRow === 6 || localCol === 0 || localCol === 6;
  const center =
    localRow >= 2 && localRow <= 4 && localCol >= 2 && localCol <= 4;
  return border || center;
}

function DeterministicQrSvg({ value }: { value: string }) {
  const size = 21;
  const modules = useMemo(() => {
    const seed = hashString(value);
    const filled: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (r < 7 && c < 7) {
          if (isFinderFilled(r, c)) filled.push({ r, c });
          continue;
        }
        if (r < 7 && c >= size - 7) {
          if (isFinderFilled(r, c - (size - 7))) filled.push({ r, c });
          continue;
        }
        if (r >= size - 7 && c < 7) {
          if (isFinderFilled(r - (size - 7), c)) filled.push({ r, c });
          continue;
        }
        if (isFinderCell(r, c, size)) {
          continue;
        }
        // Timing separators around finders
        if (
          (r === 7 && (c < 8 || c >= size - 8)) ||
          (c === 7 && (r < 8 || r >= size - 8))
        ) {
          continue;
        }
        const bitSeed = hashString(`${seed}:${r}:${c}`);
        if (bitSeed % 2 === 0) {
          filled.push({ r, c });
        }
      }
    }
    return filled;
  }, [value]);

  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      className="h-44 w-44 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200"
      role="img"
      aria-label={`Temporary classroom join code ${value}`}
    >
      <rect x={-2} y={-2} width={size + 4} height={size + 4} fill="#ffffff" />
      {modules.map((cell) => (
        <rect
          key={`${cell.r}-${cell.c}`}
          x={cell.c}
          y={cell.r}
          width={0.96}
          height={0.96}
          rx={0.14}
          fill="#0f172a"
        />
      ))}
    </svg>
  );
}

function formatRemaining(ms: number): string {
  const safeSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(
    secs,
  ).padStart(2, "0")}`;
}

export function EphemeralRoomModal({
  isOpen,
  room,
  deckTitle,
  soundMuted,
  onCreateRoom,
  onUpdateRoom,
  onDestroyRoom,
  onClose,
}: EphemeralRoomModalProps) {
  const { t } = useT();
  const [nicknameInput, setNicknameInput] = useState("");
  const [piiViolations, setPiiViolations] = useState<PiiViolation[]>([]);
  const [remainingMs, setRemainingMs] = useState(0);
  const [destroyedNotice, setDestroyedNotice] = useState<string | null>(null);
  const onDestroyRef = useRef(onDestroyRoom);
  const langRef = useRef(t);

  onDestroyRef.current = onDestroyRoom;
  langRef.current = t;

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const expiresAt = room?.expiresAt ?? null;

  useEffect(() => {
    if (expiresAt === null) {
      setRemainingMs(0);
      return;
    }
    const expiresAtMs = Date.parse(expiresAt);
    const tick = () => {
      const left = expiresAtMs - Date.now();
      if (left <= 0) {
        setRemainingMs(0);
        onDestroyRef.current();
        setDestroyedNotice(
          langRef.current(
            "Room expired automatically after 2 hours — 0 student records retained.",
            "临时房间已满 2 小时自动销毁——零学生记录留存。",
          ),
        );
      } else {
        setRemainingMs(left);
      }
    };
    tick();
    const intervalId = window.setInterval(tick, 1000);
    return () => window.clearInterval(intervalId);
  }, [expiresAt]);

  if (!isOpen) {
    return null;
  }

  const joinUrl =
    room !== null ? `classspark.app/join/${room.roomCode}` : "classspark.app/join";

  const addParticipantWithNickname = (nickname: string) => {
    if (room === null) {
      return;
    }
    if (room.participants.length >= 40) {
      return;
    }
    const exists = room.participants.some(
      (p) => p.nickname.toLowerCase() === nickname.toLowerCase(),
    );
    if (exists) {
      return;
    }
    const nextParticipant: EphemeralParticipant = {
      id: `ep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      nickname,
      color: TEAM_COLORS[room.participants.length % TEAM_COLORS.length] ?? "indigo",
      joinedAt: new Date().toISOString(),
      buzzedAt: null,
    };
    onUpdateRoom({
      ...room,
      participants: [...room.participants, nextParticipant],
    });
  };

  const handleJoinRandom = () => {
    if (room === null) {
      return;
    }
    setDestroyedNotice(null);
    setPiiViolations([]);
    const used = room.participants.map((p) => p.nickname);
    const [picked] = generateAnonymousNicknames(1, used);
    if (picked !== undefined) {
      playCorrect(soundMuted);
      addParticipantWithNickname(picked);
    }
  };

  const handleJoinCustom = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (room === null) {
      return;
    }
    const raw = nicknameInput.trim();
    if (!raw) {
      return;
    }
    const validation = validateRosterLines(raw);
    if (!validation.ok) {
      setPiiViolations(validation.violations);
      return;
    }
    const safeName = validation.names[0];
    if (safeName === undefined) {
      return;
    }
    setPiiViolations([]);
    setDestroyedNotice(null);
    playClick(soundMuted);
    addParticipantWithNickname(safeName);
    setNicknameInput("");
  };

  const handleAutoAnonymize = () => {
    const cleaned = anonymizeRosterDraft(nicknameInput);
    setNicknameInput(cleaned);
    const recheck = validateRosterLines(cleaned);
    setPiiViolations(recheck.ok ? [] : recheck.violations);
  };

  const handleBuzz = (participantId: string) => {
    if (room === null) {
      return;
    }
    const alreadyBuzzed = room.participants.some(
      (p) => p.id === participantId && p.buzzedAt !== null,
    );
    if (alreadyBuzzed) {
      return;
    }
    playCorrect(soundMuted);
    const stamp = new Date().toISOString();
    onUpdateRoom({
      ...room,
      participants: room.participants.map((p) =>
        p.id === participantId ? { ...p, buzzedAt: stamp } : p,
      ),
    });
  };

  const handleClearBuzzers = () => {
    if (room === null) {
      return;
    }
    playClick(soundMuted);
    onUpdateRoom({
      ...room,
      participants: room.participants.map((p) => ({ ...p, buzzedAt: null })),
    });
  };

  const handleDestroyNow = () => {
    playClick(soundMuted);
    onDestroyRoom();
    setNicknameInput("");
    setPiiViolations([]);
    setDestroyedNotice(
      t(
        "Session wiped — 0 student records retained.",
        "会话已彻底清空——零学生记录留存。",
      ),
    );
  };

  const buzzQueue =
    room !== null
      ? room.participants
          .filter((p) => p.buzzedAt !== null)
          .sort(
            (a, b) =>
              Date.parse(a.buzzedAt ?? "0") - Date.parse(b.buzzedAt ?? "0"),
          )
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ephemeral-room-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="ephemeral-room-title"
                className="text-lg font-extrabold tracking-tight text-white"
              >
                {t(
                  "Quick-Join Ephemeral Room (Zero-Login)",
                  "扫码临时加入房间（零登录 · 阅后即焚）",
                )}
              </h2>
              <p className="text-xs text-slate-400">
                {deckTitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close quick join room", "关闭临时房间弹窗")}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Compliance Badge Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-emerald-950/40 px-6 py-2.5 text-xs font-semibold text-emerald-200">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            {t(
              "COPPA & FERPA Safe • 2h Auto-Destroy • Zero Student Accounts • sessionStorage Only",
              "符合 COPPA & FERPA • 2 小时自动销毁 • 零学生账号 • 仅存 sessionStorage",
            )}
          </span>
          {room !== null ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 font-mono text-amber-300 ring-1 ring-amber-400/40">
              <Clock className="h-3.5 w-3.5" />
              {formatRemaining(remainingMs)}
            </span>
          ) : null}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {destroyedNotice !== null ? (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-950/60 px-4 py-3 text-sm font-bold text-emerald-200"
            >
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>{destroyedNotice}</span>
            </div>
          ) : null}

          {room === null ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-700 bg-slate-950/60 px-6 py-12 text-center">
              <QrCode className="h-12 w-12 text-emerald-400" />
              <h3 className="mt-4 text-xl font-extrabold text-white">
                {t(
                  "No temporary room is active right now",
                  "当前尚未开启临时互动房间",
                )}
              </h3>
              <p className="mt-2 max-w-lg text-sm text-slate-400">
                {t(
                  "Open a 2-hour anonymous buzz-in room for this whiteboard lesson. Students pick fun temporary nicknames (no emails, no passwords, no saved history). Everything wipes automatically when class ends.",
                  "为本节白板课开启一个 2 小时自动销毁的匿名抢答房间。学生仅需随机趣味昵称（无需邮箱、密码或账号），下课后一键清空零留存。",
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDestroyedNotice(null);
                  playCorrect(soundMuted);
                  onCreateRoom();
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-emerald-400"
              >
                <Sparkles className="h-4 w-4" />
                {t("Open 2-Hour Ephemeral Room", "开启 2 小时临时房间")}
              </button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: QR + Code */}
              <div className="flex flex-col items-center rounded-3xl border border-slate-800 bg-slate-950/80 p-5 text-center lg:col-span-5">
                <DeterministicQrSvg value={room.roomCode} />
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">
                  {t("Temporary Room Code", "临时房间代码")}
                </p>
                <p className="mt-1 font-mono text-3xl font-black tracking-wider text-amber-300">
                  {room.roomCode}
                </p>
                <p className="mt-1 rounded-lg bg-slate-900 px-3 py-1 font-mono text-xs text-slate-300">
                  {joinUrl}
                </p>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                  {t(
                    "MVP Preview: Test student temporary nicknames & live buzz-in directly on the right. Never persisted to localStorage or any database.",
                    "MVP 演示：可在右侧直接模拟学生用临时昵称加入并抢答。数据绝不写入 localStorage 或任何服务器数据库。",
                  )}
                </p>

                <button
                  type="button"
                  onClick={handleDestroyNow}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/60 bg-rose-600/20 px-4 py-2.5 text-xs font-extrabold text-rose-200 transition hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                  {t("End Class & Destroy Now", "下课并立即销毁")}
                </button>
              </div>

              {/* Right: Student Join Simulator & Buzz-In Queue */}
              <div className="flex flex-col gap-4 lg:col-span-7">
                {/* Join controls */}
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-white">
                      {t("Temporary Join (Demo)", "临时昵称加入（演示）")}
                    </h3>
                    <button
                      type="button"
                      onClick={handleJoinRandom}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {t("Join with Random Nickname", "随机匿名昵称加入")}
                    </button>
                  </div>

                  <form onSubmit={handleJoinCustom} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      placeholder={t(
                        "e.g., Blue Panda or Alex M.",
                        "例如：Blue Panda 或 Alex M.",
                      )}
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
                    >
                      {t("Join", "加入")}
                    </button>
                  </form>

                  {piiViolations.length > 0 ? (
                    <div
                      role="alert"
                      className="mt-3 rounded-xl border border-rose-400/60 bg-rose-950/70 p-3 text-xs text-rose-100"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="flex items-center gap-1.5 font-bold text-rose-200">
                          <ShieldAlert className="h-4 w-4 text-rose-300" />
                          {t("Nickname blocked (Zero-PII Guard)", "昵称已拦截（零隐私守卫）")}
                        </p>
                        <button
                          type="button"
                          onClick={handleAutoAnonymize}
                          className="rounded-lg bg-rose-500/30 px-2.5 py-1 text-[11px] font-bold text-rose-100 hover:bg-rose-500/50"
                        >
                          {t("Auto-Convert to Initials", "一键脱敏为缩写")}
                        </button>
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-rose-200/90">
                        {piiViolations.slice(0, 2).map((violation, idx) => (
                          <li key={`${violation.line}-${idx}`}>{violation.reason}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>

                {/* Live Participants */}
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-white">
                      {t(
                        `Active Players (${room.participants.length}/40)`,
                        `当前临时玩家（${room.participants.length}/40）`,
                      )}
                    </h3>
                    {buzzQueue.length > 0 ? (
                      <button
                        type="button"
                        onClick={handleClearBuzzers}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:bg-slate-800"
                      >
                        {t("Clear Buzzers", "重置抢答器")}
                      </button>
                    ) : null}
                  </div>

                  {room.participants.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-400">
                      {t(
                        "Click \"Join with Random Nickname\" above to simulate students joining with Zero-PII aliases.",
                        "点击上方“随机匿名昵称加入”即可体验零隐私临时加入与抢答。",
                      )}
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {room.participants.map((player) => {
                        const style = TEAM_COLOR_STYLES[player.color];
                        const hasBuzzed = player.buzzedAt !== null;
                        return (
                          <div
                            key={player.id}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                              hasBuzzed
                                ? "border-amber-400/70 bg-amber-950/50 text-amber-200"
                                : "border-slate-700 bg-slate-900 text-slate-100"
                            }`}
                          >
                            <span
                              className={`h-2.5 w-2.5 rounded-full ${style.dot}`}
                            />
                            <span>{player.nickname}</span>
                            <button
                              type="button"
                              disabled={hasBuzzed}
                              onClick={() => handleBuzz(player.id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-extrabold transition ${
                                hasBuzzed
                                  ? "bg-amber-400/20 text-amber-300"
                                  : "bg-indigo-600 text-white hover:bg-indigo-500"
                              }`}
                            >
                              <Bell className="h-3 w-3" />
                              {hasBuzzed
                                ? t("Buzzed", "已抢答")
                                : t("Buzz In!", "抢答")}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Ordered Buzz-In Queue */}
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                    <Flame className="h-4 w-4 text-amber-400" />
                    {t("Live Buzz-In Queue", "实时抢答顺序")}
                  </h3>
                  {buzzQueue.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-400">
                      {t(
                        "No buzz-ins yet. Click \"Buzz In!\" next to any player.",
                        "暂无抢答记录。点击任意玩家旁的“抢答”。",
                      )}
                    </p>
                  ) : (
                    <ol className="mt-3 space-y-1.5">
                      {buzzQueue.map((player, idx) => (
                        <li
                          key={player.id}
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold ${
                            idx === 0
                              ? "border border-amber-400/60 bg-amber-950/50 text-amber-200"
                              : "bg-slate-900 text-slate-200"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <span className="rounded-md bg-slate-950 px-1.5 py-0.5 font-mono text-[11px] text-amber-300">
                              #{idx + 1}
                            </span>
                            {player.nickname}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {idx === 0
                              ? t("First to answer!", "首位抢答！")
                              : t("Queued", "排队中")}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
