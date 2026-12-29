import { ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import { useRosterEditor } from "../../hooks/useRosterEditor";
import { useT } from "../../i18n/useT";

export function AddStudentsModal({
  isOpen,
  existingNames,
  soundMuted,
  onAddNames,
  onClose,
}: {
  isOpen: boolean;
  existingNames: readonly string[];
  soundMuted: boolean;
  onAddNames: (names: string[]) => void;
  onClose: () => void;
}) {
  const { t } = useT();
  const {
    draft,
    setDraft,
    violations,
    validateAndApply,
    insertAnonymous,
    autoAnonymize,
    resetDraft,
  } = useRosterEditor({ soundMuted });

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    resetDraft("");
    onClose();
  };

  const handleSave = () => {
    validateAndApply((names) => {
      if (names.length === 0) {
        return;
      }
      onAddNames(names);
      resetDraft("");
      onClose();
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            {t("Add Students (Zero-PII Guarded)", "添加学生（零隐私自动拦截）")}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {t(
            "Enter First Name + Last Initial (e.g., Alex M., Maya R.) or anonymous nicknames (e.g., Blue Panda). Full names, emails, phones, DOBs, and 6+ digit IDs are blocked automatically. Stored locally inside this browser.",
            "请只输入“名 + 姓首字母”（如 Alex M., Maya R.）或匿名昵称（如 Blue Panda）。系统会自动拦截全名、邮箱、电话、生日和 6 位以上编号，数据仅保存在当前浏览器本地。",
          )}
        </p>
        <div className="mt-2.5 flex justify-end">
          <button
            type="button"
            onClick={() => insertAnonymous(6, existingNames)}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
          >
            {t("Insert 6 Anonymous Nicknames", "填入 6 个匿名昵称")}
          </button>
        </div>
        <textarea
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={"Alex M.\nMaya R.\nBlue Panda"}
          className="mt-2 w-full rounded-2xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500"
        />
        {violations.length > 0 ? (
          <div
            role="alert"
            className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldAlert className="h-4 w-4 text-rose-600" />
                {t("Save blocked to protect student privacy", "为保护学生隐私，已拦截保存")}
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
              {violations.slice(0, 4).map((v, idx) => (
                <li key={`${v.line}-${idx}`}>
                  <strong>&ldquo;{v.line}&rdquo;</strong> — {v.reason}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {t("Cancel", "取消")}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            {t("Add to Classroom", "加入教室")}
          </button>
        </div>
      </div>
    </div>
  );
}

export function NewPeriodModal({
  isOpen,
  onCreate,
  onClose,
}: {
  isOpen: boolean;
  onCreate: (name: string, rows: number, cols: number) => void;
  onClose: () => void;
}) {
  const { t } = useT();
  const [name, setName] = useState("");
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(6);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) {
      return;
    }
    onCreate(clean, rows, cols);
    setName("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            {t("New Class / Period", "新建班级 / 走班时段")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div>
          <label
            htmlFor="new-period-name"
            className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
          >
            {t("Class Name", "班级名称")}
          </label>
          <input
            id="new-period-name"
            type="text"
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("e.g., Period 3 – ELA", "例如：第三节 – 语文")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="new-period-rows"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {t("Rows (1–6)", "排数（1–6）")}
            </label>
            <input
              id="new-period-rows"
              type="number"
              min={1}
              max={6}
              value={rows}
              onChange={(e) =>
                setRows(Math.min(6, Math.max(1, Number(e.target.value) || 4)))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="new-period-cols"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {t("Columns (2–8)", "列数（2–8）")}
            </label>
            <input
              id="new-period-cols"
              type="number"
              min={2}
              max={8}
              value={cols}
              onChange={(e) =>
                setCols(Math.min(8, Math.max(2, Number(e.target.value) || 6)))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {t("Cancel", "取消")}
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
          >
            {t("Create Class", "创建班级")}
          </button>
        </div>
      </form>
    </div>
  );
}
