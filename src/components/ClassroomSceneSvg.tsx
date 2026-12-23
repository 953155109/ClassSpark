import { useEffect, useState } from "react";
import { useT } from "../i18n/useT";
import type { TeamColor } from "../schemas/appSchema";
import type { Classroom, Student } from "../schemas/classroomSchema";
import { seatKey } from "../store/useClassroomStore";
import { hashAvatarId, TEAM_COLOR_HEX } from "./StudentAvatar";

const INK = "#171717";
const UNI_BODY = "#28324b";
const UNI_ARM = "#3f4c6c";
const UNI_LINE = "#e9edf4";

const BOOK_FILLS = ["#efe4d1", "#dbe7f6", "#f2dada", "#dfeee1", "#ebe9e4", "#f6ecc9"] as const;
const BOOK_SPINES = ["#cdb894", "#9fbde3", "#dfa9a9", "#a8cdb0", "#c9c6be", "#e2c66e"] as const;
const SHELF_COLORS = [
  "#e5483b",
  "#2f7ff0",
  "#f2b01e",
  "#14b0a6",
  "#7a5af5",
  "#ebe9e4",
  "#dbe7f6",
  "#f2dada",
  "#dfeee1",
] as const;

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

interface SceneLayout {
  rows: number;
  cols: number;
  per: number;
  pairs: number;
  DW: number;
  DD: number;
  DF: number;
  LEG: number;
  PAIR: number;
  AISLE: number;
  WT: number;
  SIDEL: number;
  SIDER: number;
  FRONT: number;
  PLAT: number;
  ROW: number;
  BACK: number;
  gridW: number;
  W: number;
  H: number;
  pw: number;
  gx0: number;
  gx1: number;
  row0: number;
  C2: number;
  lecY: number;
  flip: boolean;
  pos: (row: number, col: number) => { x: number; y: number; cx: number; cy: number; t: number };
}

function computeLayout(rows: number, cols: number, flip: boolean): SceneLayout {
  const per = cols >= 4 && cols % 2 === 0 ? 2 : 1;
  const pairs = Math.ceil(cols / per);
  const DW = 92;
  const DD = 44;
  const DF = 10;
  const LEG = 18;
  const PAIR = DW * per;
  const AISLE = per === 2 ? 62 : 36;
  const WT = 16;
  const SIDEL = 328;
  const SIDER = 328;
  const FRONT = 214;
  const PLAT = flip ? 162 : 92;
  const ROW = 112;
  const BACK = 96;
  const gridW = pairs * PAIR + (pairs - 1) * AISLE;
  const W = gridW + SIDEL + SIDER + 2 * WT;
  const pw = Math.min(gridW + 60, 900);
  const gx0 = WT + SIDEL;
  const gx1 = gx0 + gridW;
  const row0 = FRONT + PLAT + 36;
  const H = row0 + rows * ROW + BACK + WT;
  const C2 = FRONT + H - WT;
  const lecY = H - WT - PLAT + 10;

  const pos = (row: number, col: number) => {
    const p = Math.floor(col / per);
    const s = col % per;
    const baseX = gx0 + p * (PAIR + AISLE) + s * DW;
    const baseY = row0 + row * ROW;
    if (!flip) {
      return {
        x: baseX,
        y: baseY,
        cx: baseX + DW / 2,
        cy: baseY + DD + 2,
        t: baseY,
      };
    }
    const x = W - baseX - DW;
    const t = C2 - baseY - 110;
    return {
      x,
      y: t + 56,
      cx: x + DW / 2,
      cy: t + 34,
      t,
    };
  };

  return {
    rows,
    cols,
    per,
    pairs,
    DW,
    DD,
    DF,
    LEG,
    PAIR,
    AISLE,
    WT,
    SIDEL,
    SIDER,
    FRONT,
    PLAT,
    ROW,
    BACK,
    gridW,
    W,
    H,
    pw,
    gx0,
    gx1,
    row0,
    C2,
    lecY,
    flip,
    pos,
  };
}

function makeRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function DeskProps({ x, y, width, seed }: { x: number; y: number; width: number; seed: number }) {
  const rand = makeRng(seed);
  const leftKind = Math.floor(rand() * 4);
  const rightKind = Math.floor(rand() * 4);

  const renderBooks = (bx: number, by: number) => {
    const count = 2 + Math.floor(rand() * 2);
    return (
      <>
        {Array.from({ length: count }).map((_, idx) => {
          const ci = Math.floor(rand() * BOOK_FILLS.length);
          const ang = (rand() - 0.5) * 14;
          const ox = bx + idx * 1.6;
          const oy = by - idx * 2.2;
          return (
            <g key={`bk-${idx}`} transform={`rotate(${ang.toFixed(1)} ${ox + 10} ${oy + 13})`}>
              <rect
                x={ox}
                y={oy}
                width={21}
                height={26}
                rx={1.5}
                fill={BOOK_FILLS[ci] ?? BOOK_FILLS[0]}
                stroke={BOOK_SPINES[ci] ?? BOOK_SPINES[0]}
                strokeWidth={0.8}
              />
              <rect x={ox} y={oy} width={3} height={26} rx={1} fill={BOOK_SPINES[ci] ?? BOOK_SPINES[0]} />
            </g>
          );
        })}
      </>
    );
  };

  const renderOpenBook = (bx: number, by: number) => {
    const ang = (rand() - 0.5) * 10;
    return (
      <g transform={`rotate(${ang.toFixed(1)} ${bx + 13} ${by + 10})`}>
        <rect x={bx} y={by} width={26} height={19} rx={1.5} fill="#ffffff" stroke="#dcdcda" strokeWidth={0.8} />
        <path d={`M${bx + 13} ${by + 1}V${by + 18}`} fill="none" stroke="#d6d6d3" strokeWidth={0.8} />
        <path
          d={`M${bx + 3} ${by + 6}h7M${bx + 3} ${by + 10}h7M${bx + 3} ${by + 14}h5M${bx + 16} ${by + 6}h7M${bx + 16} ${by + 10}h6`}
          fill="none"
          stroke="#cfcfcc"
          strokeWidth={0.9}
        />
      </g>
    );
  };

  const renderPencil = (bx: number, by: number) => {
    const colors = ["#171717", "#e5483b", "#2f7ff0", "#7a5af5", "#f2b01e"] as const;
    const ang = (rand() - 0.5) * 12;
    const color = colors[Math.floor(rand() * colors.length)] ?? "#171717";
    return (
      <g transform={`rotate(${ang.toFixed(1)} ${bx + 11} ${by + 4})`}>
        <rect x={bx} y={by} width={22} height={7} rx={3.5} fill={color} />
        <rect x={bx + 3} y={by + 3} width={10} height={1.6} rx={0.8} fill="#ffffff" opacity={0.6} />
      </g>
    );
  };

  const renderBottle = (bx: number, by: number) => {
    const caps = ["#2f7ff0", "#e5483b", "#14b0a6", "#f2b01e", "#171717"] as const;
    const cap = caps[Math.floor(rand() * caps.length)] ?? "#2f7ff0";
    return (
      <>
        <circle cx={bx} cy={by} r={6.2} fill="#eaf3fc" stroke="#bcd5ee" strokeWidth={0.9} />
        <circle cx={bx} cy={by} r={3.2} fill={cap} />
      </>
    );
  };

  return (
    <>
      {leftKind === 2
        ? renderPencil(x + 5, y + 30)
        : leftKind === 1
          ? renderOpenBook(x + 3, y + 19)
          : renderBooks(x + 5, y + 15)}
      {rightKind === 0
        ? renderBottle(x + width - 13, y + 30)
        : rightKind === 3
          ? renderPencil(x + width - 27, y + 30)
          : rightKind === 2
            ? renderOpenBook(x + width - 29, y + 19)
            : renderBooks(x + width - 29, y + 15)}
    </>
  );
}

