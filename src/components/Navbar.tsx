import {
  BookOpen,
  LogOut,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useT } from "../i18n/useT";
import { getTeacherInitials } from "../schemas/authSchema";
import { useTeacherAuthStore } from "../store/useTeacherAuthStore";
import { LanguageSwitch } from "./LanguageSwitch";
import { GoogleLogoSvg, TeacherSignInModal } from "./TeacherSignInModal";

interface NavbarProps {
  variant?: "light" | "slate";
}

export function Navbar({ variant = "light" }: NavbarProps) {
  const { t } = useT();
  const isLight = variant === "light";
  const teacher = useTeacherAuthStore((state) => state.teacher);
  const signOut = useTeacherAuthStore((state) => state.signOut);
  const [signInOpen, setSignInOpen] = useState(false);

  return (
    <>
      <header
        className={`no-print sticky top-0 z-40 border-b backdrop-blur-md ${
          isLight
            ? "border-slate-200/80 bg-white/90 text-slate-900"
            : "border-slate-800 bg-slate-950/90 text-white"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-amber-300 shadow-sm shadow-indigo-500/30">
              <Zap className="h-5 w-5 fill-amber-300" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Class<span className="text-indigo-600">Spark</span>
            </span>
            <span className="hidden rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 xl:inline-block">
              {t("Grade 3–8", "3–8 年级")}
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium lg:flex">
            <Link
              to="/launch"
              className="inline-flex items-center gap-1.5 font-bold text-indigo-600 transition-colors hover:text-indigo-500"
            >
              <Rocket className="h-4 w-4" />
              {t("3-Min Launch", "3 分钟开课")}
            </Link>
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

          <div className="flex items-center gap-2">
            <LanguageSwitch />

            {teacher === null ? (
              <button
                type="button"
                onClick={() => setSignInOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-800 shadow-sm transition hover:border-indigo-400 hover:bg-slate-50 sm:text-sm"
              >
                <GoogleLogoSvg className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">
                  {t("Google Sign In", "Google 登录")}
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-2 py-1">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-[11px] font-black text-white">
                  {getTeacherInitials(teacher.name)}
                </span>
                <span className="hidden max-w-[110px] truncate text-xs font-bold text-slate-800 sm:inline">
                  {teacher.name}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  title={t("Sign out", "退出登录")}
                  aria-label={t("Sign out", "退出登录")}
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-500 sm:px-4 sm:text-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">
                {t("Launch Studio", "进入工作室")}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <TeacherSignInModal
        isOpen={signInOpen}
        onClose={() => setSignInOpen(false)}
      />
    </>
  );
}
