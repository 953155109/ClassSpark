import {
  Bell,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Flame,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import {
  applyRoomMessage,
  createRoomTransport,
  type RoomRealtimeTransport,
} from "../utils/realtimeRoomTransport";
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
  const [linkCopied, setLinkCopied] = useState(false);
  const [transportMode, setTransportMode] = useState<"websocket" | "broadcast_channel">(
    "broadcast_channel",
  );
  const onDestroyRef = useRef(onDestroyRoom);
  const onUpdateRef = useRef(onUpdateRoom);
  const roomRef = useRef(room);
  const transportRef = useRef<RoomRealtimeTransport | null>(null);
  const soundMutedRef = useRef(soundMuted);
  const langRef = useRef(t);

  onDestroyRef.current = onDestroyRoom;
  onUpdateRef.current = onUpdateRoom;
  roomRef.current = room;
  soundMutedRef.current = soundMuted;
  langRef.current = t;

  const activeRoomCode = room?.roomCode ?? null;

  useEffect(() => {
    if (activeRoomCode === null) {
      return;
    }
    const transport = createRoomTransport(activeRoomCode);
    transportRef.current = transport;
    setTransportMode(transport.mode);

    const unsubscribe = transport.onMessage((msg) => {
      const current = roomRef.current;
      if (current === null) {
        return;
      }
      if (msg.type === "request_sync") {
        transport.send({
          type: "state_sync",
          roomCode: current.roomCode,
          room: current,
          sentAt: new Date().toISOString(),
        });
        return;
      }
      if (msg.type === "join" || msg.type === "buzz") {
        const next = applyRoomMessage(current, msg);
        if (next !== null && next !== current) {
          roomRef.current = next;
          onUpdateRef.current(next);
          playCorrect(soundMutedRef.current);
          transport.send({
            type: "state_sync",
            roomCode: next.roomCode,
            room: next,
            sentAt: new Date().toISOString(),
          });
        }
      }
    });

    return () => {
      unsubscribe();
      transport.close();
      transportRef.current = null;
    };
  }, [activeRoomCode]);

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
        const expiring = roomRef.current;
        if (expiring !== null) {
          transportRef.current?.send({
            type: "room_destroyed",
            roomCode: expiring.roomCode,
            sentAt: new Date().toISOString(),
          });
        }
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
    const nextRoom: EphemeralRoom = {
      ...room,
      participants: [...room.participants, nextParticipant],
    };
    roomRef.current = nextRoom;
    onUpdateRoom(nextRoom);
    transportRef.current?.send({
      type: "state_sync",
      roomCode: nextRoom.roomCode,
      room: nextRoom,
      sentAt: new Date().toISOString(),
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
    const nextRoom: EphemeralRoom = {
      ...room,
      participants: room.participants.map((p) =>
        p.id === participantId ? { ...p, buzzedAt: stamp } : p,
      ),
    };
    roomRef.current = nextRoom;
    onUpdateRoom(nextRoom);
    transportRef.current?.send({
      type: "state_sync",
      roomCode: nextRoom.roomCode,
      room: nextRoom,
      sentAt: stamp,
    });
  };

  const handleClearBuzzers = () => {
    if (room === null) {
      return;
    }
    playClick(soundMuted);
    const nextRoom: EphemeralRoom = {
      ...room,
      participants: room.participants.map((p) => ({ ...p, buzzedAt: null })),
    };
    onUpdateRoom(nextRoom);
    transportRef.current?.send({
      type: "clear_buzzers",
      roomCode: room.roomCode,
      sentAt: new Date().toISOString(),
    });
    transportRef.current?.send({
      type: "state_sync",
      roomCode: room.roomCode,
      room: nextRoom,
      sentAt: new Date().toISOString(),
    });
  };

  const handleDestroyNow = () => {
    playClick(soundMuted);
    if (room !== null) {
      transportRef.current?.send({
        type: "room_destroyed",
        roomCode: room.roomCode,
        sentAt: new Date().toISOString(),
      });
    }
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

  const joinUrl =
    room !== null && typeof window !== "undefined"
      ? `${window.location.origin}/join/${room.roomCode}`
      : "";

  const handleCopyJoinLink = async () => {
    if (!joinUrl) {
      return;
    }
    playClick(soundMuted);
    try {
      await navigator.clipboard.writeText(joinUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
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
              <Radio className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="ephemeral-room-title"
                className="text-lg font-extrabold tracking-tight text-white"
              >
                {t(
                  "Live Buzz-In Simulator (Interactive Preview)",
                  "实时抢答模拟器（交互预览）",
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
              <Radio className="h-12 w-12 text-emerald-400" />
              <h3 className="mt-4 text-xl font-extrabold text-white">
                {t(
                  "Start the Live Buzz-In Simulator",
                  "启动实时抢答模拟器",
                )}
              </h3>
              <p className="mt-2 max-w-lg text-sm text-slate-400">
                {t(
                  "Full multi-device QR join is coming in v1.1 — start a 2-hour local session to preview anonymous nicknames, the Zero-PII guard, and the ordered buzz-in queue right here.",
                  "完整的多设备扫码加入将在 v1.1 上线——现在即可开启 2 小时本地会话，预览随机匿名昵称、零隐私拦截与实时抢答队列。",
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
                {t("Open Buzz-In Simulator (2h TTL)", "开启抢答模拟器（2 小时过期）")}
              </button>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left: Honest Interactive Preview Card (No Fake QR) */}
              <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-800 bg-slate-950/80 p-5 text-center lg:col-span-5">
                <div className="flex flex-col items-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-lg">
                    <Radio className="h-8 w-8" />
                  </span>
                  <span
                    className={`mt-3 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ring-1 ${
                      transportMode === "websocket"
                        ? "bg-emerald-500/20 text-emerald-300 ring-emerald-400/40"
                        : "bg-indigo-500/20 text-indigo-200 ring-indigo-400/40"
                    }`}
                  >
                    {transportMode === "websocket"
                      ? t("Live WebSocket Sync", "实时 WebSocket 同步")
                      : t("Cross-Tab Live Sync (BroadcastChannel)", "跨标签实时同步（BroadcastChannel）")}
                  </span>
                  <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">
                    {t("Session Room Code", "会话房间代码")}
                  </p>
                  <p className="mt-1 font-mono text-3xl font-black tracking-wider text-amber-300">
                    {room.roomCode}
                  </p>
                  <div className="mt-4 flex w-full flex-col gap-2">
                    <a
                      href={`/join/${room.roomCode}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t("Open Student Join Tab", "打开学生加入页")}
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyJoinLink()}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
                    >
                      {linkCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          {t("Join Link Copied!", "已复制加入链接")}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          {t("Copy Join Link", "复制加入链接")}
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 text-left text-xs leading-relaxed text-slate-300">
                    <p className="font-bold text-white">
                      {transportMode === "websocket"
                        ? t(
                            "Cross-device WebSocket relay is live — students can buzz in on any device.",
                            "跨设备 WebSocket 同步已启用，学生可在任意设备抢答。",
                          )
                        : t(
                            "Open the Student Join Tab to test live multi-window buzz-ins with zero setup (set VITE_REALTIME_WS_URL for cross-device sync).",
                            "点击上方打开学生加入页，即可体验实时跨窗口抢答（配置 VITE_REALTIME_WS_URL 即可跨设备）。",
                          )}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {t(
                        "Local sessionStorage only with a 2-hour auto-destroy timer. Zero student accounts or server logs.",
                        "仅存于本地 sessionStorage 并带 2 小时自动销毁计时器，零学生账号与服务器日志。",
                      )}
                    </p>
                  </div>
                </div>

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