function StudentBackFigure({ student, crest }: { student: Student; crest: string }) {
  const h = hashAvatarId(student.id);
  const isGirl = (h & 1) === 1;
  const variant = (h >>> 1) % 3;

  return (
    <>
      <g className="arm">
        <path d="M14 16 C20 4 23 -10 22 -27" fill="none" stroke={UNI_ARM} strokeWidth={8} strokeLinecap="round" />
        <path d="M16 12 C20.8 3 23.3 -10 22.6 -24" fill="none" stroke={UNI_LINE} strokeWidth={1.5} strokeLinecap="round" />
        <circle cx={22} cy={-33} r={5.6} fill={INK} />
      </g>
      <g className="uni">
        <path d="M-22 44 C-23 24 -14 12 0 12 C14 12 23 24 22 44 Z" fill={UNI_ARM} />
        <path d="M-17.6 44 C-18.4 28 -11.2 18.4 0 18.4 C11.2 18.4 18.4 28 17.6 44 Z" fill={UNI_BODY} />
        <path
          d="M-17.6 44 C-18 33 -15.6 25 -9.5 21 M17.6 44 C18 33 15.6 25 9.5 21"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path d="M-11 14.6 Q0 20.4 11 14.6 L11.8 18.6 Q0 24.6 -11.8 18.6 Z" fill={UNI_LINE} />
      </g>
      <g className="head">
        {isGirl ? (
          variant === 0 ? (
            <>
              <ellipse cx={-17} cy={9} rx={6.2} ry={10} fill={INK} transform="rotate(28 -17 9)" />
              <ellipse cx={17} cy={9} rx={6.2} ry={10} fill={INK} transform="rotate(-28 17 9)" />
              <circle cx={-14.5} cy={1.5} r={2.6} fill={crest} />
              <circle cx={14.5} cy={1.5} r={2.6} fill={crest} />
            </>
          ) : variant === 1 ? (
            <>
              <path d="M-19 -2 C-21 10 -19 18 -13 20 L13 20 C19 18 21 10 19 -2 Z" fill={INK} />
              <rect x={8} y={-13} width={7} height={3.2} rx={1.6} fill={crest} transform="rotate(-30 11 -11)" />
            </>
          ) : (
            <>
              <circle cx={0} cy={-18} r={8.5} fill={INK} />
              <rect x={-6} y={-12.5} width={12} height={3.2} rx={1.6} fill={crest} />
            </>
          )
        ) : (
          <>
            <circle cx={-16.5} cy={2} r={4.4} fill={INK} />
            <circle cx={16.5} cy={2} r={4.4} fill={INK} />
          </>
        )}
        <circle cx={0} cy={0} r={17} fill={INK} />
        {!isGirl ? (
          variant === 0 ? (
            <path d="M-7 -14 L-5 -23 L-1 -16 L3 -25 L5 -15 L10 -21 L9 -12 Z" fill={INK} />
          ) : variant === 1 ? (
            <path d="M-12 -12 C-10 -24 6 -27 14 -18 C8 -19 2 -18 -2 -14 Z" fill={INK} />
          ) : (
            <path d="M-3 -16 C-2 -24 5 -26 8 -22 C4 -21 2 -19 2 -15 Z" fill={INK} />
          )
        ) : variant === 0 ? (
          <path d="M-2 -21 C2 -26 9 -25 10 -19 C6 -21 3 -20 -2 -21 Z" fill={INK} />
        ) : variant === 1 ? (
          <path d="M-17 -4 C-15 -18 15 -18 17 -4 C9 -12 -9 -12 -17 -4 Z" fill={INK} />
        ) : null}
        <g className="face">
          <ellipse cx={-6.6} cy={-0.5} rx={4.3} ry={5.1} fill="#ffffff" />
          <ellipse cx={6.6} cy={-0.5} rx={4.3} ry={5.1} fill="#ffffff" />
          <circle cx={-5.6} cy={0.4} r={2.3} fill={INK} />
          <circle cx={7.6} cy={0.4} r={2.3} fill={INK} />
          <ellipse cx={-11} cy={7} rx={3} ry={1.7} fill="#ff8f86" opacity={0.55} />
          <ellipse cx={11} cy={7} rx={3} ry={1.7} fill="#ff8f86" opacity={0.55} />
        </g>
      </g>
    </>
  );
}

function StudentFrontFigure({ student, crest }: { student: Student; crest: string }) {
  const h = hashAvatarId(student.id);
  const isGirl = (h & 1) === 1;
  const variant = (h >>> 1) % 3;

  return (
    <>
      <g className="arm">
        <path d="M-14 16 C-20 4 -23 -10 -22 -27" fill="none" stroke={UNI_ARM} strokeWidth={8} strokeLinecap="round" />
        <path d="M-16 12 C-20.8 3 -23.3 -10 -22.6 -24" fill="none" stroke={UNI_LINE} strokeWidth={1.5} strokeLinecap="round" />
        <circle cx={-22} cy={-33} r={5.6} fill={INK} />
      </g>
      <g className="uni">
        <path d="M-22 44 C-23 24 -14 12 0 12 C14 12 23 24 22 44 Z" fill={UNI_ARM} />
        <path d="M-17.6 44 C-18.4 28 -11.2 18.4 0 18.4 C11.2 18.4 18.4 28 17.6 44 Z" fill={UNI_BODY} />
        <path
          d="M-17.6 44 C-18 33 -15.6 25 -9.5 21 M17.6 44 C18 33 15.6 25 9.5 21"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path d="M0 20 L0 44" fill="none" stroke={UNI_LINE} strokeOpacity={0.5} strokeWidth={1.1} />
        <path d="M-10.6 14.4 L-0.45 20 L-6.8 24.6 Z M10.6 14.4 L0.45 20 L6.8 24.6 Z" fill={UNI_LINE} />
        <circle cx={7.6} cy={31.5} r={2.2} fill={crest} stroke={UNI_LINE} strokeWidth={0.8} />
      </g>
      <g className="head">
        {isGirl ? (
          variant === 0 ? (
            <>
              <ellipse cx={-17} cy={9} rx={6.2} ry={10} fill={INK} transform="rotate(28 -17 9)" />
              <ellipse cx={17} cy={9} rx={6.2} ry={10} fill={INK} transform="rotate(-28 17 9)" />
              <circle cx={-14.5} cy={1.5} r={2.6} fill={crest} />
              <circle cx={14.5} cy={1.5} r={2.6} fill={crest} />
            </>
          ) : variant === 1 ? (
            <path d="M-19 -2 C-21 10 -19 18 -13 20 L13 20 C19 18 21 10 19 -2 Z" fill={INK} />
          ) : (
            <>
              <circle cx={0} cy={-18} r={8.5} fill={INK} />
              <rect x={-6} y={-12.5} width={12} height={3.2} rx={1.6} fill={crest} />
            </>
          )
        ) : (
          <>
            <circle cx={-16.5} cy={2} r={4.4} fill={INK} />
            <circle cx={16.5} cy={2} r={4.4} fill={INK} />
          </>
        )}
        <circle cx={0} cy={0} r={17} fill={INK} />
        {isGirl ? (
          variant === 1 ? (
            <rect x={-15} y={-13} width={7} height={3.2} rx={1.6} fill={crest} transform="rotate(30 -11 -11)" />
          ) : null
        ) : variant === 0 ? (
          <path d="M-7 -14 L-5 -23 L-1 -16 L3 -25 L5 -15 L10 -21 L9 -12 Z" fill={INK} />
        ) : variant === 1 ? (
          <path d="M12 -12 C10 -24 -6 -27 -14 -18 C-8 -19 -2 -18 2 -14 Z" fill={INK} />
        ) : (
          <path d="M3 -16 C2 -24 -5 -26 -8 -22 C-4 -21 -2 -19 -2 -15 Z" fill={INK} />
        )}
        <ellipse cx={-6.6} cy={1} rx={4.3} ry={5.1} fill="#ffffff" />
        <ellipse cx={6.6} cy={1} rx={4.3} ry={5.1} fill="#ffffff" />
        <circle cx={-6.2} cy={2.2} r={2.3} fill={INK} />
        <circle cx={7} cy={2.2} r={2.3} fill={INK} />
        <ellipse cx={-11} cy={8.5} rx={3} ry={1.7} fill="#ff8f86" opacity={0.55} />
        <ellipse cx={11} cy={8.5} rx={3} ry={1.7} fill="#ff8f86" opacity={0.55} />
      </g>
    </>
  );
}

