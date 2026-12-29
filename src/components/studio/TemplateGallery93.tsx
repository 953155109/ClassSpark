import { Lightbulb, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { DeckCoverCard } from "../DeckCoverCard";
import { TEMPLATE_SUBJECTS } from "../../data/templateSubjects";
import { useT } from "../../i18n/useT";
import {
  ENGINE_TYPES,
  EngineTypeSchema,
  ROUTINE_TAGS,
  RoutineTagSchema,
  getEngineLabel,
  getRoutineTagLabel,
  type EngineType,
  type InteractiveDeck,
  type RoutineTag,
} from "../../schemas/deckSchema";

export interface TemplateGallery93Props {
  templates: readonly InteractiveDeck[];
  loading: boolean;
  onOpenGeneratorWith: (engine: EngineType) => void;
  onRemixTemplate: (template: InteractiveDeck) => void;
}

export function TemplateGallery93({
  templates,
  loading,
  onOpenGeneratorWith,
  onRemixTemplate,
}: TemplateGallery93Props) {
  const { t, lang } = useT();
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [engineFilter, setEngineFilter] = useState<"all" | EngineType>("all");
  const [routineFilter, setRoutineFilter] = useState<"all" | RoutineTag>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const subjectCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tpl of templates) {
      const key = tpl.subject ?? "General";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [templates]);

  const activeSubjectMeta =
    TEMPLATE_SUBJECTS.find((s) => s.key === subjectFilter) ?? null;

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((deck) => {
      const matchesSubject =
        subjectFilter === "all" || (deck.subject ?? "General") === subjectFilter;
      const matchesEngine =
        engineFilter === "all" || deck.engineType === engineFilter;
      const matchesRoutine =
        routineFilter === "all" || deck.routineTag === routineFilter;
      const matchesQuery =
        q.length === 0 ||
        deck.title.toLowerCase().includes(q) ||
        deck.gradeLevel.toLowerCase().includes(q) ||
        (deck.standardCode ?? "").toLowerCase().includes(q) ||
        (deck.subject ?? "").toLowerCase().includes(q) ||
        (deck.routineTag ?? "").toLowerCase().includes(q);
      return matchesSubject && matchesEngine && matchesRoutine && matchesQuery;
    });
  }, [templates, subjectFilter, engineFilter, routineFilter, searchQuery]);

  return (
    <div className="mt-5 space-y-4">
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50/90 via-white to-sky-50/80 px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-900">
              {t(
                "Can't find the exact template? Let AI build it",
                "模板里没有想要的？让 AI 做",
              )}
            </p>
            <p className="text-xs text-slate-500">
              {t(
                "Describe your topic or paste text — validated straight into any engine.",
                "说清楚想要什么主题，AI 直接生成结构化互动页或对战游戏。",
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenGeneratorWith("jeopardy_battle")}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-stone-200 hover:bg-indigo-50"
          >
            {t("Battle Grid", "抢答棋盘")}
          </button>
          <button
            type="button"
            onClick={() => onOpenGeneratorWith("step_explorer")}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm ring-1 ring-stone-200 hover:bg-indigo-50"
          >
            {t("Step Explorer", "分步讲解")}
          </button>
          <button
            type="button"
            onClick={() => onOpenGeneratorWith("escape_lock")}
            className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-600"
          >
            {t("Escape Lock", "密码箱闯关")}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubjectFilter("all")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            subjectFilter === "all"
              ? "bg-slate-900 text-white shadow-sm"
              : "bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-50"
          }`}
        >
          {t("All", "全部")}
          <span
            className={subjectFilter === "all" ? "text-slate-300" : "text-slate-400"}
          >
            {templates.length}
          </span>
        </button>

        {TEMPLATE_SUBJECTS.map((meta) => {
          const count = subjectCounts.get(meta.key) ?? 0;
          const active = subjectFilter === meta.key;
          return (
            <button
              key={meta.key}
              type="button"
              onClick={() => setSubjectFilter(meta.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-50"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              <span>{lang === "zh" ? meta.labelZh : meta.labelEn}</span>
              <span className={active ? "text-slate-300" : "text-slate-400"}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {activeSubjectMeta !== null ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2 text-xs font-semibold text-amber-900">
          <Lightbulb className="h-4 w-4 shrink-0 text-amber-500" />
          <span>
            <strong>
              {lang === "zh"
                ? activeSubjectMeta.labelZh
                : activeSubjectMeta.labelEn}
              :
            </strong>{" "}
            {lang === "zh" ? activeSubjectMeta.tipZh : activeSubjectMeta.tipEn}
          </span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">
          {t("Routine:", "课堂环节：")}
        </span>
        <button
          type="button"
          onClick={() => setRoutineFilter("all")}
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
            routineFilter === "all"
              ? "bg-amber-400 text-slate-950"
              : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-amber-50"
          }`}
        >
          {t("All Routines", "全部环节")}
        </button>
        {ROUTINE_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => {
              const parsed = RoutineTagSchema.safeParse(tag);
              if (parsed.success) setRoutineFilter(parsed.data);
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              routineFilter === tag
                ? "bg-amber-400 text-slate-950"
                : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-amber-50"
            }`}
          >
            {getRoutineTagLabel(tag, lang)}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setEngineFilter("all")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              engineFilter === "all"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-50"
            }`}
          >
            {t("All Engines", "全部引擎")}
          </button>
          {ENGINE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                const parsed = EngineTypeSchema.safeParse(type);
                if (parsed.success) setEngineFilter(parsed.data);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                engineFilter === type
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-50"
              }`}
            >
              {getEngineLabel(type, lang)}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(
              "Search 93 templates by topic or standard...",
              "按主题、课标或年级搜索 93 套模板...",
            )}
            className="w-full rounded-full border border-stone-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-800 shadow-sm focus:border-indigo-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-3xl border border-stone-200 bg-white p-4"
            >
              <div className="h-32 w-full rounded-2xl bg-stone-200/80" />
              <div className="mt-4 h-4 w-3/4 rounded bg-stone-200" />
              <div className="mt-2 h-3 w-1/2 rounded bg-stone-100" />
            </div>
          ))}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-sm font-bold text-slate-700">
            {t(
              "No templates matched your filters.",
              "没有匹配的模板，试试清除筛选条件。",
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter("all");
              setEngineFilter("all");
              setRoutineFilter("all");
              setSearchQuery("");
            }}
            className="mt-3 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white"
          >
            {t("Clear Filters", "清除筛选")}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTemplates.map((template) => (
            <DeckCoverCard
              key={template.id}
              deck={template}
              variant="template"
              onRemix={() => onRemixTemplate(template)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
