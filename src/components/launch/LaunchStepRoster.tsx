import { ArrowLeft, ArrowRight, ShieldAlert, Users } from "lucide-react";
import { useState } from "react";
import { useRosterEditor } from "../../hooks/useRosterEditor";
import { useT } from "../../i18n/useT";
import type { Classroom } from "../../schemas/classroomSchema";
import { playClick } from "../../utils/soundEngine";

export interface LaunchStepRosterProps {
  classes: readonly Classroom[];
  activeClassId: string;
  soundMuted: boolean;
  onSelectExistingClass: (classId: string) => void;
  onCreateAndImport: (className: string, names: string[]) => void;
  onBack: () => void;
}

export function LaunchStepRoster({
  classes,
  activeClassId,
  soundMuted,
  onSelectExistingClass,
  onCreateAndImport,
  onBack,
}: LaunchStepRosterProps) {
  const { t } = useT();
  const [rosterTab, setRosterTab] = useState<"existing" | "new">("existing");
  const [selectedClassId, setSelectedClassId] = useState<string>(activeClassId);
  const [newClassName, setNewClassName] = useState("Period 3 – Science");

  const {
    draft: rosterDraft,
    setDraft: setRosterDraft,
    violations: piiViolations,
    setViolations: setPiiViolations,
    validateAndApply,
    insertAnonymous,
    autoAnonymize,
  } = useRosterEditor({
    initialText: "Alex M.\nMaya R.\nNoah K.\nSofia T.",
    soundMuted,
  });

  const handleConfirm = () => {
    if (rosterTab === "existing") {
      onSelectExistingClass(selectedClassId);
      return;
    }

    validateAndApply((names) => {
      if (names.length === 0) {
        setPiiViolations([
          {
            line: "(empty)",
            kind: "length",
            reason: t(
              "Please add at least 1 student initial or anonymous nickname.",
              "请至少输入 1 个学生缩写或匿名昵称。",
            ),
          },
        ]);
        return;
      }
      onCreateAndImport(newClassName.trim() || "New Period", names);
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
            <Users className="h-3.5 w-3.5" />
            {t("Step 2 · Zero-PII Class Roster", "第 2 步 · 零隐私班级名单")}
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            {t("Pick a Period or Import Safe Initials", "选择走班班级或导入脱敏名单")}
          </h2>
        </div>

        <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setRosterTab("existing")}
            className={`rounded-full px-3.5 py-1.5 transition ${
              rosterTab === "existing" ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            {t("Existing Period", "已有班级")}
          </button>
          <button
            type="button"
            onClick={() => setRosterTab("new")}
            className={`rounded-full px-3.5 py-1.5 transition ${
              rosterTab === "new" ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            {t("Create & Import", "新建并导入")}
          </button>
        </div>
      </div>

      {rosterTab === "existing" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {classes.map((cls) => {
            const selected = selectedClassId === cls.id;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => {
                  playClick(soundMuted);
                  setSelectedClassId(cls.id);
                }}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  selected
                    ? "border-indigo-600 bg-indigo-50/70"
                    : "border-slate-200 bg-white hover:border-indigo-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {cls.name}
                  </span>
                  <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {cls.students.length} {t("students", "人")}
                  </span>
                </div>
                <p className="mt-2 truncate text-xs text-slate-500">
                  {cls.students
                    .slice(0, 5)
                    .map((s) => s.name)
                    .join(", ")}
                  {cls.students.length > 5 ? " ..." : ""}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <label
              htmlFor="launch-class-name"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {t("Class / Period Name", "班级名称")}
            </label>
            <input
              id="launch-class-name"
              type="text"
              maxLength={40}
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="launch-roster-textarea"
              className="text-xs font-bold text-slate-700"
            >
              {t(
                "Paste First Name + Last Initial (Alex M.) or Nicknames (Blue Panda)",
                "粘贴“名 + 姓首字母”（如 Alex M.）或匿名昵称（如 Blue Panda）",
              )}
            </label>
            <button
              type="button"
              onClick={() => insertAnonymous(8)}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
            >
              {t("Insert 8 Anonymous Nicknames", "填入 8 个匿名昵称")}
            </button>
          </div>

          <textarea
            id="launch-roster-textarea"
            rows={5}
            value={rosterDraft}
            onChange={(e) => setRosterDraft(e.target.value)}
            placeholder={"Alex M.\nMaya R.\nBlue Panda"}
            className="w-full rounded-2xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500"
          />

          {piiViolations.length > 0 ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-bold">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  {t("Save blocked (Zero-PII Guard)", "已拦截（零隐私守卫）")}
                </p>
                <button
                  type="button"
                  onClick={autoAnonymize}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500"
                >
                  {t("Auto-Convert to Initials (Alex M.)", "一键脱敏为首字母缩写")}
                </button>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {piiViolations.slice(0, 4).map((v, idx) => (
                  <li key={`${v.line}-${idx}`}>
                    <strong>&ldquo;{v.line}&rdquo;</strong> — {v.reason}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("Back", "上一步")}
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-500"
        >
          {t("Sync Roster & Continue", "同步名单并继续")}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
