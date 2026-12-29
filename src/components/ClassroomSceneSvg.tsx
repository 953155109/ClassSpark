import { useT } from "../i18n/useT";
import type { TeamColor } from "../schemas/appSchema";
import type { Classroom, Student } from "../schemas/classroomSchema";
import { seatKey } from "../store/useClassroomStore";
import { hashAvatarId, TEAM_COLOR_HEX } from "./StudentAvatar";
import { computeSceneLayout } from "./classroom/scene/sceneConstants";
import {
  DeskProps,
  StudentBackFigure,
  StudentFrontFigure,
  TeacherBackFigure,
} from "./classroom/scene/SceneFigures";
import { SceneFrontWallAndPodium } from "./classroom/scene/SceneFrontWall";
import { RoomPerimeterDecor } from "./classroom/scene/SceneFurniture";

export interface FloatingSceneBurst {
  id: string;
  studentId: string;
  label: string;
}

export interface ClassroomSceneSvgProps {
  classroom: Classroom;
  teacherView: boolean;
  mode: "class" | "stars" | "arrange";
  showStars: boolean;
  selectedStudentId: string | null;
  swapFromKey: string | null;
  spotlightId: string | null;
  isSpotlighting: boolean;
  placingMode: boolean;
  handRaisedIds: readonly string[];
  floatingBursts: readonly FloatingSceneBurst[];
  timerDisplay: string | null;
  nextDeckTitle: string;
  teacherLabel: string;
  zoomScale: number | null;
  onSeatClick: (
    key: string,
    student: Student | null,
    clientX: number,
    clientY: number,
  ) => void;
  onLaunchGame: () => void;
  onOpenStarsBoard: () => void;
}