function TeacherFrontFigure() {
  return (
    <>
      <g className="t-arm">
        <path d="M30 44 C44 30 52 14 58 -4" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <circle cx={59} cy={-7} r={6.5} fill={INK} />
        <path d="M60 -8 L92 -56" fill="none" stroke="#c9a46c" strokeWidth={3} strokeLinecap="round" />
      </g>
      <path d="M-44 92 C-46 52 -30 26 0 26 C30 26 46 52 44 92 Z" fill={INK} />
      <path d="M0 29 C-5 26.5 -13 24.5 -17 27 C-17.5 34 -9 38.5 0 35 C9 38.5 17.5 34 17 27 C13 24.5 5 26.5 0 29 Z" fill="#ffffff" />
      <path d="M-8.5 34 L0 60 L8.5 34" fill="none" stroke="#ef5b4c" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={-7} y={57} width={14} height={18} rx={2.2} fill="#ffffff" />
      <rect x={-7} y={57} width={14} height={4.4} rx={2.2} fill="#ef5b4c" />
      <g className="t-head">
        <circle cx={3} cy={-29} r={12} fill={INK} />
        <path d="M-4 -33 C0 -40 10 -38 11 -30" fill="none" stroke="#3b3b3a" strokeWidth={1.6} strokeLinecap="round" />
        <circle cx={0} cy={0} r={23} fill={INK} />
        <path d="M-20 -10 C-14 -22 6 -26 18 -14" fill="none" stroke="#3b3b3a" strokeWidth={1.4} strokeLinecap="round" />
        <rect x={-5} y={-24.5} width={16} height={4.4} rx={2.2} fill="#ef5b4c" transform="rotate(-5 3 -22)" />
        <circle cx={-15.5} cy={-14.5} r={2.4} fill="#ffffff" opacity={0.9} />
        <circle cx={-12} cy={-17.5} r={2.4} fill="#ffffff" opacity={0.9} />
        <ellipse cx={-8.5} cy={1} rx={4.6} ry={5.4} fill="#ffffff" />
        <ellipse cx={8.5} cy={1} rx={4.6} ry={5.4} fill="#ffffff" />
        <circle cx={-8} cy={2.4} r={2.5} fill={INK} />
        <circle cx={9} cy={2.4} r={2.5} fill={INK} />
        <ellipse cx={-14} cy={10} rx={3.4} ry={2} fill="#ff8f86" opacity={0.5} />
        <ellipse cx={14} cy={10} rx={3.4} ry={2} fill="#ff8f86" opacity={0.5} />
      </g>
    </>
  );
}

function TeacherBackFigure() {
  return (
    <>
      <g className="t-arm">
        <path d="M30 44 C42 26 46 8 48 -12" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <circle cx={48} cy={-15} r={6.5} fill={INK} />
        <path d="M49 -18 L62 -72" fill="none" stroke="#c9a46c" strokeWidth={3} strokeLinecap="round" />
      </g>
      <path d="M-44 92 C-46 52 -30 26 0 26 C30 26 46 52 44 92 Z" fill={INK} />
      <path d="M-12 23 Q0 30 12 23 L12.5 28.5 Q0 35.5 -12.5 28.5 Z" fill="#ffffff" />
      <g className="t-head">
        <circle cx={0} cy={-26} r={12} fill={INK} />
        <circle cx={0} cy={0} r={23} fill={INK} />
        <rect x={-8} y={-17.5} width={16} height={4.4} rx={2.2} fill="#ef5b4c" />
      </g>
    </>
  );
}

function PottedPlant({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <ellipse cx={cx - 8} cy={cy + 10} rx={r + 4} ry={r * 0.5} fill="#000" fillOpacity={0.08} filter="url(#fxShadowS)" />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="#efe9df" stroke="#ddd4c5" strokeWidth={1} />
      <ellipse cx={cx - r * 0.35} cy={cy - r * 0.2} rx={r * 0.55} ry={r * 0.32} fill="#5fb276" transform={`rotate(-30 ${cx - r * 0.35} ${cy - r * 0.2})`} />
      <ellipse cx={cx + r * 0.38} cy={cy - r * 0.1} rx={r * 0.55} ry={r * 0.3} fill="#3f9a5e" transform={`rotate(25 ${cx + r * 0.38} ${cy - r * 0.1})`} />
      <ellipse cx={cx} cy={cy + r * 0.38} rx={r * 0.5} ry={r * 0.28} fill="#7cc48a" transform={`rotate(80 ${cx} ${cy + r * 0.38})`} />
      <ellipse cx={cx + r * 0.05} cy={cy - r * 0.45} rx={r * 0.42} ry={r * 0.26} fill="#8fd09c" transform={`rotate(-80 ${cx + r * 0.05} ${cy - r * 0.45})`} />
      <circle cx={cx} cy={cy} r={r * 0.14} fill="#2f7d4c" />
    </g>
  );
}

function Cabinet({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x - 10} y={y + 10} width={w + 4} height={h + 2} rx={4} fill="#000" fillOpacity={0.08} filter="url(#fxShadow)" />
      <rect x={x} y={y} width={w} height={h} rx={3} fill="#ffffff" stroke="#e1e1df" strokeWidth={0.8} />
    </g>
  );
}

