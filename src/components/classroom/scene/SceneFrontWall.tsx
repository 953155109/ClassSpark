import type { SceneLayout } from "./sceneConstants";
import { TeacherFrontFigure } from "./SceneFigures";
import { AnalogClock, WallBoard } from "./SceneFurniture";

export function SceneFrontWallAndPodium({
  L,
  classroomName,
  teacherView,
  timerDisplay,
  totalClassStars,
  teamHighlightRows,
  nextDeckTitle,
  teacherLabel,
  isSpotlighting,
  lang,
  t,
  onLaunchGame,
  onOpenStarsBoard,
}: {
  L: SceneLayout;
  classroomName: string;
  teacherView: boolean;
  timerDisplay: string | null;
  totalClassStars: number;
  teamHighlightRows: ReadonlyArray<{ label: string; value: string; dotColor?: string }>;
  nextDeckTitle: string;
  teacherLabel: string;
  isSpotlighting: boolean;
  lang: "en" | "zh";
  t: (en: string, zh: string) => string;
  onLaunchGame: () => void;
  onOpenStarsBoard: () => void;
}) {
  const BW = Math.min(800, L.gridW + 40);
  const BH = 106;
  const bx = (L.W - BW) / 2;
  const by = 28;
  const SW = 292;
  const panelW = (BW - SW - 16) / 2;
  const sx = bx + panelW + 8;
  const segL = bx - 6;
  const segR = L.W - (bx + BW + 6);

  const px = (L.W - L.pw) / 2;
  const ph = L.PLAT - 8;
  const py = teacherView ? L.H - L.WT - ph : L.FRONT;
  const lw = 240;
  const lx = (L.W - lw) / 2;
  const ly = teacherView ? L.lecY : py + 12;

  const todayItems =
    lang === "zh"
      ? [
          { t: "1 暖场回顾", done: true, now: false },
          { t: "2 核心概念", done: true, now: false },
          { t: "3 白板抢答赛", done: false, now: true },
          { t: "4 课堂小结", done: false, now: false },
        ]
      : [
          { t: "1 Warm-Up", done: true, now: false },
          { t: "2 Mini-Lesson", done: true, now: false },
          { t: "3 Live Game", done: false, now: true },
          { t: "4 Exit Ticket", done: false, now: false },
        ];

  const normsLines =
    lang === "zh"
      ? ["• 积极参与，鼓励同伴", "• 先举手，再发言", "• 尊重每个人的想法", "• 无学生排名，只看成长"]
      : ["• Listen & cheer peers", "• Raise hand to share", "• Respect every idea", "• Stars celebrate effort"];

  return (
    <>
      {/* Front Wall (or Chalk Backboard in Teacher View) */}
      <g>
        <rect x={0} y={0} width={L.W} height={L.FRONT} fill="url(#gWall)" />
        <rect x={0} y={0} width={L.W} height={10} fill="#ffffff" />
        <rect x={0} y={10} width={L.W} height={1} fill="#e4e4e2" />
        <rect x={0} y={L.FRONT - 8} width={L.W} height={8} fill="#e6e6e4" />
        <rect x={0} y={L.FRONT - 8} width={L.W} height={1} fill="#dcdcda" />

        <rect
          x={bx - 4}
          y={by + 4}
          width={BW + 8}
          height={BH + 10}
          rx={6}
          fill="#000"
          fillOpacity={0.1}
          filter="url(#fxShadowS)"
        />
        <rect x={bx - 6} y={by - 6} width={BW + 12} height={BH + 12} rx={5} fill="#dcdddf" />
        <rect x={bx - 6} y={by - 6} width={BW + 12} height={2} rx={1} fill="#eeeeef" />

        {teacherView ? (
          <>
            <rect x={bx} y={by} width={BW} height={BH} rx={2} fill="url(#gChalk)" />
            <line
              x1={bx + panelW + 4}
              y1={by + 12}
              x2={bx + panelW + 4}
              y2={by + BH - 12}
              stroke="#f1f1ec"
              strokeOpacity={0.28}
              strokeWidth={1.2}
              strokeDasharray="3 6"
            />
            <line
              x1={bx + BW - panelW - 4}
              y1={by + 12}
              x2={bx + BW - panelW - 4}
              y2={by + BH - 12}
              stroke="#f1f1ec"
              strokeOpacity={0.28}
              strokeWidth={1.2}
              strokeDasharray="3 6"
            />
            <text x={L.W / 2} y={by + BH + 34} className="zone-lbl" textAnchor="middle">
              {t("BACK CHALKBOARD", "后黑板")}
            </text>
          </>
        ) : (
          <>
            <rect x={bx} y={by} width={panelW} height={BH} rx={2} fill="url(#gChalk)" />
            <rect x={bx + BW - panelW} y={by} width={panelW} height={BH} rx={2} fill="url(#gChalk)" />
            <g className="cursor-pointer" onClick={onLaunchGame}>
              <rect x={sx} y={by - 2} width={SW} height={BH + 4} rx={4} fill="#141414" />
              <rect x={sx + 5} y={by + 3} width={SW - 10} height={BH - 6} rx={2} fill="url(#gScreen)" />
              <rect x={sx + 5} y={by + 3} width={SW - 10} height={(BH - 6) * 0.45} rx={2} fill="#ffffff" opacity={0.07} />
            </g>
          </>
        )}

        <g fill="#f1f1ec">
          <text x={bx + 16} y={by + 25} fontSize={13.5} fontWeight={700} opacity={0.95}>
            {t("Today's Plan", "今日课程")}
          </text>
          {todayItems.map((it, idx) => (
            <text
              key={it.t}
              x={bx + 16}
              y={by + 48 + idx * 16.5}
              fontSize={12}
              fill={it.now ? "#ffd76e" : "#f1f1ec"}
              fontWeight={it.now ? 700 : 400}
              opacity={it.done ? 0.4 : 0.92}
            >
              {it.now ? "▸ " : ""}
              {it.t}
              {it.done ? " ✓" : ""}
            </text>
          ))}
        </g>

        <g
          className={teacherView ? undefined : "cursor-pointer"}
          textAnchor="middle"
          onClick={teacherView ? undefined : onLaunchGame}
        >
          <text
            x={sx + SW / 2}
            y={by + 25}
            fontSize={12}
            fontWeight={600}
            fill={teacherView ? "#f6c3d0" : "#dbeafe"}
            opacity={0.92}
          >
            {classroomName}
          </text>
          {timerDisplay !== null ? (
            <text
              x={sx + SW / 2}
              y={by + 74}
              fontSize={38}
              fontWeight={800}
              fill={teacherView ? "#ffd76e" : "#ffffff"}
              letterSpacing="1"
            >
              {timerDisplay}
            </text>
          ) : (
            <>
              <text x={sx + SW / 2 - 42} y={by + 70} fontSize={13} fill="#ffffff" opacity={0.9} textAnchor="end">
                {t("Class Stars", "鼓励星")}
              </text>
              <text x={sx + SW / 2} y={by + 76} fontSize={38} fontWeight={800} fill={teacherView ? "#ffd76e" : "#ffffff"}>
                ★{totalClassStars}
              </text>
              <text x={sx + SW / 2 + 44} y={by + 70} fontSize={12} fill="#fde68a" fontWeight={700} textAnchor="start">
                {t("Zero-PII", "零隐私")}
              </text>
            </>
          )}
          <text x={sx + SW / 2} y={by + 97} fontSize={10.5} fill="#ffffff" opacity={0.82}>
            {t("Click screen to launch Whiteboard Game →", "点击屏幕启动白板互动游戏 →")}
          </text>
        </g>

        <g fill="#f1f1ec">
          <text x={bx + BW - panelW + 16} y={by + 25} fontSize={13.5} fontWeight={700} opacity={0.95}>
            {t("Class Norms", "课堂约定")}
          </text>
          {normsLines.map((line, idx) => (
            <text key={line} x={bx + BW - panelW + 16} y={by + 48 + idx * 16.5} fontSize={11.5} opacity={0.84}>
              {line}
            </text>
          ))}
        </g>

        <rect x={bx - 4} y={by + BH + 6} width={BW + 8} height={6} rx={2} fill="#d3d4d6" />
        <rect x={bx + 40} y={by + BH + 6.8} width={16} height={3.4} rx={1.7} fill="#fbfbfb" />
        <rect x={bx + 62} y={by + BH + 6.8} width={12} height={3.4} rx={1.7} fill="#f6c9cf" />
        <rect x={bx + 80} y={by + BH + 6.8} width={13} height={3.4} rx={1.7} fill="#f4e3a1" />
        <rect x={bx + BW - 80} y={by + BH + 4.5} width={30} height={6.5} rx={1.5} fill="#6b6f73" />

        {segL >= 240 ? (
          <>
            <WallBoard
              x={segL - 86 - Math.min(208, segL - 102)}
              y={26}
              w={Math.min(208, segL - 102)}
              title={t("Team Stars", "小组鼓励星")}
              accent="#f2b01e"
              rows={teamHighlightRows}
              emptyLabel={t("Tap a desk to award ★", "点击课桌发放鼓励星")}
              onClick={onOpenStarsBoard}
            />
            <g transform={`rotate(-3 ${segL - 50} 68)`}>
              <rect x={segL - 70} y={43} width={44} height={58} rx={1} fill="#000" fillOpacity={0.08} filter="url(#fxShadowS)" />
              <rect x={segL - 72} y={40} width={44} height={58} rx={1} fill="#ffffff" />
              <rect x={segL - 64} y={49} width={28} height={3} rx={1} fill="#e5483b" opacity={0.85} />
              <rect x={segL - 65} y={59} width={30} height={1.6} rx={0.8} fill="#d5d5d3" />
              <rect x={segL - 65} y={65} width={26} height={1.6} rx={0.8} fill="#d5d5d3" />
              <rect x={segL - 65} y={71} width={30} height={1.6} rx={0.8} fill="#d5d5d3" />
              <rect x={segL - 65} y={77} width={22} height={1.6} rx={0.8} fill="#d5d5d3" />
              <circle cx={segL - 50} cy={42} r={2.2} fill="#2f7ff0" />
            </g>
          </>
        ) : null}

        {segR >= 240 ? (
          <>
            <AnalogClock cx={bx + BW + 6 + 48} cy={72} />
            <WallBoard
              x={bx + BW + 6 + 92}
              y={26}
              w={Math.min(208, segR - 102)}
              title={t("Live Whiteboard Game", "下一场互动游戏")}
              accent="#4f46e5"
              rows={[
                { label: nextDeckTitle, value: t("Play →", "开始 →"), dotColor: "#4f46e5" },
                { label: t("Format", "题型"), value: "4×4 Grid", dotColor: "#14b0a6" },
                { label: t("Privacy", "隐私"), value: "Zero-PII", dotColor: "#059669" },
              ]}
              emptyLabel={t("Open AI Studio", "打开工作室")}
              onClick={onLaunchGame}
            />
          </>
        ) : (
          <AnalogClock cx={bx + BW + 6 + segR / 2} cy={72} />
        )}
      </g>

      {/* Podium & Illustrated Teacher */}
      <g>
        <rect x={px} y={py} width={L.pw} height={ph} fill="url(#gPlat)" />
        <rect x={px} y={py} width={L.pw} height={1} fill="#e8e8e6" />
        <rect x={px} y={py + ph} width={L.pw} height={8} fill="#e4e4e2" />
        <polygon
          points={`${px + L.pw},${py + ph + 8} ${px},${py + ph + 8} ${px - 18},${py + ph + 34} ${px + L.pw - 18},${py + ph + 34}`}
          fill="#000"
          fillOpacity={0.07}
          filter="url(#fxShadow)"
        />

        {!teacherView ? (
          <g>
            <rect x={px + 52} y={py + 32} width={70} height={46} rx={6} fill="#000" fillOpacity={0.07} filter="url(#fxShadowS)" />
            <rect x={px + 60} y={py + 22} width={70} height={46} rx={5} fill="#ffffff" stroke="#dcdcda" strokeWidth={0.9} />
            <rect x={px + 65} y={py + 27} width={60} height={36} rx={3} fill="#f1f1ef" />
            <rect
              x={px + 69}
              y={py + 31}
              width={24}
              height={28}
              rx={1.5}
              fill="#dbe7f6"
              stroke="#9fbde3"
              strokeWidth={0.7}
              transform={`rotate(-6 ${px + 81} ${py + 45})`}
            />
            <rect
              x={px + 92}
              y={py + 30}
              width={24}
              height={28}
              rx={1.5}
              fill="#f6ecc9"
              stroke="#e2c66e"
              strokeWidth={0.7}
              transform={`rotate(5 ${px + 104} ${py + 44})`}
            />
            <rect x={px + 80} y={py + 33} width={24} height={28} rx={1.5} fill="#ffffff" stroke="#d5d5d3" strokeWidth={0.7} />
          </g>
        ) : null}

        {!teacherView ? (
          <g
            className={`teacher${isSpotlighting ? " point" : ""}`}
            transform={`translate(${L.W / 2 - 34},${ly - 52}) scale(1.18)`}
          >
            <TeacherFrontFigure />
          </g>
        ) : null}

        <polygon
          points={`${lx + lw},${ly + 6} ${lx + lw},${ly + 76} ${lx},${ly + 76} ${lx - 38},${ly + 108} ${lx + lw - 38},${ly + 108} ${lx + lw - 24},${ly + 40}`}
          fill="#000"
          fillOpacity={0.12}
          filter="url(#fxShadow)"
        />
        <rect x={lx} y={ly + 44} width={lw} height={32} rx={2} fill="url(#gLectFace)" stroke="#e1e1df" strokeWidth={0.8} />
        <rect x={lx + lw / 2 - 64} y={ly + 52} width={128} height={18} rx={9} fill="#ffffff" stroke="#dcdcda" strokeWidth={0.8} />
        <text x={lx + lw / 2} y={ly + 65} className="plate" textAnchor="middle">
          {teacherLabel}
        </text>
        <rect x={lx} y={ly} width={lw} height={46} rx={3} fill="url(#gDeskTop)" stroke="#e1e1df" strokeWidth={0.8} />
        <rect
          x={lx + 156}
          y={ly + 7}
          width={60}
          height={33}
          rx={3}
          fill={teacherView ? "#2b2f36" : "#e4e5e7"}
          stroke="#d1d2d4"
          strokeWidth={0.8}
        />
        {teacherView ? (
          <rect x={lx + 159} y={ly + 10} width={54} height={24} rx={1.5} fill="url(#gScreen)" />
        ) : (
          <circle cx={lx + 186} cy={ly + 23} r={4} fill="#cfd0d3" />
        )}
        <rect
          x={lx + 16}
          y={ly + 12}
          width={30}
          height={26}
          rx={1.5}
          fill="#dbe7f6"
          stroke="#9fbde3"
          strokeWidth={0.8}
          transform={`rotate(-4 ${lx + 31} ${ly + 25})`}
        />
        <rect x={lx + 20} y={ly + 9} width={30} height={26} rx={1.5} fill="#efe4d1" stroke="#cdb894" strokeWidth={0.8} />
        <rect
          x={lx + 24}
          y={ly + 6}
          width={30}
          height={26}
          rx={1.5}
          fill="#f2dada"
          stroke="#dfa9a9"
          strokeWidth={0.8}
          transform={`rotate(3 ${lx + 39} ${ly + 19})`}
        />
        <circle cx={lx + 132} cy={ly + 26} r={8.5} fill="#ffffff" stroke="#d7d7d5" strokeWidth={1} />
        <circle cx={lx + 132} cy={ly + 26} r={6} fill="#8a5a3c" />
        <rect x={lx + 70} y={ly + 18} width={22} height={15} rx={1.5} fill="#ffffff" stroke="#d7d7d5" strokeWidth={0.8} />
        <rect x={lx + 73} y={ly + 21} width={3} height={9} rx={1} fill="#f1f1ec" />
        <rect x={lx + 78} y={ly + 21} width={3} height={9} rx={1} fill="#f6c9cf" />
        <rect x={lx + 83} y={ly + 21} width={3} height={9} rx={1} fill="#f4e3a1" />
      </g>
    </>
  );
}
