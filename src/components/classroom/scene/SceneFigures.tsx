import type { Student } from "../../../schemas/classroomSchema";
import { hashAvatarId } from "../../StudentAvatar";
import {
  BOOK_FILLS,
  BOOK_SPINES,
  INK,
  UNI_ARM,
  UNI_BODY,
  UNI_LINE,
  makeRng,
} from "./sceneConstants";

export function DeskProps({
  x,
  y,
  width,
  seed,
}: {
  x: number;
  y: number;
  width: number;
  seed: number;
}) {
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
            <g
              key={`bk-${idx}`}
              transform={`rotate(${ang.toFixed(1)} ${ox + 10} ${oy + 13})`}
            >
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
              <rect
                x={ox}
                y={oy}
                width={3}
                height={26}
                rx={1}
                fill={BOOK_SPINES[ci] ?? BOOK_SPINES[0]}
              />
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
        <rect
          x={bx}
          y={by}
          width={26}
          height={19}
          rx={1.5}
          fill="#ffffff"
          stroke="#dcdcda"
          strokeWidth={0.8}
        />
        <path
          d={`M${bx + 13} ${by + 1}V${by + 18}`}
          fill="none"
          stroke="#d6d6d3"
          strokeWidth={0.8}
        />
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
        <rect
          x={bx + 3}
          y={by + 3}
          width={10}
          height={1.6}
          rx={0.8}
          fill="#ffffff"
          opacity={0.6}
        />
      </g>
    );
  };

  const renderBottle = (bx: number, by: number) => {
    const caps = ["#2f7ff0", "#e5483b", "#14b0a6", "#f2b01e", "#171717"] as const;
    const cap = caps[Math.floor(rand() * caps.length)] ?? "#2f7ff0";
    return (
      <>
        <circle
          cx={bx}
          cy={by}
          r={6.2}
          fill="#eaf3fc"
          stroke="#bcd5ee"
          strokeWidth={0.9}
        />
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

export function StudentBackFigure({
  student,
  crest,
}: {
  student: Student;
  crest: string;
}) {
  const h = hashAvatarId(student.id);
  const isGirl = (h & 1) === 1;
  const variant = (h >>> 1) % 3;

  return (
    <>
      <g className="arm">
        <path
          d="M14 16 C20 4 23 -10 22 -27"
          fill="none"
          stroke={UNI_ARM}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d="M16 12 C20.8 3 23.3 -10 22.6 -24"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <circle cx={22} cy={-33} r={5.6} fill={INK} />
      </g>
      <g className="uni">
        <path
          d="M-22 44 C-23 24 -14 12 0 12 C14 12 23 24 22 44 Z"
          fill={UNI_ARM}
        />
        <path
          d="M-17.6 44 C-18.4 28 -11.2 18.4 0 18.4 C11.2 18.4 18.4 28 17.6 44 Z"
          fill={UNI_BODY}
        />
        <path
          d="M-17.6 44 C-18 33 -15.6 25 -9.5 21 M17.6 44 C18 33 15.6 25 9.5 21"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path
          d="M-11 14.6 Q0 20.4 11 14.6 L11.8 18.6 Q0 24.6 -11.8 18.6 Z"
          fill={UNI_LINE}
        />
      </g>
      <g className="head">
        {isGirl ? (
          variant === 0 ? (
            <>
              <ellipse
                cx={-17}
                cy={9}
                rx={6.2}
                ry={10}
                fill={INK}
                transform="rotate(28 -17 9)"
              />
              <ellipse
                cx={17}
                cy={9}
                rx={6.2}
                ry={10}
                fill={INK}
                transform="rotate(-28 17 9)"
              />
              <circle cx={-14.5} cy={1.5} r={2.6} fill={crest} />
              <circle cx={14.5} cy={1.5} r={2.6} fill={crest} />
            </>
          ) : variant === 1 ? (
            <>
              <path
                d="M-19 -2 C-21 10 -19 18 -13 20 L13 20 C19 18 21 10 19 -2 Z"
                fill={INK}
              />
              <rect
                x={8}
                y={-13}
                width={7}
                height={3.2}
                rx={1.6}
                fill={crest}
                transform="rotate(-30 11 -11)"
              />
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
            <path
              d="M-12 -12 C-10 -24 6 -27 14 -18 C8 -19 2 -18 -2 -14 Z"
              fill={INK}
            />
          ) : (
            <path
              d="M-3 -16 C-2 -24 5 -26 8 -22 C4 -21 2 -19 2 -15 Z"
              fill={INK}
            />
          )
        ) : variant === 0 ? (
          <path d="M-2 -21 C2 -26 9 -25 10 -19 C6 -21 3 -20 -2 -21 Z" fill={INK} />
        ) : variant === 1 ? (
          <path
            d="M-17 -4 C-15 -18 15 -18 17 -4 C9 -12 -9 -12 -17 -4 Z"
            fill={INK}
          />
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

export function StudentFrontFigure({
  student,
  crest,
}: {
  student: Student;
  crest: string;
}) {
  const h = hashAvatarId(student.id);
  const isGirl = (h & 1) === 1;
  const variant = (h >>> 1) % 3;

  return (
    <>
      <g className="arm">
        <path
          d="M-14 16 C-20 4 -23 -10 -22 -27"
          fill="none"
          stroke={UNI_ARM}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <path
          d="M-16 12 C-20.8 3 -23.3 -10 -22.6 -24"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        <circle cx={-22} cy={-33} r={5.6} fill={INK} />
      </g>
      <g className="uni">
        <path
          d="M-22 44 C-23 24 -14 12 0 12 C14 12 23 24 22 44 Z"
          fill={UNI_ARM}
        />
        <path
          d="M-17.6 44 C-18.4 28 -11.2 18.4 0 18.4 C11.2 18.4 18.4 28 17.6 44 Z"
          fill={UNI_BODY}
        />
        <path
          d="M-17.6 44 C-18 33 -15.6 25 -9.5 21 M17.6 44 C18 33 15.6 25 9.5 21"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <path
          d="M0 20 L0 44"
          fill="none"
          stroke={UNI_LINE}
          strokeOpacity={0.5}
          strokeWidth={1.1}
        />
        <path
          d="M-10.6 14.4 L-0.45 20 L-6.8 24.6 Z M10.6 14.4 L0.45 20 L6.8 24.6 Z"
          fill={UNI_LINE}
        />
        <circle
          cx={7.6}
          cy={31.5}
          r={2.2}
          fill={crest}
          stroke={UNI_LINE}
          strokeWidth={0.8}
        />
      </g>
      <g className="head">
        {isGirl ? (
          variant === 0 ? (
            <>
              <ellipse
                cx={-17}
                cy={9}
                rx={6.2}
                ry={10}
                fill={INK}
                transform="rotate(28 -17 9)"
              />
              <ellipse
                cx={17}
                cy={9}
                rx={6.2}
                ry={10}
                fill={INK}
                transform="rotate(-28 17 9)"
              />
              <circle cx={-14.5} cy={1.5} r={2.6} fill={crest} />
              <circle cx={14.5} cy={1.5} r={2.6} fill={crest} />
            </>
          ) : variant === 1 ? (
            <path
              d="M-19 -2 C-21 10 -19 18 -13 20 L13 20 C19 18 21 10 19 -2 Z"
              fill={INK}
            />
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
            <rect
              x={-15}
              y={-13}
              width={7}
              height={3.2}
              rx={1.6}
              fill={crest}
              transform="rotate(30 -11 -11)"
            />
          ) : null
        ) : variant === 0 ? (
          <path d="M-7 -14 L-5 -23 L-1 -16 L3 -25 L5 -15 L10 -21 L9 -12 Z" fill={INK} />
        ) : variant === 1 ? (
          <path
            d="M12 -12 C10 -24 -6 -27 -14 -18 C-8 -19 -2 -18 2 -14 Z"
            fill={INK}
          />
        ) : (
          <path
            d="M3 -16 C2 -24 -5 -26 -8 -22 C-4 -21 -2 -19 -2 -15 Z"
            fill={INK}
          />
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

export function TeacherFrontFigure() {
  return (
    <>
      <g className="t-arm">
        <path
          d="M30 44 C44 30 52 14 58 -4"
          fill="none"
          stroke={INK}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <circle cx={59} cy={-7} r={6.5} fill={INK} />
        <path
          d="M60 -8 L92 -56"
          fill="none"
          stroke="#c9a46c"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>
      <path d="M-44 92 C-46 52 -30 26 0 26 C30 26 46 52 44 92 Z" fill={INK} />
      <path
        d="M0 29 C-5 26.5 -13 24.5 -17 27 C-17.5 34 -9 38.5 0 35 C9 38.5 17.5 34 17 27 C13 24.5 5 26.5 0 29 Z"
        fill="#ffffff"
      />
      <path
        d="M-8.5 34 L0 60 L8.5 34"
        fill="none"
        stroke="#ef5b4c"
        strokeWidth={2.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x={-7} y={57} width={14} height={18} rx={2.2} fill="#ffffff" />
      <rect x={-7} y={57} width={14} height={4.4} rx={2.2} fill="#ef5b4c" />
      <g className="t-head">
        <circle cx={3} cy={-29} r={12} fill={INK} />
        <path
          d="M-4 -33 C0 -40 10 -38 11 -30"
          fill="none"
          stroke="#3b3b3a"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <circle cx={0} cy={0} r={23} fill={INK} />
        <path
          d="M-20 -10 C-14 -22 6 -26 18 -14"
          fill="none"
          stroke="#3b3b3a"
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <rect
          x={-5}
          y={-24.5}
          width={16}
          height={4.4}
          rx={2.2}
          fill="#ef5b4c"
          transform="rotate(-5 3 -22)"
        />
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

export function TeacherBackFigure() {
  return (
    <>
      <g className="t-arm">
        <path
          d="M30 44 C42 26 46 8 48 -12"
          fill="none"
          stroke={INK}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <circle cx={48} cy={-15} r={6.5} fill={INK} />
        <path
          d="M49 -18 L62 -72"
          fill="none"
          stroke="#c9a46c"
          strokeWidth={3}
          strokeLinecap="round"
        />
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