export function ClassroomSceneSvg({
  classroom,
  teacherView,
  mode,
  showStars,
  selectedStudentId,
  swapFromKey,
  spotlightId,
  isSpotlighting,
  placingMode,
  handRaisedIds,
  floatingBursts,
  timerDisplay,
  nextDeckTitle,
  teacherLabel,
  zoomScale,
  onSeatClick,
  onLaunchGame,
  onOpenStarsBoard,
}: ClassroomSceneSvgProps) {
  const { t, lang } = useT();
  const L = computeSceneLayout(classroom.rows, classroom.cols, teacherView);

  const studentById = new Map<string, Student>();
  for (const stu of classroom.students) {
    studentById.set(stu.id, stu);
  }

  // Aggregated TEAM-LEVEL positive stars only (NEVER individual rankings!)
  const teamTotals = new Map<TeamColor, number>();
  let totalClassStars = 0;
  for (const stu of classroom.students) {
    const count = classroom.stars[stu.id] ?? 0;
    totalClassStars += count;
    if (count > 0) {
      teamTotals.set(stu.color, (teamTotals.get(stu.color) ?? 0) + count);
    }
  }

  const teamLabels: Readonly<Record<TeamColor, string>> = {
    indigo: t("Blue Team", "蓝组"),
    emerald: t("Teal Team", "青组"),
    amber: t("Gold Team", "金组"),
    rose: t("Coral Team", "红组"),
    cyan: t("Cyan Team", "冰蓝组"),
    violet: t("Violet Team", "紫组"),
  };

  const teamHighlightRows = Array.from(teamTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([color, count]) => ({
      label: teamLabels[color],
      value: `★ ${count}`,
      dotColor: TEAM_COLOR_HEX[color],
    }));

  const rowIndices = Array.from({ length: classroom.rows }, (_, i) => i);
  const colIndices = Array.from({ length: classroom.cols }, (_, i) => i);
  const orderedRows = teacherView ? [...rowIndices].reverse() : rowIndices;
  const orderedCols = teacherView ? [...colIndices].reverse() : colIndices;

  const svgStyle =
    zoomScale === null
      ? { width: "100%", height: "100%", maxWidth: L.W, maxHeight: "100%" }
      : { width: Math.round(L.W * zoomScale), height: Math.round(L.H * zoomScale) };

  const roomElements = <RoomPerimeterDecor L={L} lang={lang} t={t} />;

  return (
    <svg
      className="scene-svg"
      viewBox={`0 0 ${L.W} ${L.H}`}
      style={svgStyle}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={t(
        `Classroom seating chart for ${classroom.name}`,
        `${classroom.name} 拟物教室座位图`,
      )}
    >
      <defs>
        <filter id="fxShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="fxShadowS" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id="fxLight" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efefed" />
          <stop offset="1" stopColor="#f3f3f1" />
        </linearGradient>
        <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f9f9f8" />
          <stop offset="0.8" stopColor="#f1f1ef" />
          <stop offset="1" stopColor="#e9e9e7" />
        </linearGradient>
        <linearGradient id="gDeskTop" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f5f5f4" />
        </linearGradient>
        <linearGradient id="gDeskFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9e9e8" />
          <stop offset="1" stopColor="#dededc" />
        </linearGradient>
        <linearGradient id="gChair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#eeeeed" />
        </linearGradient>
        <linearGradient id="gChalk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2d3833" />
          <stop offset="1" stopColor="#222b27" />
        </linearGradient>
        <linearGradient id="gScreen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b9bff" />
          <stop offset="1" stopColor="#2a6fe0" />
        </linearGradient>
        <linearGradient id="gPlat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f7f6" />
          <stop offset="1" stopColor="#fbfbfa" />
        </linearGradient>
        <linearGradient id="gLectFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f4f3" />
          <stop offset="1" stopColor="#e7e7e5" />
        </linearGradient>
        <linearGradient id="gWallAO" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.07" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gWallAOx" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gWallAOxr" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9e9fb" />
          <stop offset="1" stopColor="#eef5fd" />
        </linearGradient>
        <pattern id="pTiles" width="88" height="88" patternUnits="userSpaceOnUse">
          <path d="M88 0H0V88" fill="none" stroke="#000" strokeOpacity="0.03" />
        </pattern>
      </defs>

      {teacherView ? (
        <g transform={`rotate(180 ${L.W / 2} ${L.C2 / 2})`}>{roomElements}</g>
      ) : (
        roomElements
      )}

      <SceneFrontWallAndPodium
        L={L}
        classroomName={classroom.name}
        teacherView={teacherView}
        timerDisplay={timerDisplay}
        totalClassStars={totalClassStars}
        teamHighlightRows={teamHighlightRows}
        nextDeckTitle={nextDeckTitle}
        teacherLabel={teacherLabel}
        isSpotlighting={isSpotlighting}
        lang={lang}
        t={t}
        onLaunchGame={onLaunchGame}
        onOpenStarsBoard={onOpenStarsBoard}
      />

      {/* Soft Diagonal Desk & Chair Shadow Layer */}
      <g filter="url(#fxShadow)">
        {orderedRows.map((rowIdx) =>
          orderedCols.map((colIdx) => {
            const p = L.pos(rowIdx, colIdx);
            return (
              <g key={`sh-${rowIdx}-${colIdx}`}>
                <polygon
                  points={`${p.x + L.DW - 2},${p.y + 4} ${p.x + L.DW - 2},${p.y + L.DD} ${p.x + 2},${p.y + L.DD} ${p.x - 36},${p.y + L.DD + 46} ${p.x + L.DW - 42},${p.y + L.DD + 46} ${p.x + L.DW - 28},${p.y + 28}`}
                  fill="#000"
                  fillOpacity={0.14}
                />
                {!teacherView ? (
                  <polygon
                    points={`${p.cx + 24},${p.cy + 34} ${p.cx - 24},${p.cy + 34} ${p.cx - 54},${p.cy + 72} ${p.cx - 10},${p.cy + 72}`}
                    fill="#000"
                    fillOpacity={0.11}
                  />
                ) : null}
              </g>
            );
          }),
        )}
      </g>

      {/* Paired Student Desks & Ink Characters */}
      {orderedRows.map((rowIdx) =>
        orderedCols.map((colIdx) => {
          const key = seatKey(rowIdx, colIdx);
          const p = L.pos(rowIdx, colIdx);
          const occupantId = classroom.seats[key];
          const student =
            occupantId !== undefined ? studentById.get(occupantId) ?? null : null;
          const starCount = student !== null ? classroom.stars[student.id] ?? 0 : 0;
          const isSelected = student !== null && selectedStudentId === student.id;
          const isSpotlighted = student !== null && spotlightId === student.id;
          const isSwapFrom = swapFromKey === key;
          const isHandUp =
            student !== null &&
            (handRaisedIds.includes(student.id) || (isSpotlighted && !isSpotlighting));
          const crest = student !== null ? TEAM_COLOR_HEX[student.color] : "#2f7ff0";
          const seatClasses = [
            "seat",
            student !== null ? "has" : "empty",
            isSelected || isSpotlighted ? "picked turn" : "",
            isSwapFrom ? "swap-from" : "",
            isHandUp ? "hand" : "",
            mode === "arrange" || placingMode ? "show-add" : "",
          ]
            .filter((c) => c.length > 0)
            .join(" ");

          const badgeText = `★${starCount}`;
          const badgeW = Math.max(28, badgeText.length * 8 + 12);
          const seatBursts =
            student !== null
              ? floatingBursts.filter((b) => b.studentId === student.id)
              : [];

          const deskBody = (
            <g className="desk-g">
              <rect x={p.x + 4} y={p.y + L.DD + L.DF - 2} width={L.DW - 8} height={L.LEG - 2} rx={2} fill="#000" fillOpacity={0.045} />
              <rect x={p.x + 6} y={p.y + L.DD + L.DF - 3} width={4} height={L.LEG} rx={1} fill="#d2d3d5" />
              <rect x={p.x + L.DW - 10} y={p.y + L.DD + L.DF - 3} width={4} height={L.LEG} rx={1} fill="#d2d3d5" />
              <rect x={p.x + 0.5} y={p.y + L.DD - 2} width={L.DW - 1} height={L.DF + 2} rx={2} fill="url(#gDeskFace)" />
              <rect x={p.x + 4} y={p.y + L.DD + 1} width={L.DW - 8} height={L.DF - 4} rx={1} fill="#d4d4d2" />
              <rect x={p.x} y={p.y} width={L.DW} height={L.DD} rx={3} fill="url(#gDeskTop)" stroke="#e3e3e1" strokeWidth={0.8} />
              <DeskProps
                x={p.x}
                y={p.y}
                width={L.DW}
                seed={hashAvatarId(`${key}-${student?.id ?? "empty"}`)}
              />
            </g>
          );

          return (
            <g
              key={key}
              className={seatClasses}
              onClick={(event) => onSeatClick(key, student, event.clientX, event.clientY)}
            >
              <rect
                x={p.x + 2}
                y={teacherView ? p.t - 2 : p.y - 6}
                width={L.DW - 4}
                height={L.ROW - 4}
                rx={10}
                className="hit"
              />

              {teacherView ? (
                <>
                  <rect x={p.cx - 24} y={p.t + 14} width={48} height={24} rx={7} fill="url(#gChair)" stroke="#dfdfdd" strokeWidth={0.8} />
                  <rect x={p.cx - 18} y={p.t + 17} width={36} height={2.4} rx={1.2} fill="#ffffff" />
                  {student !== null ? (
                    <g className="stu-in" transform={`translate(${p.cx},${p.cy})`}>
                      <StudentFrontFigure student={student} crest={crest} />
                    </g>
                  ) : (
                    <g className="add" transform={`translate(${p.cx},${p.cy})`}>
                      <circle cx={0} cy={2} r={16} fill="#ffffff" stroke="#c9c9c7" strokeWidth={1.2} strokeDasharray="3 3" />
                      <path d="M-6 2H6M0 -4V8" fill="none" stroke="#9a9a98" strokeWidth={1.6} strokeLinecap="round" />
                    </g>
                  )}
                  {deskBody}
                  {student !== null ? (
                    <text x={p.cx} y={p.y + 26} className="lbl" textAnchor="middle">
                      {student.name}
                    </text>
                  ) : null}
                </>
              ) : (
                <>
                  {deskBody}
                  {student !== null ? (
                    <text x={p.cx} y={p.y + 13} className="lbl" textAnchor="middle">
                      {student.name}
                    </text>
                  ) : null}
                  <rect x={p.cx - 25} y={p.cy + 20} width={50} height={15} rx={5} fill="#f0f0ef" stroke="#e0e0de" strokeWidth={0.8} />
                  {student !== null ? (
                    <g className="stu-in" transform={`translate(${p.cx},${p.cy})`}>
                      <StudentBackFigure student={student} crest={crest} />
                    </g>
                  ) : (
                    <g className="add" transform={`translate(${p.cx},${p.cy})`}>
                      <circle cx={0} cy={2} r={16} fill="#ffffff" stroke="#c9c9c7" strokeWidth={1.2} strokeDasharray="3 3" />
                      <path d="M-6 2H6M0 -4V8" fill="none" stroke="#9a9a98" strokeWidth={1.6} strokeLinecap="round" />
                    </g>
                  )}
                  <rect x={p.cx - 20} y={p.cy + 50} width={3.4} height={14} rx={1} fill="#cfd0d2" />
                  <rect x={p.cx + 16.6} y={p.cy + 50} width={3.4} height={14} rx={1} fill="#cfd0d2" />
                  <rect x={p.cx - 24} y={p.cy + 32} width={48} height={20} rx={6} fill="url(#gChair)" stroke="#dfdfdd" strokeWidth={0.8} />
                  <rect x={p.cx - 18} y={p.cy + 35} width={36} height={2.4} rx={1.2} fill="#ffffff" />
                </>
              )}

              {mode === "arrange" ? (
                <text x={p.x + 6} y={p.y + L.DD - 5} className="seatno">
                  {rowIdx + 1}-{colIdx + 1}
                </text>
              ) : null}

              {showStars && student !== null && starCount > 0 ? (
                <g
                  transform={`translate(${p.x + L.DW - badgeW - 2},${teacherView ? p.y + L.DD - 6 : p.y - 14})`}
                >
                  <rect x={0} y={0} width={badgeW} height={17} rx={8.5} fill="#059669" />
                  <text x={badgeW / 2} y={12} fontSize={10} fontWeight={700} fill="#ffffff" textAnchor="middle">
                    {badgeText}
                  </text>
                </g>
              ) : null}

              {seatBursts.map((burst) => (
                <text
                  key={burst.id}
                  x={p.cx}
                  y={p.cy - 18}
                  textAnchor="middle"
                  fill="#059669"
                  className="float-pt"
                >
                  {burst.label}
                </text>
              ))}
            </g>
          );
        }),
      )}

      {teacherView ? (
        <g
          className={`teacher${isSpotlighting ? " point" : ""}`}
          transform={`translate(${L.W / 2 - 40},${L.H - 106}) scale(1.18)`}
        >
          <TeacherBackFigure />
        </g>
      ) : null}
    </svg>
  );
}
