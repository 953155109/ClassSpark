import { useEffect, useState } from "react";
import { hashAvatarId } from "../../StudentAvatar";
import { INK, SHELF_COLORS, type SceneLayout } from "./sceneConstants";

export function PottedPlant({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <ellipse
        cx={cx - 8}
        cy={cy + 10}
        rx={r + 4}
        ry={r * 0.5}
        fill="#000"
        fillOpacity={0.08}
        filter="url(#fxShadowS)"
      />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="#efe9df" stroke="#ddd4c5" strokeWidth={1} />
      <ellipse
        cx={cx - r * 0.35}
        cy={cy - r * 0.2}
        rx={r * 0.55}
        ry={r * 0.32}
        fill="#5fb276"
        transform={`rotate(-30 ${cx - r * 0.35} ${cy - r * 0.2})`}
      />
      <ellipse
        cx={cx + r * 0.38}
        cy={cy - r * 0.1}
        rx={r * 0.55}
        ry={r * 0.3}
        fill="#3f9a5e"
        transform={`rotate(25 ${cx + r * 0.38} ${cy - r * 0.1})`}
      />
      <ellipse
        cx={cx}
        cy={cy + r * 0.38}
        rx={r * 0.5}
        ry={r * 0.28}
        fill="#7cc48a"
        transform={`rotate(80 ${cx} ${cy + r * 0.38})`}
      />
      <ellipse
        cx={cx + r * 0.05}
        cy={cy - r * 0.45}
        rx={r * 0.42}
        ry={r * 0.26}
        fill="#8fd09c"
        transform={`rotate(-80 ${cx + r * 0.05} ${cy - r * 0.45})`}
      />
      <circle cx={cx} cy={cy} r={r * 0.14} fill="#2f7d4c" />
    </g>
  );
}

