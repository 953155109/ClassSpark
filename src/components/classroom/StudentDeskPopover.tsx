import { Award, Plus, Star, Trash2, UserMinus, X } from "lucide-react";
import { StudentAvatar } from "../StudentAvatar";
import { useT } from "../../i18n/useT";
import { TEAM_COLORS, type TeamColor } from "../../schemas/appSchema";
import type { Student } from "../../schemas/classroomSchema";
import { playClick } from "../../utils/soundEngine";
import { TEAM_COLOR_STYLES } from "../../utils/teamStyles";

const PRAISE_CHIPS: ReadonlyArray<{ labelEn: string; labelZh: string }> = [
  { labelEn: "Teamwork", labelZh: "团队合作" },
  { labelEn: "Great Question", labelZh: "善于提问" },
  { labelEn: "Helped a Peer", labelZh: "友善互助" },
  { labelEn: "Focused Effort", labelZh: "专注努力" },
];

export interface StudentDeskPopoverProps {
  student: Student;
  stars: number;
  x: number;
  y: number;
  cheering: boolean;
  soundMuted: boolean;
  onClose: () => void;
  onSetColor: (studentId: string, color: TeamColor) => void;
  onAward: (studentId: string, label: string) => void;
  onUndoStar: (studentId: string) => void;
  onOpenPraiseCard: (studentId: string) => void;
  onUnseat: (studentId: string) => void;
  onRemove: (studentId: string) => void;
}

export function StudentDeskPopover({
  student,
  stars,
  x,
  y,
  cheering,
  soundMuted,
  onClose,
  onSetColor,
  onAward,
  onUndoStar,
  onOpenPraiseCard,
  onUnseat,
  onRemove,
}: StudentDeskPopoverProps) {
  const { t, lang } = useT();

  return (
    <div
      className="fixed z-50 w-[296px] rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl"
      style={{ left: x, top: y }}
      role="dialog"
      aria-label={student.name}
    >
      <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
        <StudentAvatar
          id={student.id}
          color={student.color}
          size={48}
          cheering={cheering}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-extrabold text-slate-900">
            {student.name}
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {stars} {t("positive stars", "颗鼓励星")}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-1.5">
        <span className="mr-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">
          {t("Group", "分组")}
        </span>
        {TEAM_COLORS.map((color) => {
          const style = TEAM_COLOR_STYLES[color];
          const active = student.color === color;
          return (
            <button
              key={color}
              type="button"
              aria-label={style.label}
              onClick={() => onSetColor(student.id, color)}
              className={`h-5 w-5 rounded-full transition ${style.dot} ${
                active
                  ? "scale-110 ring-2 ring-slate-900 ring-offset-1"
                  : "opacity-75 hover:opacity-100"
              }`}
            />
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {PRAISE_CHIPS.map((chip) => {
          const label = lang === "zh" ? chip.labelZh : chip.labelEn;
          return (
            <button
              key={chip.labelEn}
              type="button"
              onClick={() => onAward(student.id, label)}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-2 text-[11px] font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
            >
              <Plus className="h-3 w-3" />
              {label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          onOpenPraiseCard(student.id);
          onClose();
        }}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-indigo-500"
      >
        <Award className="h-3.5 w-3.5" />
        {t("Multilingual Praise Card", "生成多语言表扬卡")}
      </button>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-[11px] font-semibold">
        {stars > 0 ? (
          <button
            type="button"
            onClick={() => {
              playClick(soundMuted);
              onUndoStar(student.id);
            }}
            className="text-slate-500 hover:text-slate-900"
          >
            {t("Undo -1", "撤回 -1")}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onUnseat(student.id);
              onClose();
            }}
            className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
          >
            <UserMinus className="h-3 w-3" />
            {t("Unseat", "移出")}
          </button>
          <button
            type="button"
            onClick={() => {
              onRemove(student.id);
              onClose();
            }}
            className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800"
          >
            <Trash2 className="h-3 w-3" />
            {t("Remove", "删除")}
          </button>
        </div>
      </div>
    </div>
  );
}
