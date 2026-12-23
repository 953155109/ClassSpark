import type { TeamColor } from "../schemas/appSchema";

export interface TeamColorStyle {
  label: string;
  bgSolid: string;
  bgHover: string;
  bgSoft: string;
  border: string;
  text: string;
  dot: string;
}

export const TEAM_COLOR_STYLES: Readonly<Record<TeamColor, TeamColorStyle>> = {
  indigo: {
    label: "Indigo",
    bgSolid: "bg-indigo-600",
    bgHover: "hover:bg-indigo-500",
    bgSoft: "bg-indigo-500/20",
    border: "border-indigo-400/50",
    text: "text-indigo-200",
    dot: "bg-indigo-500",
  },
  emerald: {
    label: "Emerald",
    bgSolid: "bg-emerald-600",
    bgHover: "hover:bg-emerald-500",
    bgSoft: "bg-emerald-500/20",
    border: "border-emerald-400/50",
    text: "text-emerald-200",
    dot: "bg-emerald-500",
  },
  amber: {
    label: "Amber",
    bgSolid: "bg-amber-500",
    bgHover: "hover:bg-amber-400",
    bgSoft: "bg-amber-500/20",
    border: "border-amber-400/50",
    text: "text-amber-200",
    dot: "bg-amber-500",
  },
  rose: {
    label: "Rose",
    bgSolid: "bg-rose-600",
    bgHover: "hover:bg-rose-500",
    bgSoft: "bg-rose-500/20",
    border: "border-rose-400/50",
    text: "text-rose-200",
    dot: "bg-rose-500",
  },
  cyan: {
    label: "Cyan",
    bgSolid: "bg-cyan-600",
    bgHover: "hover:bg-cyan-500",
    bgSoft: "bg-cyan-500/20",
    border: "border-cyan-400/50",
    text: "text-cyan-200",
    dot: "bg-cyan-500",
  },
  violet: {
    label: "Violet",
    bgSolid: "bg-violet-600",
    bgHover: "hover:bg-violet-500",
    bgSoft: "bg-violet-500/20",
    border: "border-violet-400/50",
    text: "text-violet-200",
    dot: "bg-violet-500",
  },
};