export function Cabinet({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return (
    <g>
      <rect
        x={x - 10}
        y={y + 10}
        width={w + 4}
        height={h + 2}
        rx={4}
        fill="#000"
        fillOpacity={0.08}
        filter="url(#fxShadow)"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={3}
        fill="#ffffff"
        stroke="#e1e1df"
        strokeWidth={0.8}
      />
    </g>
  );
}

export function ShelfV({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  const count = Math.max(1, Math.floor((h - 12) / 9));
  return (
    <g>
      <Cabinet x={x} y={y} w={w} h={h} />
      {Array.from({ length: count }).map((_, m) => {
        const len = Math.min(
          w - 10,
          14 + (hashAvatarId(`v${x}-${y}-${m}`) % Math.max(4, w - 18)),
        );
        const fill =
          SHELF_COLORS[(m * 7 + Math.round(x)) % SHELF_COLORS.length] ?? "#2f7ff0";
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

export function ShelfH({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  const count = Math.max(1, Math.floor((w - 12) / 9));
  return (
    <g>
      <Cabinet x={x} y={y} w={w} h={h} />
      {Array.from({ length: count }).map((_, m) => {
        const len = Math.min(
          h - 10,
          12 + (hashAvatarId(`h${x}-${y}-${m}`) % Math.max(4, h - 16)),
        );
        const fill =
          SHELF_COLORS[(m * 5 + Math.round(y)) % SHELF_COLORS.length] ?? "#e5483b";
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

export function AnalogClock({ cx, cy }: { cx: number; cy: number }) {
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
      <circle
        cx={cx + 2}
        cy={cy + 4}
        r={23}
        fill="#000"
        fillOpacity={0.08}
        filter="url(#fxShadowS)"
      />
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

export function WallBoard({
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
      <rect
        x={x + 3}
        y={y + 5}
        width={w}
        height={h}
        rx={6}
        fill="#000"
        fillOpacity={0.09}
        filter="url(#fxShadowS)"
      />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill="#ffffff"
        stroke="#e3e3e1"
        strokeWidth={0.8}
      />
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
              <rect
                x={x + 10}
                y={yy}
                width={w - 20}
                height={19}
                rx={9.5}
                fill="#f5f5f4"
              />
              <circle
                cx={x + 21}
                cy={yy + 9.5}
                r={5}
                fill={row.dotColor ?? (idx === 0 ? accent : "#d4d4d0")}
              />
              <text
                x={x + 32}
                y={yy + 13.5}
                fontSize={11}
                fontWeight={600}
                fill="#2a2a29"
              >
                {row.label.slice(0, 14)}
              </text>
              <text
                x={x + w - 16}
                y={yy + 13.5}
                fontSize={10.5}
                fontWeight={600}
                fill="#8b8a85"
                textAnchor="end"
              >
                {row.value}
              </text>
            </g>
          );
        })
      )}
    </g>
  );
}

export function RoomPerimeterDecor({
  L,
  lang,
  t,
}: {
  L: SceneLayout;
  lang: "en" | "zh";
  t: (en: string, zh: string) => string;
}) {
  const lx0 = L.WT + 8;
  const lx1 = L.gx0 - 54;
  const zl = lx1 - lx0;
  const rx0 = L.gx1 + 54;
  const rx1 = L.W - L.WT - 8;
  const zr = rx1 - rx0;
  const y0 = L.row0 - 6;
  const y1 = L.H - L.WT - 64;
  const zh = y1 - y0;

  const lockCount = Math.max(4, Math.floor((L.W - 2 * L.WT - 340) / 58));
  const lockX0 = (L.W - lockCount * 58) / 2 + 2;
  const lockY = L.H - L.WT - 40;

  const nWin = Math.max(3, L.rows - 1);
  const winSpan = (L.H - L.FRONT - 140) / nWin;

  const bandA = Math.min(250, zh * 0.52);
  const rgW = Math.min(zl - 64, 210);
  const rgH = Math.min(bandA - 62, 168);
  const rgX = lx0 + 52;
  const rgY = y0 + 52;
  const tcx = rgX + rgW / 2;
  const tcy = rgY + rgH / 2;

  const stemY = y0 + bandA + 10;
  const stemH = Math.min(130, zh * 0.25);
  const supY = Math.max(stemY + stemH + 34, y1 - 92);

  const traySubs =
    lang === "zh"
      ? ["科学", "数学", "语文", "历史", "STEM"]
      : ["Sci", "Math", "ELA", "Hist", "STEM"];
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

  return (
    <g>
      <rect
        x={L.WT}
        y={L.FRONT}
        width={L.W - 2 * L.WT}
        height={L.H - L.FRONT - L.WT}
        fill="url(#gFloor)"
      />
      <rect
        x={L.WT}
        y={L.FRONT}
        width={L.W - 2 * L.WT}
        height={L.H - L.FRONT - L.WT}
        fill="url(#pTiles)"
      />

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

      <rect x={L.WT} y={L.FRONT} width={L.W - 2 * L.WT} height={26} fill="url(#gWallAO)" />
      <rect x={L.WT} y={L.FRONT} width={22} height={L.H - L.FRONT - L.WT} fill="url(#gWallAOx)" />
      <rect x={L.W - L.WT - 22} y={L.FRONT} width={22} height={L.H - L.FRONT - L.WT} fill="url(#gWallAOxr)" />

      <rect x={0} y={L.FRONT - 2} width={L.WT} height={L.H - L.FRONT + 2} fill="#fcfcfb" />
      <rect x={L.WT - 1} y={L.FRONT} width={1} height={L.H - L.FRONT - L.WT} fill="#e2e2e0" />
      <rect x={L.W - L.WT} y={L.FRONT - 2} width={L.WT} height={L.H - L.FRONT + 2} fill="#fcfcfb" />
      <rect x={L.W - L.WT} y={L.FRONT} width={1} height={L.H - L.FRONT - L.WT} fill="#e2e2e0" />
      <rect x={0} y={L.H - L.WT} width={L.W} height={L.WT} fill="#fcfcfb" />
      <rect x={L.WT} y={L.H - L.WT} width={L.W - 2 * L.WT} height={1} fill="#e2e2e0" />

      {Array.from({ length: nWin }).map((_, i) => {
        const wy = L.FRONT + 100 + i * winSpan;
        return (
          <g key={`win-${i}`}>
            <rect
              x={L.W - L.WT + 3}
              y={wy}
              width={L.WT - 6}
              height={winSpan * 0.6}
              rx={1}
              fill="url(#gGlass)"
              stroke="#c9dcf1"
              strokeWidth={0.8}
            />
            <rect
              x={L.W - L.WT + 3}
              y={wy + winSpan * 0.3 - 1}
              width={L.WT - 6}
              height={2}
              fill="#c9dcf1"
            />
          </g>
        );
      })}

      {[L.FRONT + 10, L.H - L.WT - 150].map((dy, idx) => (
        <g key={`door-${idx}`}>
          <rect x={0} y={dy} width={L.WT} height={70} fill="#f0f0ee" />
          <rect x={0} y={dy} width={L.WT} height={2} fill="#d9d9d7" />
          <rect x={0} y={dy + 68} width={L.WT} height={2} fill="#d9d9d7" />
          <rect
            x={L.WT + 6}
            y={dy + 12}
            width={26}
            height={46}
            rx={4}
            fill="#e9e9e6"
            stroke="#dededb"
            strokeWidth={0.8}
          />
          <rect
            x={L.WT + 10}
            y={dy + 16}
            width={18}
            height={38}
            rx={2}
            fill="none"
            stroke="#dcdcd9"
            strokeWidth={0.8}
            strokeDasharray="2 2"
          />
        </g>
      ))}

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
            <rect
              x={kx}
              y={lockY}
              width={54}
              height={38}
              rx={3}
              fill="#ffffff"
              stroke="#e1e1df"
              strokeWidth={0.8}
            />
            <rect x={kx + 21} y={lockY + 8} width={12} height={3} rx={1.5} fill="#d6d6d4" />
            <rect
              x={kx + 6}
              y={lockY + 26}
              width={10}
              height={6}
              rx={1}
              fill={tagColors[k % 4] ?? "#dbe7f6"}
            />
          </g>
        );
      })}

      <rect
        x={L.W - L.WT - 98}
        y={L.FRONT + 28}
        width={34}
        height={34}
        rx={4}
        fill="#000"
        fillOpacity={0.08}
        filter="url(#fxShadowS)"
      />
      <rect
        x={L.W - L.WT - 92}
        y={L.FRONT + 22}
        width={32}
        height={32}
        rx={4}
        fill="#ffffff"
        stroke="#dededc"
        strokeWidth={0.8}
      />
      <circle cx={L.W - L.WT - 76} cy={L.FRONT + 38} r={11} fill="#cfe3f7" stroke="#a9c9ec" strokeWidth={1} />
      <circle cx={L.W - L.WT - 76} cy={L.FRONT + 38} r={4.5} fill="#2f7ff0" opacity={0.85} />
      <PottedPlant cx={L.W - L.WT - 40} cy={L.FRONT + 46} r={20} />

      <ShelfV x={lx0} y={y0} w={40} h={Math.max(120, bandA - 12)} />
      <ShelfH x={lx0 + 50} y={y0} w={Math.min(zl - 56, 200)} h={38} />
      <rect x={rgX} y={rgY} width={rgW} height={rgH} rx={26} fill="#f3f1ed" stroke="#e6e1d8" strokeWidth={1} />
      <rect
        x={rgX + 8}
        y={rgY + 8}
        width={rgW - 16}
        height={rgH - 16}
        rx={20}
        fill="none"
        stroke="#e6e1d8"
        strokeWidth={1}
        strokeDasharray="3 5"
      />
      {[
        { dx: -56, dy: -36, fill: "#dbe7f6", stroke: "#b9cfec" },
        { dx: 56, dy: -34, fill: "#f6ecc9", stroke: "#e6d394" },
        { dx: -50, dy: 40, fill: "#f3d9d6", stroke: "#e3b6b0" },
        { dx: 52, dy: 38, fill: "#dcefe9", stroke: "#a9d5c5" },
      ].map((bag, idx) => (
        <g key={`bag-${idx}`}>
          <ellipse
            cx={tcx + bag.dx - 6}
            cy={tcy + bag.dy + 8}
            rx={19}
            ry={15}
            fill="#000"
            fillOpacity={0.07}
            filter="url(#fxShadowS)"
          />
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
          <rect
            x={lx0 + 62 + cq * 45}
            y={stemY + 14}
            width={36}
            height={40}
            rx={2}
            fill="#fff7f0"
            stroke="#e8b9a3"
            strokeWidth={1.1}
          />
          <rect x={lx0 + 68 + cq * 45} y={stemY + 22} width={24} height={3} rx={1} fill="#e5483b" opacity={0.8} />
          <circle cx={lx0 + 80 + cq * 45} cy={stemY + 42} r={4.6} fill="#f2c14e" />
        </g>
      ))}
      <text x={lx0 + 126} y={stemY + 76} className="zone-lbl" textAnchor="middle">
        {t("SHOWCASE", "荣誉展示")}
      </text>

      <circle cx={lx0 + 18} cy={supY + 10} r={13} fill="#e9e9e7" stroke="#d4d4d2" strokeWidth={1} />
      <circle cx={lx0 + 18} cy={supY + 10} r={9} fill="#d9d9d7" />
      <circle cx={lx0 + 48} cy={supY + 10} r={13} fill="#dbe7f6" stroke="#a9c3e6" strokeWidth={1} />
      <circle cx={lx0 + 48} cy={supY + 10} r={9} fill="#c6d9f2" />
      <PottedPlant cx={lx0 + 112} cy={supY + 16} r={22} />
      <text x={lx0 + 54} y={supY + 46} className="zone-lbl" textAnchor="middle">
        {t("SUPPLIES", "学具角")}
      </text>

      <Cabinet x={trayX} y={y0} w={trayW} h={62} />
      {traySubs.map((sub, i) => {
        const cellW = (trayW - 12) / traySubs.length;
        const cx2 = trayX + 6 + i * cellW;
        const paperColors = ["#dbe7f6", "#f6ecc9", "#f3d9d6", "#dfeee1"] as const;
        return (
          <g key={sub}>
            <rect x={cx2 + 2} y={y0 + 6} width={cellW - 4} height={50} rx={2} fill="#f4f4f3" />
            <rect
              x={cx2 + 6}
              y={y0 + 12}
              width={cellW - 12}
              height={22}
              rx={1.5}
              fill={paperColors[i % 4] ?? "#dbe7f6"}
              stroke="#d3d3d0"
              strokeWidth={0.6}
            />
            <text x={cx2 + cellW / 2} y={y0 + 50} fontSize={9} fill="#8b8a85" textAnchor="middle">
              {sub}
            </text>
          </g>
        );
      })}
      <text x={trayX + trayW / 2} y={y0 + 80} className="zone-lbl" textAnchor="middle">
        {t("SUBJECT TRAYS", "学科收纳")}
      </text>

      <Cabinet x={cabX} y={cabY} w={cabW} h={cabH} />
      <rect x={cabX + 8} y={cabY + 10} width={30} height={38} rx={2} fill="#ffffff" stroke="#d8d8d5" strokeWidth={0.8} />
      <rect x={cabX + 17} y={cabY + 7} width={12} height={5} rx={2} fill="#9a9ea2" />
      <rect x={cabX + 12} y={cabY + 19} width={22} height={1.6} rx={0.8} fill="#d5d5d3" />
      <rect x={cabX + 12} y={cabY + 25} width={18} height={1.6} rx={0.8} fill="#d5d5d3" />
      <path d={`M${cabX + 13} ${cabY + 38} l4 3 l7 -7`} fill="none" stroke="#5fb276" strokeWidth={1.6} strokeLinecap="round" />
      <rect x={cabX + 5} y={tankY} width={cabW - 10} height={tankH} rx={3} fill="#d7ebfb" stroke="#9cc6ec" strokeWidth={1.2} />
      <rect x={cabX + 8} y={tankY + 3} width={cabW - 16} height={tankH - 6} rx={2} fill="#bfe0f8" opacity={0.85} />
      <path
        d={`M${cabX + 13} ${tankY + tankH - 4} q3 -16 -1 -26 M${cabX + 31} ${tankY + tankH - 4} q-3 -12 2 -20`}
        fill="none"
        stroke="#4fa968"
        strokeWidth={2}
        strokeLinecap="round"
      />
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
          <circle
            cx={cabX + cabW / 2}
            cy={tankY + tankH + 26 + pz * 32}
            r={10}
            fill="#efe9df"
            stroke="#ddd4c5"
            strokeWidth={0.9}
          />
          <circle cx={cabX + cabW / 2} cy={tankY + tankH + 26 + pz * 32} r={6} fill={pz === 0 ? "#7cc48a" : "#5fb276"} />
        </g>
      ))}
      <PottedPlant cx={cabX - 42} cy={tankY + tankH / 2} r={26} />
      <text x={cabX - 42} y={tankY + tankH + 56} className="zone-lbl" textAnchor="middle">
        {t("SCIENCE CORNER", "生物角")}
      </text>

      <Cabinet x={rx1 - 74} y={eqY} w={68} h={50} />
      <rect x={rx1 - 70} y={eqY + 4} width={60} height={42} rx={3} fill="#f1f1ef" />
      <circle cx={rx1 - 54} cy={eqY + 22} r={11} fill="#f08a3c" stroke="#c96a24" strokeWidth={1} />
      <circle cx={rx1 - 28} cy={eqY + 26} r={10} fill="#ffffff" stroke="#cfcfcc" strokeWidth={1} />
      <text x={rx1 - 40} y={eqY + 68} className="zone-lbl" textAnchor="middle">
        {t("ACTIVITY BIN", "器材筐")}
      </text>

      <rect
        x={gTableCx - 74}
        y={gTableY - 40}
        width={148}
        height={90}
        rx={22}
        fill="#f1f4f8"
        stroke="#dfe5ee"
        strokeWidth={1}
      />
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
}
