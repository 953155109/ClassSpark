import {
  Check,
  Copy,
  Download,
  Globe,
  Printer,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "../i18n/useT";
import type { Student } from "../schemas/classroomSchema";
import { trackPraiseCardExported } from "../utils/analytics";
import {
  PRAISE_LANGUAGES,
  PRAISE_PRESETS,
  PraiseLangSchema,
  PraisePresetIdSchema,
  buildPraiseCopyText,
  exportPraiseCardPng,
  formatPraiseContent,
  type PraiseLang,
  type PraisePresetId,
} from "../utils/praiseCardExport";
import { TEAM_COLOR_HEX } from "./StudentAvatar";

interface PraiseCardModalProps {
  isOpen: boolean;
  student: Student | null;
  allStudents: readonly Student[];
  classNameLabel: string;
  starsByStudent: Readonly<Record<string, number>>;
  onSelectStudent: (studentId: string) => void;
  onClose: () => void;
}

export function PraiseCardModal({
  isOpen,
  student,
  allStudents,
  classNameLabel,
  starsByStudent,
  onSelectStudent,
  onClose,
}: PraiseCardModalProps) {
  const { t, lang } = useT();
  const [cardLang, setCardLang] = useState<PraiseLang>(lang === "zh" ? "zh" : "es");
  const [presetId, setPresetId] = useState<PraisePresetId>("teamwork");
  const [customNote, setCustomNote] = useState("");
  const [teacherSignature, setTeacherSignature] = useState("Ms. / Mr. Teacher");
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || student === null) {
    return null;
  }

  const stars = starsByStudent[student.id] ?? 0;
  const accentHex = TEAM_COLOR_HEX[student.color];

  const cardParams = {
    studentName: student.name,
    className: classNameLabel,
    teamColor: student.color,
    stars,
    presetId,
    lang: cardLang,
    customNote,
    teacherSignature,
  };

  const preview = formatPraiseContent(cardParams);
  const englishRef =
    cardLang !== "en"
      ? formatPraiseContent({ ...cardParams, lang: "en" })
      : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPraiseCopyText(cardParams));
      trackPraiseCardExported({ lang: cardLang, format: "copy" });
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const ok = exportPraiseCardPng(cardParams);
    if (ok) {
      trackPraiseCardExported({ lang: cardLang, format: "png" });
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2400);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="praise-card-title"
    >
      <div className="print-only-sheet flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2 id="praise-card-title" className="text-lg font-extrabold text-slate-900">
                {t("Multilingual Positive Praise Card", "多语言正向鼓励表扬卡")}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  "No grades or rankings — 1-click translation & client-side PNG export.",
                  "不含成绩或排名——一键翻译为家长母语，纯本地生成 PNG 图片。",
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close praise card", "关闭表扬卡")}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="no-print space-y-4 lg:col-span-5">
            <div>
              <label htmlFor="praise-student" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                {t("Student (Initials Only)", "学生（仅缩写）")}
              </label>
              <select
                id="praise-student"
                value={student.id}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500"
              >
                {allStudents.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {(starsByStudent[item.id] ?? 0) > 0
                      ? ` (★ ${starsByStudent[item.id] ?? 0})`
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
                <Globe className="h-3.5 w-3.5 text-indigo-600" />
                {t("Parent Language (1-Click Translate)", "家长语言（一键翻译）")}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PRAISE_LANGUAGES.map((item) => {
                  const active = cardLang === item.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => {
                        const parsed = PraiseLangSchema.safeParse(item.code);
                        if (parsed.success) {
                          setCardLang(parsed.data);
                        }
                      }}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                        active
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
                      }`}
                    >
                      <span className="block">{item.nativeLabel}</span>
                      <span className={`text-[10px] font-medium ${active ? "text-indigo-100" : "text-slate-500"}`}>
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                {t("Positive Highlight", "表扬主题")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRAISE_PRESETS.map((preset) => {
                  const active = presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        const parsed = PraisePresetIdSchema.safeParse(preset.id);
                        if (parsed.success) {
                          setPresetId(parsed.data);
                        }
                      }}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? "border-amber-500 bg-amber-400 text-slate-950 shadow-sm"
                          : "border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:bg-amber-50"
                      }`}
                    >
                      <span>{preset.emoji}</span>
                      <span>{lang === "zh" ? preset.labelZh : preset.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="praise-note" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                {t("Optional Teacher Note", "可选补充寄语")}
              </label>
              <textarea
                id="praise-note"
                rows={2}
                maxLength={140}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={t(
                  "Add a brief positive detail (no private info)...",
                  "写一句具体的正向肯定（请勿包含隐私信息）...",
                )}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="praise-teacher" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
                {t("Teacher Signature", "教师署名")}
              </label>
              <input
                id="praise-teacher"
                type="text"
                maxLength={40}
                value={teacherSignature}
                onChange={(e) => setTeacherSignature(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                {t(
                  "Rendered 100% locally in your browser — student names are never uploaded to any server.",
                  "100% 在浏览器本地渲染导出，学生姓名缩写不会上传至任何服务器。",
                )}
              </span>
            </div>
          </div>

          {/* Live Card Preview & Export */}
          <div className="flex flex-col lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-lg">
              <div
                className="relative overflow-hidden px-7 py-6 text-white"
                style={{ backgroundColor: accentHex }}
              >
                <span className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/15" />
                <span className="pointer-events-none absolute bottom-0 right-16 h-16 w-16 rounded-full bg-white/10" />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-widest text-white/90">
                      {preview.meta.headerBadge}
                    </p>
                    <p className="mt-1.5 text-2xl font-black sm:text-3xl">
                      {preview.emoji} {student.name}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-950/20 px-3.5 py-1.5 text-xs font-bold backdrop-blur-sm">
                    {classNameLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-4 p-7">
                <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {preview.title}
                </h3>
                <p className="text-base leading-relaxed text-slate-700 sm:text-lg">
                  {preview.body}
                </p>

                {customNote.trim().length > 0 ? (
                  <blockquote
                    className="rounded-2xl border-l-4 bg-slate-50 px-4 py-3 text-sm font-semibold italic text-slate-800"
                    style={{ borderColor: accentHex }}
                  >
                    &ldquo;{customNote.trim()}&rdquo;
                  </blockquote>
                ) : null}

                {stars > 0 ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-900">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                    {preview.meta.starsLabel(stars)}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
                  <span className="font-bold text-slate-900">
                    {preview.meta.fromLabel}: {teacherSignature.trim() || "Teacher"}
                  </span>
                  <span className="font-semibold">
                    {preview.meta.dateLabel}: {preview.dateText}
                  </span>
                </div>

                {englishRef !== null ? (
                  <div className="no-print rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                    <strong className="text-slate-700">
                      {t("English reference:", "英文对照：")}
                    </strong>{" "}
                    {englishRef.title} — {englishRef.body}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="no-print mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500"
              >
                {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                {downloaded
                  ? t("PNG Saved!", "PNG 已下载！")
                  : t("Download PNG Card", "下载 PNG 卡片")}
              </button>

              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? t("Copied!", "已复制！") : t("Copy Message", "复制消息")}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                {t("Print", "打印")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
