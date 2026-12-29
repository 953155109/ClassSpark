export const INK = "#171717";
export const UNI_BODY = "#28324b";
export const UNI_ARM = "#3f4c6c";
export const UNI_LINE = "#e9edf4";

export const BOOK_FILLS = [
  "#efe4d1",
  "#dbe7f6",
  "#f2dada",
  "#dfeee1",
  "#ebe9e4",
  "#f6ecc9",
] as const;

export const BOOK_SPINES = [
  "#cdb894",
  "#9fbde3",
  "#dfa9a9",
  "#a8cdb0",
  "#c9c6be",
  "#e2c66e",
] as const;

export const SHELF_COLORS = [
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

export interface SceneLayout {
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
  pos: (
    row: number,
    col: number,
  ) => { x: number; y: number; cx: number; cy: number; t: number };
}

export function computeSceneLayout(
  rows: number,
  cols: number,
  flip: boolean,
): SceneLayout {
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

export function makeRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
