import { BookOpen, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { useT } from "../i18n/useT";
import { LanguageSwitch } from "./LanguageSwitch";

interface NavbarProps {
  variant?: "light" | "slate";
}

export function Navbar({ variant = "light" }: NavbarProps) {
  const { t } = useT();
  const isLight = variant === "light";

  return (
    <header
      className={`no-print sticky top-0 z-40 border-b backdrop-blur-md ${
        isLight
          ? "border-slate-200/80 bg-white/90 text-slate-900"
          : "border-slate-800 bg-slate-950/90 text-white"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-amber-300 shadow-sm shadow-indigo-500/30">
            <Zap className="h-5 w-5 fill-amber-300" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            Class<span className="text-indigo-600">Spark</span>
          </span>
          <span className="hidden rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 sm:inline-block">
            {t("Grade 3–8", "3–8 年级")}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <a href="/#how-it-works" className="text-slate-600 transition-colors hover:text-indigo-600">
            {t("How It Works", "工作原理")}
          </a>
          <a href="/#pricing" className="text-slate-600 transition-colors hover:text-indigo-600">
            {t("Pricing", "定价")}
          </a>
          <Link
            to="/classroom"
            className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-indigo-600"
          >
            <Users className="h-4 w-4 text-amber-500" />
            {t("Classroom", "教室座位")}
          </Link>
          <Link
            to="/guide"
            className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-indigo-600"
          >
            <BookOpen className="h-4 w-4 text-indigo-600" />
            {t("User Guide", "使用说明")}
          </Link>
          <Link
            to="/trust"
            className="inline-flex items-center gap-1.5 text-slate-600 transition-colors hover:text-emerald-600"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            {t("School Privacy", "学校隐私")}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <LanguageSwitch />
          <Link
            to="/play/demo-ecosystems"
            className="hidden rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700 lg:inline-flex"
          >
            {t("Live Board", "试玩棋盘")}
          </Link>
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500"
          >
            <Sparkles className="h-4 w-4" />
            {t("Launch Studio", "进入工作室")}
          </Link>
        </div>
      </div>
    </header>
  );
}
