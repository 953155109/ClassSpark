import {
  Bell,
  CheckCircle2,
  Flame,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useT } from "../i18n/useT";
import type { EphemeralRoom } from "../schemas/ephemeralRoomSchema";
import {
  anonymizeRosterDraft,
  generateAnonymousNicknames,
  validateRosterLines,
  type PiiViolation,
} from "../utils/piiGuard";
import {
  createRoomTransport,
  type RoomRealtimeTransport,
} from "../utils/realtimeRoomTransport";
import { playClick, playCorrect } from "../utils/soundEngine";

export function JoinRoomPage() {
  const { roomCode = "" } = useParams<{ roomCode: string }>();
  const normalizedCode = roomCode.trim().toUpperCase();
  const { t } = useT();

  const [participantId] = useState(
    () => `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
  );
  const [nicknameInput, setNicknameInput] = useState("");
  const [joinedNickname, setJoinedNickname] = useState<string | null>(null);
  const [violations, setViolations] = useState<PiiViolation[]>([]);
  const [hostRoom, setHostRoom] = useState<EphemeralRoom | null>(null);
  const [roomEnded, setRoomEnded] = useState(false);
  const [transportMode, setTransportMode] = useState<"websocket" | "broadcast_channel">(
    "broadcast_channel",
  );
  const [localBuzzed, setLocalBuzzed] = useState(false);
  const transportRef = useRef<RoomRealtimeTransport | null>(null);

  useEffect(() => {
    if (!normalizedCode) {
      return;
    }
    const transport = createRoomTransport(normalizedCode);
    transportRef.current = transport;
    setTransportMode(transport.mode);

    const unsubscribe = transport.onMessage((msg) => {
      if (msg.type === "state_sync") {
        setHostRoom(msg.room);
        const me = msg.room.participants.find((p) => p.id === participantId);
        if (me !== undefined) {
          setLocalBuzzed(me.buzzedAt !== null);
        }
      } else if (msg.type === "clear_buzzers") {
        setLocalBuzzed(false);
      } else if (msg.type === "room_destroyed") {
        setRoomEnded(true);
        setJoinedNickname(null);
        setHostRoom(null);
        setLocalBuzzed(false);
      }
    });

    transport.send({
      type: "request_sync",
      roomCode: normalizedCode,
      sentAt: new Date().toISOString(),
    });

    return () => {
      unsubscribe();
      transport.close();
      transportRef.current = null;
    };
  }, [normalizedCode, participantId]);

  const sendJoin = (safeNickname: string) => {
    const transport = transportRef.current;
    if (transport === null) {
      return;
    }
    setJoinedNickname(safeNickname);
    setRoomEnded(false);
    setLocalBuzzed(false);
    setViolations([]);
    playCorrect(false);
    transport.send({
      type: "join",
      roomCode: normalizedCode,
      participantId,
      nickname: safeNickname,
      sentAt: new Date().toISOString(),
    });
  };

  const handleJoinSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateRosterLines(nicknameInput.trim());
    if (!result.ok) {
      setViolations(result.violations);
      return;
    }
    const safeName = result.names[0];
    if (safeName === undefined) {
      return;
    }
    sendJoin(safeName);
  };

  const handleRandomJoin = () => {
    const [picked] = generateAnonymousNicknames(1);
    if (picked !== undefined) {
      setNicknameInput(picked);
      sendJoin(picked);
    }
  };

  const handleBuzz = () => {
    if (joinedNickname === null || localBuzzed) {
      return;
    }
    setLocalBuzzed(true);
    playCorrect(false);
    transportRef.current?.send({
      type: "buzz",
      roomCode: normalizedCode,
      participantId,
      sentAt: new Date().toISOString(),
    });
  };

  const buzzQueue =
    hostRoom !== null
      ? hostRoom.participants
          .filter((p) => p.buzzedAt !== null)
          .sort(
            (a, b) =>
              Date.parse(a.buzzedAt ?? "0") - Date.parse(b.buzzedAt ?? "0"),
          )
      : [];
  const myRank = buzzQueue.findIndex((p) => p.id === participantId) + 1;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <Radio className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                {t("ClassSpark Buzz-In", "ClassSpark 临时抢答")}
              </p>
              <h1 className="font-mono text-xl font-black text-amber-300">
                {normalizedCode || "NO-CODE"}
              </h1>
            </div>
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
              transportMode === "websocket"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-indigo-500/20 text-indigo-300"
            }`}
          >
            {transportMode === "websocket"
              ? t("Live WS", "实时 WS")
              : t("Tab Sync", "跨标签同步")}
          </span>
        </div>

        <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          {t(
            "No login required • Zero student data stored • Auto-wipes when class ends",
            "无需登录 • 零学生数据存储 • 下课自动清空",
          )}
        </p>

        {roomEnded ? (
          <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/60 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h2 className="mt-3 text-lg font-extrabold text-white">
              {t("Class Session Ended", "本节课已结束")}
            </h2>
            <p className="mt-1 text-xs text-emerald-200/90">
              {t(
                "All temporary nicknames and buzz-ins have been wiped — 0 records retained.",
                "所有临时昵称与抢答记录均已销毁——零记录留存。",
              )}
            </p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700"
            >
              {t("Back to Home", "返回首页")}
            </Link>
          </div>
        ) : joinedNickname === null ? (
          <div className="mt-5 space-y-4">
            <button
              type="button"
              onClick={() => {
                playClick(false);
                handleRandomJoin();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400"
            >
              <Sparkles className="h-4 w-4" />
              {t("Join with Random Nickname", "随机匿名昵称一键加入")}
            </button>

            <form onSubmit={handleJoinSubmit} className="space-y-2.5">
              <label
                htmlFor="join-nickname"
                className="block text-xs font-bold text-slate-300"
              >
                {t(
                  "Or enter a safe alias (e.g., Blue Panda or Alex M.)",
                  "或输入脱敏昵称（如 Blue Panda 或 Alex M.）",
                )}
              </label>
              <div className="flex gap-2">
                <input
                  id="join-nickname"
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Blue Panda"
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-500"
                >
                  {t("Join", "加入")}
                </button>
              </div>
            </form>

            {violations.length > 0 ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/60 bg-rose-950/70 p-3 text-xs text-rose-100"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="flex items-center gap-1.5 font-bold text-rose-200">
                    <ShieldAlert className="h-4 w-4" />
                    {t("Blocked by Zero-PII Guard", "零隐私守卫已拦截")}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const cleaned = anonymizeRosterDraft(nicknameInput);
                      setNicknameInput(cleaned);
                      const recheck = validateRosterLines(cleaned);
                      setViolations(recheck.ok ? [] : recheck.violations);
                    }}
                    className="rounded bg-rose-500/40 px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    {t("Fix", "脱敏")}
                  </button>
                </div>
                <p className="mt-1 text-rose-200/90">{violations[0]?.reason}</p>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="mt-6 space-y-5 text-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                {t("Playing As", "当前匿名身份")}
              </p>
              <p className="mt-1 text-2xl font-black text-white">
                {joinedNickname}
              </p>
            </div>

            <button
              type="button"
              disabled={localBuzzed}
              onClick={handleBuzz}
              className={`mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 text-xl font-black uppercase tracking-wide shadow-2xl transition active:scale-95 ${
                localBuzzed
                  ? "border-amber-300 bg-amber-500/20 text-amber-200"
                  : "border-indigo-300 bg-gradient-to-b from-indigo-500 to-indigo-700 text-white hover:from-indigo-400 hover:to-indigo-600"
              }`}
            >
              <Bell className="mb-1.5 h-10 w-10" />
              {localBuzzed ? t("Buzzed!", "已抢答！") : t("Buzz In!", "抢答！")}
            </button>

            {myRank > 0 ? (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-4 py-1.5 text-sm font-extrabold text-amber-300 ring-1 ring-amber-400/40">
                <Flame className="h-4 w-4" />
                {myRank === 1
                  ? t("#1 First to answer!", "#1 首位抢答！")
                  : t(`#${myRank} in queue`, `第 #${myRank} 位排队`)}
              </div>
            ) : localBuzzed ? (
              <p className="text-xs text-slate-400">
                {t(
                  "Buzz sent! Watch the classroom board for your turn.",
                  "抢答信号已发送，请看教室大屏。",
                )}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
