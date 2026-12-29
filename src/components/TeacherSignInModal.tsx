import { CheckCircle2, Mail, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "../i18n/useT";
import { DEMO_GOOGLE_ACCOUNTS } from "../schemas/authSchema";
import { useTeacherAuthStore } from "../store/useTeacherAuthStore";
import {
  isLiveGoogleOAuthConfigured,
  signInWithLiveGoogleOAuth,
} from "../utils/googleAuth";

export function GoogleLogoSvg({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.21 7.21 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

interface TeacherSignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignedIn?: () => void;
}

export function TeacherSignInModal({
  isOpen,
  onClose,
  onSignedIn,
}: TeacherSignInModalProps) {
  const { t, lang } = useT();
  const signInWithGoogle = useTeacherAuthStore((state) => state.signInWithGoogle);
  const signInWithEmail = useTeacherAuthStore((state) => state.signInWithEmail);

  const [showAccounts, setShowAccounts] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const liveOAuthReady = isLiveGoogleOAuthConfigured();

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

  if (!isOpen) {
    return null;
  }

  const primaryGoogle = DEMO_GOOGLE_ACCOUNTS[0];

  const handleGooglePick = (profile: { name: string; email: string; isDemo?: boolean }) => {
    signInWithGoogle({ ...profile, isDemo: profile.isDemo ?? true });
    setShowAccounts(false);
    setEmailError(null);
    setOauthError(null);
    onSignedIn?.();
    onClose();
  };

  const handleLiveGoogleSignIn = async () => {
    setOauthError(null);
    setOauthLoading(true);
    const result = await signInWithLiveGoogleOAuth();
    setOauthLoading(false);
    if (!result.ok) {
      setOauthError(result.error);
      return;
    }
    handleGooglePick({ ...result.profile, isDemo: false });
  };

  const handleEmailSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = signInWithEmail(emailInput);
    if (!ok) {
      setEmailError(
        t(
          "Please enter a valid school email address.",
          "请输入有效的学校邮箱地址。",
        ),
      );
      return;
    }
    setEmailError(null);
    setEmailInput("");
    onSignedIn?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-signin-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("Teacher-Only Sign-In", "仅限教师登录")}
            </span>
            <h2
              id="teacher-signin-title"
              className="mt-2 text-xl font-extrabold text-slate-900"
            >
              {t(
                "Sign in to ClassSpark",
                "登录 ClassSpark 教师工作台",
              )}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {liveOAuthReady
                ? t(
                    "Sign in with your Google Workspace teacher account (openid/email/profile only). Students never need accounts.",
                    "使用教师 Google 教育账号安全登录（仅申请 openid/email/profile），学生永远无需账号。",
                  )
                : t(
                    "Local Demo Preview: Try a simulated Google Workspace teacher persona (no live Google OAuth yet). Students never need accounts.",
                    "本地演示预览：可体验模拟的 Google 教育账号身份（暂未接入真实 Google OAuth），学生永远无需账号。",
                  )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close sign in dialog", "关闭登录弹窗")}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* #1 Primary Login Position: Google SSO */}
        <div className="mt-5 space-y-2.5">
          {liveOAuthReady ? (
            <button
              type="button"
              disabled={oauthLoading}
              onClick={() => void handleLiveGoogleSignIn()}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-slate-900 bg-white px-4 py-3.5 text-sm font-extrabold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md disabled:opacity-60"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <GoogleLogoSvg className="h-5 w-5 shrink-0" />
                <span className="truncate">
                  {oauthLoading
                    ? t("Connecting to Google...", "正在连接 Google...")
                    : t("Continue with Google", "使用 Google 账号登录")}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-800">
                Live OAuth
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (primaryGoogle !== undefined) {
                  handleGooglePick({ ...primaryGoogle, isDemo: true });
                }
              }}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-slate-900 bg-white px-4 py-3.5 text-sm font-extrabold text-slate-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <GoogleLogoSvg className="h-5 w-5 shrink-0" />
                <span className="truncate">
                  {t(
                    "Preview Demo Workspace Persona",
                    "预览示例 Google 教育账号",
                  )}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-800">
                Demo Preview
              </span>
            </button>
          )}

          {oauthError !== null ? (
            <p role="alert" className="text-center text-xs font-semibold text-rose-600">
              {oauthError}
            </p>
          ) : null}

          <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {t(
              "Scopes: openid · email · profile only • Zero Student Accounts",
              "仅申请基础权限：openid · email · profile • 零学生账号",
            )}
          </p>

          <button
            type="button"
            onClick={() => setShowAccounts((prev) => !prev)}
            className="w-full text-center text-[11px] font-semibold text-indigo-600 hover:underline"
          >
            {showAccounts
              ? t("Hide demo Workspace accounts", "收起示例教育账号")
              : t(
                  "Switch demo Google Workspace account",
                  "切换示例 Google 教育账号",
                )}
          </button>

          {showAccounts ? (
            <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-2.5">
              {DEMO_GOOGLE_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  onClick={() => handleGooglePick(acct)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-transparent bg-white px-3 py-2 text-left transition hover:border-indigo-300"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-slate-900">
                      {acct.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {acct.email}
                    </p>
                    <p className="truncate text-[10px] font-semibold text-indigo-600">
                      {lang === "zh" ? acct.roleZh : acct.roleEn}
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-amber-800">
                      Demo Preview
                    </span>
                    <GoogleLogoSvg className="h-4 w-4 shrink-0" />
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Secondary Divider */}
        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            {t("Or sign in with school email", "或使用学校邮箱")}
          </span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-2.5">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={emailInput}
              onChange={(e) => {
                setEmailInput(e.target.value);
                if (emailError !== null) setEmailError(null);
              }}
              placeholder={t("teacher@school.edu", "teacher@school.edu")}
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-indigo-500"
            />
          </div>
          {emailError !== null ? (
            <p className="text-xs font-semibold text-rose-600">{emailError}</p>
          ) : null}
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-600"
          >
            {t("Continue with Email", "使用邮箱继续")}
          </button>
        </form>

        <p className="mt-4 text-center text-[10px] text-slate-400">
          {t(
            "MVP Demo: Authentication runs locally in your browser via Zod-validated storage — no password is sent anywhere.",
            "MVP 演示：登录状态仅在本地浏览器通过 Zod 校验保存，不会上传任何密码。",
          )}
        </p>
      </div>
    </div>
  );
}