function ShelfV({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const count = Math.max(1, Math.floor((h - 12) / 9));
  return (
    <g>
      <Cabinet x={x} y={y} w={w} h={h} />
      {Array.from({ length: count }).map((_, m) => {
        const len = Math.min(w - 10, 14 + (hashAvatarId(`v${x}-${y}-${m}`) % Math.max(4, w - 18)));
        const fill = SHELF_COLORS[(m * 7 + Math.round(x)) % SHELF_COLORS.length] ?? "#2f7ff0";
        return (
          <rect
            key={`sv-${m}`}
            x={x + 5}
            y={y + 6 + m * 9}
            width={len}
            height={6}
            rx={1}
            fill={fill}
            opacity={m % 3 === 0 ? 0.9 : 0.55}
          />
        );
      })}
    </g>
  );
}

function ShelfH({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const count = Math.max(1, Math.floor((w - 12) / 9));
  return (
    <g>
      <Cabinet x={x} y={y} w={w} h={h} />
      {Array.from({ length: count }).map((_, m) => {
        const len = Math.min(h - 10, 12 + (hashAvatarId(`h${x}-${y}-${m}`) % Math.max(4, h - 16)));
        const fill = SHELF_COLORS[(m * 5 + Math.round(y)) % SHELF_COLORS.length] ?? "#e5483b";
        return (
          <rect
            key={`sh-${m}`}
            x={x + 6 + m * 9}
            y={y + 5}
            width={6}
            height={len}
            rx={1}
            fill={fill}
            opacity={m % 3 === 1 ? 0.9 : 0.55}
          />
        );
      })}
    </g>
  );
}

function AnalogClock({ cx, cy }: { cx: number; cy: number }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  const hourAngle = hours * 30 + minutes * 0.5;
  const minuteAngle = minutes * 6;

  return (
    <g>
      <circle cx={cx + 2} cy={cy + 4} r={23} fill="#000" fillOpacity={0.08} filter="url(#fxShadowS)" />
      <circle cx={cx} cy={cy} r={23} fill="#ffffff" stroke="#dadad8" strokeWidth={2.5} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        const inner = i % 3 === 0 ? 13.5 : 15;
        return (
          <line
            key={`tick-${i}`}
            x1={cx + Math.sin(a) * 17}
            y1={cy - Math.cos(a) * 17}
            x2={cx + Math.sin(a) * inner}
            y2={cy - Math.cos(a) * inner}
            stroke="#9a9a98"
            strokeWidth={i % 3 === 0 ? 1.6 : 1}
          />
        );
      })}
      <line
        x1={cx}
        y1={cy}
        x2={cx}
        y2={cy - 9}
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        transform={`rotate(${hourAngle} ${cx} ${cy})`}
      />
      <line
        x1={cx}
        y1={cy}
        x2={cx}
        y2={cy - 14}
        stroke={INK}
        strokeWidth={1.6}
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} ${cx} ${cy})`}
      />
      <circle cx={cx} cy={cy} r={2} fill="#e5483b" />
    </g>
  );
}

function WallBoard({
  x,
  y,
  w,
  title,
  accent,
  rows,
  emptyLabel,
  onClick,
}: {
  x: number;
  y: number;
  w: number;
  title: string;
  accent: string;
  rows: ReadonlyArray<{ label: string; value: string; dotColor?: string }>;
  emptyLabel: string;
  onClick?: () => void;
}) {
  const h = 112;
  return (
    <g
      className="wall-board"
      data-clickable={onClick ? "true" : "false"}
      onClick={onClick}
    >
      <rect x={x + 3} y={y + 5} width={w} height={h} rx={6} fill="#000" fillOpacity={0.09} filter="url(#fxShadowS)" />
      <rect x={x} y={y} width={w} height={h} rx={6} fill="#ffffff" stroke="#e3e3e1" strokeWidth={0.8} />
      <rect x={x} y={y} width={w} height={4} rx={2} fill={accent} />
      <text x={x + 14} y={y + 26} fontSize={12.5} fontWeight={700} fill="#2a2a29">
        {title}
      </text>
      {rows.length === 0 ? (
        <text x={x + 14} y={y + 56} fontSize={11} fill="#a8a8a5">
          {emptyLabel}
        </text>
      ) : (
        rows.slice(0, 3).map((row, idx) => {
          const yy = y + 40 + idx * 23;
          return (
            <g key={`${title}-${row.label}-${idx}`}>
              <rect x={x + 10} y={yy} width={w - 20} height={19} rx={9.5} fill="#f5f5f4" />
              <circle cx={x + 21} cy={yy + 9.5} r={5} fill={row.dotColor ?? (idx === 0 ? accent : "#d4d4d0")} />
              <text x={x + 32} y={yy + 13.5} fontSize={11} fontWeight={600} fill="#2a2a29">
                {row.label.slice(0, 14)}
              </text>
              <text x={x + w - 16} y={yy + 13.5} fontSize={10.5} fontWeight={600} fill="#8b8a85" textAnchor="end">
                {row.value}
              </text>
            </g>
          );
        })
      )}
    </g>
  );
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
  const L = computeLayout(classroom.rows, classroom.cols, teacherView);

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

  // Room zone coordinates
  const lx0 = L.WT + 8;
  const lx1 = L.gx0 - 54;
  const zl = lx1 - lx0;
  const rx0 = L.gx1 + 54;
  const rx1 = L.W - L.WT - 8;
  const zr = rx1 - rx0;
  const y0 = L.row0 - 6;
  const y1 = L.H - L.WT - 64;
  const zh = y1 - y0;

  // Front wall measurements
  const BW = Math.min(800, L.gridW + 40);
  const BH = 106;
  const bx = (L.W - BW) / 2;
  const by = 28;
  const SW = 292;
  const panelW = (BW - SW - 16) / 2;
  const sx = bx + panelW + 8;
  const segL = bx - 6;
  const segR = L.W - (bx + BW + 6);

  // Lockers along back wall
  const lockCount = Math.max(4, Math.floor((L.W - 2 * L.WT - 340) / 58));
  const lockX0 = (L.W - lockCount * 58) / 2 + 2;
  const lockY = L.H - L.WT - 40;

  // Windows on right wall
  const nWin = Math.max(3, L.rows - 1);
  const winSpan = (L.H - L.FRONT - 140) / nWin;

  // Reading nook coordinates
  const bandA = Math.min(250, zh * 0.52);
  const rgW = Math.min(zl - 64, 210);
  const rgH = Math.min(bandA - 62, 168);
  const rgX = lx0 + 52;
  const rgY = y0 + 52;
  const tcx = rgX + rgW / 2;
  const tcy = rgY + rgH / 2;

  // STEM showcase shelf
  const stemY = y0 + bandA + 10;
  const stemH = Math.min(130, zh * 0.25);

  // Supply corner
  const supY = Math.max(stemY + stemH + 34, y1 - 92);

  // Right: subject trays & aquarium
  const traySubs = lang === "zh" ? ["科学", "数学", "语文", "历史", "STEM"] : ["Sci", "Math", "ELA", "Hist", "STEM"];
  const trayW = Math.min(zr - 58, 210);
  const trayX = rx0 + Math.max(0, (zr - 52 - trayW) / 2);
  const cabW = 46;
  const cabX = rx1 - cabW;
  const cabY = y0 + 8;
  const cabH = Math.min(zh * 0.54, 290);
  const tankY = cabY + 86;
  const tankH = Math.min(92, cabH * 0.36);
  const eqY = cabY + cabH + 22;
  const gTableY = Math.min(y1 - 80, eqY + 96);
  const gTableCx = rx0 + (zr - 20) / 2;

  // Podium
  const px = (L.W - L.pw) / 2;
  const ph = L.PLAT - 8;
  const py = teacherView ? L.H - L.WT - ph : L.FRONT;
  const lw = 240;
  const lx = (L.W - lw) / 2;
  const ly = teacherView ? L.lecY : py + 12;

  // Board copy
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

  const svgStyle =
    zoomScale === null
      ? { width: "100%", height: "100%", maxWidth: L.W, maxHeight: "100%" }
      : { width: Math.round(L.W * zoomScale), height: Math.round(L.H * zoomScale) };

  const roomElements = (
    <g>
      {/* Floor & tile pattern */}
      <rect x={L.WT} y={L.FRONT} width={L.W - 2 * L.WT} height={L.H - L.FRONT - L.WT} fill="url(#gFloor)" />
      <rect x={L.WT} y={L.FRONT} width={L.W - 2 * L.WT} height={L.H - L.FRONT - L.WT} fill="url(#pTiles)" />

      {/* Sunbeams from right windows */}
      <g filter="url(#fxLight)">
        {Array.from({ length: nWin }).map((_, i) => {
          const y1w = L.FRONT + 100 + i * winSpan;
          const y2w = y1w + winSpan * 0.6;
          const xw = L.W - L.WT;
          return (
            <polygon
              key={`sun-${i}`}
              points={`${xw},${y1w} ${xw},${y2w} ${xw - 290},${y2w + 110} ${xw - 290},${y1w + 110}`}
              fill="#ffffff"
              fillOpacity={0.78}
            />
          );
        })}
      </g>

      {/* Ambient occlusion along walls */}
      <rect x={L.WT} y={L.FRONT} width={L.W - 2 * L.WT} height={26} fill="url(#gWallAO)" />
      <rect x={L.WT} y={L.FRONT} width={22} height={L.H - L.FRONT - L.WT} fill="url(#gWallAOx)" />
      <rect x={L.W - L.WT - 22} y={L.FRONT} width={22} height={L.H - L.FRONT - L.WT} fill="url(#gWallAOxr)" />

      {/* Outer perimeter walls */}
      <rect x={0} y={L.FRONT - 2} width={L.WT} height={L.H - L.FRONT + 2} fill="#fcfcfb" />
      <rect x={L.WT - 1} y={L.FRONT} width={1} height={L.H - L.FRONT - L.WT} fill="#e2e2e0" />
      <rect x={L.W - L.WT} y={L.FRONT - 2} width={L.WT} height={L.H - L.FRONT + 2} fill="#fcfcfb" />
      <rect x={L.W - L.WT} y={L.FRONT} width={1} height={L.H - L.FRONT - L.WT} fill="#e2e2e0" />
      <rect x={0} y={L.H - L.WT} width={L.W} height={L.WT} fill="#fcfcfb" />
      <rect x={L.WT} y={L.H - L.WT} width={L.W - 2 * L.WT} height={1} fill="#e2e2e0" />

      {/* Right glass windows */}
      {Array.from({ length: nWin }).map((_, i) => {
        const wy = L.FRONT + 100 + i * winSpan;
        return (
          <g key={`win-${i}`}>
            <rect x={L.W - L.WT + 3} y={wy} width={L.WT - 6} height={winSpan * 0.6} rx={1} fill="url(#gGlass)" stroke="#c9dcf1" strokeWidth={0.8} />
            <rect x={L.W - L.WT + 3} y={wy + winSpan * 0.3 - 1} width={L.WT - 6} height={2} fill="#c9dcf1" />
          </g>
        );
      })}

      {/* Left doors + floor mats */}
      {[L.FRONT + 10, L.H - L.WT - 150].map((dy, idx) => (
        <g key={`door-${idx}`}>
          <rect x={0} y={dy} width={L.WT} height={70} fill="#f0f0ee" />
          <rect x={0} y={dy} width={L.WT} height={2} fill="#d9d9d7" />
          <rect x={0} y={dy + 68} width={L.WT} height={2} fill="#d9d9d7" />
          <rect x={L.WT + 6} y={dy + 12} width={26} height={46} rx={4} fill="#e9e9e6" stroke="#dededb" strokeWidth={0.8} />
          <rect x={L.WT + 10} y={dy + 16} width={18} height={38} rx={2} fill="none" stroke="#dcdcd9" strokeWidth={0.8} strokeDasharray="2 2" />
        </g>
      ))}

      {/* Back wall student cubbies */}
      <polygon
        points={`${lockX0 + lockCount * 58},${lockY} ${lockX0},${lockY} ${lockX0 - 26},${lockY + 26} ${lockX0 + lockCount * 58 - 26},${lockY + 26}`}
        fill="#000"
        fillOpacity={0.05}
        filter="url(#fxShadow)"
      />
      {Array.from({ length: lockCount }).map((_, k) => {
        const kx = lockX0 + k * 58;
        const tagColors = ["#f3d9d6", "#dbe7f6", "#f6ecc9", "#dcefe9"] as const;
        return (
          <g key={`lock-${k}`}>
            <rect x={kx} y={lockY} width={54} height={38} rx={3} fill="#ffffff" stroke="#e1e1df" strokeWidth={0.8} />
            <rect x={kx + 21} y={lockY + 8} width={12} height={3} rx={1.5} fill="#d6d6d4" />
            <rect x={kx + 6} y={lockY + 26} width={10} height={6} rx={1} fill={tagColors[k % 4] ?? "#dbe7f6"} />
          </g>
        );
      })}

      {/* Water dispenser + front corner plant */}
      <rect x={L.W - L.WT - 98} y={L.FRONT + 28} width={34} height={34} rx={4} fill="#000" fillOpacity={0.08} filter="url(#fxShadowS)" />
      <rect x={L.W - L.WT - 92} y={L.FRONT + 22} width={32} height={32} rx={4} fill="#ffffff" stroke="#dededc" strokeWidth={0.8} />
      <circle cx={L.W - L.WT - 76} cy={L.FRONT + 38} r={11} fill="#cfe3f7" stroke="#a9c9ec" strokeWidth={1} />
      <circle cx={L.W - L.WT - 76} cy={L.FRONT + 38} r={4.5} fill="#2f7ff0" opacity={0.85} />
      <PottedPlant cx={L.W - L.WT - 40} cy={L.FRONT + 46} r={20} />

      {/* LEFT: Reading Nook */}
      <ShelfV x={lx0} y={y0} w={40} h={Math.max(120, bandA - 12)} />
      <ShelfH x={lx0 + 50} y={y0} w={Math.min(zl - 56, 200)} h={38} />
      <rect x={rgX} y={rgY} width={rgW} height={rgH} rx={26} fill="#f3f1ed" stroke="#e6e1d8" strokeWidth={1} />
      <rect x={rgX + 8} y={rgY + 8} width={rgW - 16} height={rgH - 16} rx={20} fill="none" stroke="#e6e1d8" strokeWidth={1} strokeDasharray="3 5" />
      {/* 4 beanbag cushions */}
      {[
        { dx: -56, dy: -36, fill: "#dbe7f6", stroke: "#b9cfec" },
        { dx: 56, dy: -34, fill: "#f6ecc9", stroke: "#e6d394" },
        { dx: -50, dy: 40, fill: "#f3d9d6", stroke: "#e3b6b0" },
        { dx: 52, dy: 38, fill: "#dcefe9", stroke: "#a9d5c5" },
      ].map((bag, idx) => (
        <g key={`bag-${idx}`}>
          <ellipse cx={tcx + bag.dx - 6} cy={tcy + bag.dy + 8} rx={19} ry={15} fill="#000" fillOpacity={0.07} filter="url(#fxShadowS)" />
          <ellipse cx={tcx + bag.dx} cy={tcy + bag.dy} rx={18} ry={15} fill={bag.fill} stroke={bag.stroke} strokeWidth={1} />
          <ellipse cx={tcx + bag.dx - 3} cy={tcy + bag.dy - 4} rx={8} ry={5} fill="#ffffff" opacity={0.5} />
        </g>
      ))}
      <circle cx={tcx - 7} cy={tcy + 9} r={26} fill="#000" fillOpacity={0.08} filter="url(#fxShadow)" />
      <circle cx={tcx} cy={tcy} r={25} fill="#ffffff" stroke="#e0e0de" strokeWidth={0.9} />
      <g transform={`rotate(-12 ${tcx - 4} ${tcy})`}>
        <rect x={tcx - 16} y={tcy - 8} width={22} height={16} rx={1.5} fill="#ffffff" stroke="#d8d8d5" strokeWidth={0.8} />
        <line x1={tcx - 5} y1={tcy - 7} x2={tcx - 5} y2={tcy + 7} stroke="#d6d6d3" strokeWidth={0.8} />
      </g>
      <circle cx={tcx + 11} cy={tcy + 9} r={5} fill="#fff" stroke="#d7d7d5" strokeWidth={1} />
      <circle cx={tcx + 11} cy={tcy + 9} r={3.2} fill="#8a5a3c" />
      <text x={rgX + rgW / 2} y={rgY + rgH + 17} className="zone-lbl" textAnchor="middle">
        {t("READING NOOK", "图书角")}
      </text>

      {/* LEFT MID: STEM & Trophies Shelf */}
      <Cabinet x={lx0} y={stemY} w={40} h={stemH} />
      <circle cx={lx0 + 20} cy={stemY + 22} r={10.5} fill="#cfe3f7" stroke="#8fb7e6" strokeWidth={1} />
      <path d={`M${lx0 + 13} ${stemY + 18} q5 -4 8 1 q3 5 7 1`} fill="none" stroke="#5fb276" strokeWidth={2} strokeLinecap="round" />
      {[0, 1].map((idx) => (
        <g key={`tr-${idx}`}>
          <circle cx={lx0 + 20} cy={stemY + 54 + idx * 30} r={8.5} fill="#f6d37a" stroke="#d9ad3c" strokeWidth={1} />
          <circle cx={lx0 + 20} cy={stemY + 54 + idx * 30} r={3.6} fill="#e9bd4f" />
        </g>
      ))}
      <Cabinet x={lx0 + 54} y={stemY + 8} w={144} h={52} />
      {[0, 1, 2].map((cq) => (
        <g key={`cert-${cq}`}>
          <rect x={lx0 + 62 + cq * 45} y={stemY + 14} width={36} height={40} rx={2} fill="#fff7f0" stroke="#e8b9a3" strokeWidth={1.1} />
          <rect x={lx0 + 68 + cq * 45} y={stemY + 22} width={24} height={3} rx={1} fill="#e5483b" opacity={0.8} />
          <circle cx={lx0 + 80 + cq * 45} cy={stemY + 42} r={4.6} fill="#f2c14e" />
        </g>
      ))}
      <text x={lx0 + 126} y={stemY + 76} className="zone-lbl" textAnchor="middle">
        {t("SHOWCASE", "荣誉展示")}
      </text>

      {/* LEFT LOW: Supply Bins & Plant */}
      <circle cx={lx0 + 18} cy={supY + 10} r={13} fill="#e9e9e7" stroke="#d4d4d2" strokeWidth={1} />
      <circle cx={lx0 + 18} cy={supY + 10} r={9} fill="#d9d9d7" />
      <circle cx={lx0 + 48} cy={supY + 10} r={13} fill="#dbe7f6" stroke="#a9c3e6" strokeWidth={1} />
      <circle cx={lx0 + 48} cy={supY + 10} r={9} fill="#c6d9f2" />
      <PottedPlant cx={lx0 + 112} cy={supY + 16} r={22} />
      <text x={lx0 + 54} y={supY + 46} className="zone-lbl" textAnchor="middle">
        {t("SUPPLIES", "学具角")}
      </text>

      {/* RIGHT TOP: Subject Paper Trays */}
      <Cabinet x={trayX} y={y0} w={trayW} h={62} />
      {traySubs.map((sub, i) => {
        const cellW = (trayW - 12) / traySubs.length;
        const cx2 = trayX + 6 + i * cellW;
        const paperColors = ["#dbe7f6", "#f6ecc9", "#f3d9d6", "#dfeee1"] as const;
        return (
          <g key={sub}>
            <rect x={cx2 + 2} y={y0 + 6} width={cellW - 4} height={50} rx={2} fill="#f4f4f3" />
            <rect x={cx2 + 6} y={y0 + 12} width={cellW - 12} height={22} rx={1.5} fill={paperColors[i % 4] ?? "#dbe7f6"} stroke="#d3d3d0" strokeWidth={0.6} />
            <text x={cx2 + cellW / 2} y={y0 + 50} fontSize={9} fill="#8b8a85" textAnchor="middle">
              {sub}
            </text>
          </g>
        );
      })}
      <text x={trayX + trayW / 2} y={y0 + 80} className="zone-lbl" textAnchor="middle">
        {t("SUBJECT TRAYS", "学科收纳")}
      </text>

      {/* RIGHT MID: Science Corner & Aquarium */}
      <Cabinet x={cabX} y={cabY} w={cabW} h={cabH} />
      <rect x={cabX + 8} y={cabY + 10} width={30} height={38} rx={2} fill="#ffffff" stroke="#d8d8d5" strokeWidth={0.8} />
      <rect x={cabX + 17} y={cabY + 7} width={12} height={5} rx={2} fill="#9a9ea2" />
      <rect x={cabX + 12} y={cabY + 19} width={22} height={1.6} rx={0.8} fill="#d5d5d3" />
      <rect x={cabX + 12} y={cabY + 25} width={18} height={1.6} rx={0.8} fill="#d5d5d3" />
      <path d={`M${cabX + 13} ${cabY + 38} l4 3 l7 -7`} fill="none" stroke="#5fb276" strokeWidth={1.6} strokeLinecap="round" />
      {/* Aquarium */}
      <rect x={cabX + 5} y={tankY} width={cabW - 10} height={tankH} rx={3} fill="#d7ebfb" stroke="#9cc6ec" strokeWidth={1.2} />
      <rect x={cabX + 8} y={tankY + 3} width={cabW - 16} height={tankH - 6} rx={2} fill="#bfe0f8" opacity={0.85} />
      <path d={`M${cabX + 13} ${tankY + tankH - 4} q3 -16 -1 -26 M${cabX + 31} ${tankY + tankH - 4} q-3 -12 2 -20`} fill="none" stroke="#4fa968" strokeWidth={2} strokeLinecap="round" />
      {[
        { rx: 0.34, ry: 0.28, c: "#f28c38" },
        { rx: 0.64, ry: 0.56, c: "#e5483b" },
        { rx: 0.4, ry: 0.78, c: "#f2b01e" },
      ].map((fish, idx) => {
        const fx = cabX + 6 + (cabW - 12) * fish.rx;
        const fy = tankY + tankH * fish.ry;
        return (
          <g key={`fish-${idx}`}>
            <ellipse cx={fx} cy={fy} rx={4.5} ry={2.6} fill={fish.c} />
            <path d={`M${fx + 4} ${fy} l4 -3 v6 z`} fill={fish.c} />
            <circle cx={fx - 2.2} cy={fy - 0.6} r={0.7} fill={INK} />
          </g>
        );
      })}
      {[0, 1].map((pz) => (
        <g key={`succ-${pz}`}>
          <circle cx={cabX + cabW / 2} cy={tankY + tankH + 26 + pz * 32} r={10} fill="#efe9df" stroke="#ddd4c5" strokeWidth={0.9} />
          <circle cx={cabX + cabW / 2} cy={tankY + tankH + 26 + pz * 32} r={6} fill={pz === 0 ? "#7cc48a" : "#5fb276"} />
        </g>
      ))}
      <PottedPlant cx={cabX - 42} cy={tankY + tankH / 2} r={26} />
      <text x={cabX - 42} y={tankY + tankH + 56} className="zone-lbl" textAnchor="middle">
        {t("SCIENCE CORNER", "生物角")}
      </text>

      {/* RIGHT: Activity Bin */}
      <Cabinet x={rx1 - 74} y={eqY} w={68} h={50} />
      <rect x={rx1 - 70} y={eqY + 4} width={60} height={42} rx={3} fill="#f1f1ef" />
      <circle cx={rx1 - 54} cy={eqY + 22} r={11} fill="#f08a3c" stroke="#c96a24" strokeWidth={1} />
      <circle cx={rx1 - 28} cy={eqY + 26} r={10} fill="#ffffff" stroke="#cfcfcc" strokeWidth={1} />
      <text x={rx1 - 40} y={eqY + 68} className="zone-lbl" textAnchor="middle">
        {t("ACTIVITY BIN", "器材筐")}
      </text>

      {/* RIGHT LOW: Group Discussion Table */}
      <rect x={gTableCx - 74} y={gTableY - 40} width={148} height={90} rx={22} fill="#f1f4f8" stroke="#dfe5ee" strokeWidth={1} />
      <circle cx={gTableCx - 6} cy={gTableY + 8} r={22} fill="#000" fillOpacity={0.08} filter="url(#fxShadow)" />
      <circle cx={gTableCx} cy={gTableY} r={21} fill="#ffffff" stroke="#e0e0de" strokeWidth={0.9} />
      <circle cx={gTableCx - 6} cy={gTableY - 4} r={4} fill="#fff" stroke="#d7d7d5" strokeWidth={1} />
      <circle cx={gTableCx + 7} cy={gTableY + 4} r={4} fill="#fff" stroke="#d7d7d5" strokeWidth={1} />
      {[-1, 1].map((dx) => (
        <rect
          key={`gch-${dx}`}
          x={gTableCx + dx * 42 - 13}
          y={gTableY - 13}
          width={26}
          height={26}
          rx={7}
          fill="#ffffff"
          stroke="#dcdcda"
          strokeWidth={0.9}
        />
      ))}
      <text x={gTableCx} y={gTableY + 42} className="zone-lbl" textAnchor="middle">
        {t("GROUP TABLE", "讨论角")}
      </text>
    </g>
  );

  return (
    <svg
      className="scene-svg"
      viewBox={`0 0 ${L.W} ${L.H}`}
      style={svgStyle}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={t(`Classroom seating chart for ${classroom.name}`, `${classroom.name} 拟物教室座位图`)}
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

      {/* Room Shell (flipped 180° in Teacher View) */}
      {teacherView ? (
        <g transform={`rotate(180 ${L.W / 2} ${L.C2 / 2})`}>{roomElements}</g>
      ) : (
        roomElements
      )}

      {/* Front Wall (or Chalk Backboard in Teacher View) */}
      <g>
        <rect x={0} y={0} width={L.W} height={L.FRONT} fill="url(#gWall)" />
        <rect x={0} y={0} width={L.W} height={10} fill="#ffffff" />
        <rect x={0} y={10} width={L.W} height={1} fill="#e4e4e2" />
        <rect x={0} y={L.FRONT - 8} width={L.W} height={8} fill="#e6e6e4" />
        <rect x={0} y={L.FRONT - 8} width={L.W} height={1} fill="#dcdcda" />

        {/* Blackboard outer frame + shadow */}
        <rect x={bx - 4} y={by + 4} width={BW + 8} height={BH + 10} rx={6} fill="#000" fillOpacity={0.1} filter="url(#fxShadowS)" />
        <rect x={bx - 6} y={by - 6} width={BW + 12} height={BH + 12} rx={5} fill="#dcdddf" />
        <rect x={bx - 6} y={by - 6} width={BW + 12} height={2} rx={1} fill="#eeeeef" />

        {teacherView ? (
          <>
            <rect x={bx} y={by} width={BW} height={BH} rx={2} fill="url(#gChalk)" />
            <line x1={bx + panelW + 4} y1={by + 12} x2={bx + panelW + 4} y2={by + BH - 12} stroke="#f1f1ec" strokeOpacity={0.28} strokeWidth={1.2} strokeDasharray="3 6" />
            <line x1={bx + BW - panelW - 4} y1={by + 12} x2={bx + BW - panelW - 4} y2={by + BH - 12} stroke="#f1f1ec" strokeOpacity={0.28} strokeWidth={1.2} strokeDasharray="3 6" />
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

        {/* Left Chalkboard: Today's Plan */}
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

        {/* Center Smart Screen */}
        <g
          className={teacherView ? undefined : "cursor-pointer"}
          textAnchor="middle"
          onClick={teacherView ? undefined : onLaunchGame}
        >
          <text x={sx + SW / 2} y={by + 25} fontSize={12} fontWeight={600} fill={teacherView ? "#f6c3d0" : "#dbeafe"} opacity={0.92}>
            {classroom.name}
          </text>
          {timerDisplay !== null ? (
            <text x={sx + SW / 2} y={by + 74} fontSize={38} fontWeight={800} fill={teacherView ? "#ffd76e" : "#ffffff"} letterSpacing="1">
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

        {/* Right Chalkboard: Class Norms */}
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

        {/* Chalk Tray */}
        <rect x={bx - 4} y={by + BH + 6} width={BW + 8} height={6} rx={2} fill="#d3d4d6" />
        <rect x={bx + 40} y={by + BH + 6.8} width={16} height={3.4} rx={1.7} fill="#fbfbfb" />
        <rect x={bx + 62} y={by + BH + 6.8} width={12} height={3.4} rx={1.7} fill="#f6c9cf" />
        <rect x={bx + 80} y={by + BH + 6.8} width={13} height={3.4} rx={1.7} fill="#f4e3a1" />
        <rect x={bx + BW - 80} y={by + BH + 4.5} width={30} height={6.5} rx={1.5} fill="#6b6f73" />

        {/* Left Wall Board: Team Positive Highlights (no individual ranking!) */}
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
            {/* Pinned poster */}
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

        {/* Right Wall: Live Clock & Next Game Board */}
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

        {/* Homework tray on podium left (Student View) */}
        {!teacherView ? (
          <g>
            <rect x={px + 52} y={py + 32} width={70} height={46} rx={6} fill="#000" fillOpacity={0.07} filter="url(#fxShadowS)" />
            <rect x={px + 60} y={py + 22} width={70} height={46} rx={5} fill="#ffffff" stroke="#dcdcda" strokeWidth={0.9} />
            <rect x={px + 65} y={py + 27} width={60} height={36} rx={3} fill="#f1f1ef" />
            <rect x={px + 69} y={py + 31} width={24} height={28} rx={1.5} fill="#dbe7f6" stroke="#9fbde3" strokeWidth={0.7} transform={`rotate(-6 ${px + 81} ${py + 45})`} />
            <rect x={px + 92} y={py + 30} width={24} height={28} rx={1.5} fill="#f6ecc9" stroke="#e2c66e" strokeWidth={0.7} transform={`rotate(5 ${px + 104} ${py + 44})`} />
            <rect x={px + 80} y={py + 33} width={24} height={28} rx={1.5} fill="#ffffff" stroke="#d5d5d3" strokeWidth={0.7} />
          </g>
        ) : null}

        {/* Teacher standing behind podium (front in Student View) */}
        {!teacherView ? (
          <g className={`teacher${isSpotlighting ? " point" : ""}`} transform={`translate(${L.W / 2 - 34},${ly - 52}) scale(1.18)`}>
            <TeacherFrontFigure />
          </g>
        ) : null}

        {/* Podium Lectern Desk */}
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
        {/* Laptop, notebooks, mug, chalk box on lectern */}
        <rect x={lx + 156} y={ly + 7} width={60} height={33} rx={3} fill={teacherView ? "#2b2f36" : "#e4e5e7"} stroke="#d1d2d4" strokeWidth={0.8} />
        {teacherView ? (
          <rect x={lx + 159} y={ly + 10} width={54} height={24} rx={1.5} fill="url(#gScreen)" />
        ) : (
          <circle cx={lx + 186} cy={ly + 23} r={4} fill="#cfd0d3" />
        )}
        <rect x={lx + 16} y={ly + 12} width={30} height={26} rx={1.5} fill="#dbe7f6" stroke="#9fbde3" strokeWidth={0.8} transform={`rotate(-4 ${lx + 31} ${ly + 25})`} />
        <rect x={lx + 20} y={ly + 9} width={30} height={26} rx={1.5} fill="#efe4d1" stroke="#cdb894" strokeWidth={0.8} />
        <rect x={lx + 24} y={ly + 6} width={30} height={26} rx={1.5} fill="#f2dada" stroke="#dfa9a9" strokeWidth={0.8} transform={`rotate(3 ${lx + 39} ${ly + 19})`} />
        <circle cx={lx + 132} cy={ly + 26} r={8.5} fill="#ffffff" stroke="#d7d7d5" strokeWidth={1} />
        <circle cx={lx + 132} cy={ly + 26} r={6} fill="#8a5a3c" />
        <rect x={lx + 70} y={ly + 18} width={22} height={15} rx={1.5} fill="#ffffff" stroke="#d7d7d5" strokeWidth={0.8} />
        <rect x={lx + 73} y={ly + 21} width={3} height={9} rx={1} fill="#f1f1ec" />
        <rect x={lx + 78} y={ly + 21} width={3} height={9} rx={1} fill="#f6c9cf" />
        <rect x={lx + 83} y={ly + 21} width={3} height={9} rx={1} fill="#f4e3a1" />
      </g>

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
          const student = occupantId !== undefined ? studentById.get(occupantId) ?? null : null;
          const starCount = student !== null ? classroom.stars[student.id] ?? 0 : 0;
          const isSelected = student !== null && selectedStudentId === student.id;
          const isSpotlighted = student !== null && spotlightId === student.id;
          const isSwapFrom = swapFromKey === key;
          const isHandUp =
            student !== null && (handRaisedIds.includes(student.id) || (isSpotlighted && !isSpotlighting));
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
              <DeskProps x={p.x} y={p.y} width={L.DW} seed={hashAvatarId(`${key}-${student?.id ?? "empty"}`)} />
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
                  {/* Chair back behind front-facing student */}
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
                  {/* Chair seat */}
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
                  {/* Chair back */}
                  <rect x={p.cx - 20} y={p.cy + 50} width={3.4} height={14} rx={1} fill="#cfd0d2" />
                  <rect x={p.cx + 16.6} y={p.cy + 50} width={3.4} height={14} rx={1} fill="#cfd0d2" />
                  <rect x={p.cx - 24} y={p.cy + 32} width={48} height={20} rx={6} fill="url(#gChair)" stroke="#dfdfdd" strokeWidth={0.8} />
                  <rect x={p.cx - 18} y={p.cy + 35} width={36} height={2.4} rx={1.2} fill="#ffffff" />
                </>
              )}

              {/* Subtle Seat Number */}
              {mode === "arrange" ? (
                <text x={p.x + 6} y={p.y + L.DD - 5} className="seatno">
                  {rowIdx + 1}-{colIdx + 1}
                </text>
              ) : null}

              {/* Positive Star Badge */}
              {showStars && student !== null && starCount > 0 ? (
                <g transform={`translate(${p.x + L.DW - badgeW - 2},${teacherView ? p.y + L.DD - 6 : p.y - 14})`}>
                  <rect x={0} y={0} width={badgeW} height={17} rx={8.5} fill="#059669" />
                  <text x={badgeW / 2} y={12} fontSize={10} fontWeight={700} fill="#ffffff" textAnchor="middle">
                    {badgeText}
                  </text>
                </g>
              ) : null}

              {/* Floating +1 ★ SVG Pop-ups */}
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

      {/* Teacher Back Figure in Teacher View */}
      {teacherView ? (
        <g className={`teacher${isSpotlighting ? " point" : ""}`} transform={`translate(${L.W / 2 - 40},${L.H - 106}) scale(1.18)`}>
          <TeacherBackFigure />
        </g>
      ) : null}
    </svg>
  );
}
