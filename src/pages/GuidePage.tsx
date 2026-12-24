import {
  AlertTriangle,
  BookOpen,
  Check,
  Clock,
  KeyRound,
  LayoutGrid,
  Monitor,
  Play,
  Save,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Users,
  Wand2,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LanguageSwitch } from "../components/LanguageSwitch";
import { Navbar } from "../components/Navbar";
import { useT } from "../i18n/useT";

interface GuideSectionProps {
  id: string;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}

function GuideSection({ id, icon, title, children }: GuideSectionProps) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-slate-900">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          {icon}
        </span>
        {title}
      </h2>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}

interface StepListProps {
  items: readonly string[];
}

function StepList({ items }: StepListProps) {
  return (
    <ol className="space-y-2.5">
      {items.map((item, index) => (
        <li key={item} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-extrabold text-white">
            {index + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

function BulletList({ items }: StepListProps) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function GuidePage() {
  const { t } = useT();

  const toc: ReadonlyArray<{ id: string; label: string }> = [
    { id: "quick-start", label: t("Quick Start", "快速上手") },
    { id: "studio", label: t("Create a Game", "创建游戏") },
    { id: "board", label: t("Run the Board", "进行游戏") },
    { id: "dock", label: t("Teacher Dock", "教师工具条") },
    { id: "classroom", label: t("Classroom & Praise Cards", "教室座位与表扬卡") },
    { id: "roster", label: t("Safe Roster Rules", "名单隐私规则") },
    { id: "byok", label: t("Use Your Own API Key", "使用自己的 API Key") },
    { id: "saving", label: t("Saving & Recovery", "保存与恢复") },
    { id: "faq", label: t("Tips & FAQ", "技巧与常见问题") },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar variant="light" />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <BookOpen className="h-4 w-4" />
            {t("User Guide", "使用说明")}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t("Run your first classroom game in 3 minutes", "3 分钟开始你的第一堂游戏课")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {t(
              "ClassSpark is a teacher-only tool. You control everything from one screen — students just play at the whiteboard. No student accounts, no student devices needed.",
              "ClassSpark 是纯教师端工具。所有操作都在老师的一块屏幕上完成，学生只需在白板前参与——无需学生账号，也无需学生设备。",
            )}
          </p>

          <nav aria-label={t("On this page", "本页目录")} className="mt-5 flex flex-wrap gap-2">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="space-y-6">
          <GuideSection
            id="quick-start"
            icon={<Sparkles className="h-5 w-5" />}
            title={t("Quick Start (no login)", "快速上手（无需登录）")}
          >
            <StepList
              items={[
                t(
                  "Click “Try Instant Demo (No Login)” on the home page, or open the Studio from the top bar.",
                  "在首页点击“立即试玩 Demo（无需登录）”，或从顶部导航进入工作室。",
                ),
                t(
                  "Pick a grade (3–8), type a topic or paste a passage, and optionally add a standard such as NGSS 5-PS1-3.",
                  "选择年级（3–8），输入主题或粘贴课文，也可选填课标，例如 NGSS 5-PS1-3。",
                ),
                t(
                  "Choose one of 6 interactive game engines (Battle Grid, Touch Sort / Timeline, Escape Lock, Four Corners, Vocab Match, or Step Explorer), pick a grade (3–8), and optionally add a standard such as NGSS 5-PS1-3.",
                  "从 6 种互动引擎（抢答棋盘、触屏分类/时间轴、密码箱闯关、四角辩论、词汇配对、分步讲解）中任选一种，选择年级（3–8）并可选填课标，例如 NGSS 5-PS1-3。",
                ),
                t(
                  "Click “Generate Interactive Deck”. Demo Mode takes about 2 seconds and needs no API key — or pick any of the 93 North American curriculum templates directly.",
                  "点击“生成互动课件”。Demo 模式约 2 秒完成，无需 API Key；也可直接从模板馆挑选 93 套北美课标模板。",
                ),
                t(
                  "Optionally edit any question, answer, hint, or prompt right inside the Studio preview.",
                  "可选：在工作室预览区直接编辑题目、答案、提示或讨论句式。",
                ),
                t(
                  "Click “Launch Fullscreen Whiteboard”, then choose 16:9 Board or 13\" Chromebook view to project it.",
                  "点击“启动全屏白板”，选择 16:9 教室白板或 13 寸 Chromebook 视图即可开玩。",
                ),
              ]}
            />
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500"
              >
                <Wand2 className="h-4 w-4" />
                {t("Open Studio", "打开工作室")}
              </Link>
              <Link
                to="/play/demo-ecosystems"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:border-indigo-300"
              >
                <Play className="h-4 w-4 text-indigo-600" />
                {t("Play the 5th Grade Science board", "试玩 5 年级科学棋盘")}
              </Link>
            </div>
          </GuideSection>

          <GuideSection
            id="studio"
            icon={<LayoutGrid className="h-5 w-5" />}
            title={t("Create a Game in the Studio", "在工作室创建游戏")}
          >
            <BulletList
              items={[
                t(
                  "Template Gallery (93 Templates): browse 93 North American Grade 3–8 templates across Science (NGSS), Math (CCSS), ELA, Social Studies (C3), ESL/ELL (WIDA), and SEL & Routines — interleaved across all 6 interactive engines.",
                  "模板馆（93 套模板）：覆盖科学（NGSS）、数学（CCSS）、阅读写作、社会历史（C3）、双语 ESL（WIDA）与 SEL 课堂常规，完整分布于 6 大互动引擎。",
                ),
                t(
                  "Demo Mode (default): no API key needed. ClassSpark matches your topic to high-quality built-in decks across all 6 engines without external requests.",
                  "Demo 模式（默认）：无需 API Key。ClassSpark 会把你的主题智能匹配到 6 大引擎的高质量内置模板，无需外部请求。",
                ),
                t(
                  "BYOK API Mode: use your own OpenAI-compatible key to generate a brand-new structured JSON deck from your own text. Every response is validated with Zod; if it fails you can retry or switch to Demo Mode.",
                  "BYOK API 模式：使用你自己的 OpenAI 兼容 Key，根据你的文本生成全新结构化 JSON 课件。返回结果经 Zod 严格校验；失败时可重试或切回 Demo 模式。",
                ),
                t(
                  "Your Deck Library lists all saved decks. Use Edit to tweak, Present to launch, or the trash icon to delete. “Restore 5 Starter Decks” brings back the curated starter set.",
                  "“我的课件”列出所有已保存的课件：编辑可修改，放映可直接上课，垃圾桶图标可删除。“恢复 5 套示例课件”可找回初始样板。",
                ),
              ]}
            />
          </GuideSection>

          <GuideSection
            id="board"
            icon={<Monitor className="h-5 w-5" />}
            title={t("Run the Board in Class", "课堂上进行游戏")}
          >
            <StepList
              items={[
                t(
                  "Click any tile. A full-screen question card opens. Daily Double tiles show a surprise splash first and are worth 2× points.",
                  "点击任意格子，会弹出全屏题目卡。Daily Double 格子会先出现惊喜特效，分值翻倍（2×）。",
                ),
                t(
                  "Use “Show Hint” for a nudge and “Reveal Answer” when students are ready.",
                  "需要引导时点击“显示提示”，学生答完后点击“翻转看答案”。",
                ),
                t(
                  "Tap the winning team’s button at the bottom to award the points (with a celebration and sound). Tap “No Points” if nobody got it.",
                  "点击底部获胜小组的按钮为其加分（附带庆祝动效与音效）；无人答对则点击“无分”。",
                ),
                t(
                  "Answered tiles turn gray. Use “Reset Board” in the top bar for a rematch, and the Fullscreen button to project. Press Esc to close a question card.",
                  "答过的格子会变灰。顶部“重置棋盘”可重新开始，全屏按钮用于投屏；按 Esc 可关闭题目卡。",
                ),
              ]}
            />
          </GuideSection>

          <GuideSection
            id="dock"
            icon={<Users className="h-5 w-5" />}
            title={t("Floating Teacher Dock", "悬浮教师工具条")}
          >
            <p>
              {t(
                "The dock stays at the bottom of the board, so you never switch tabs. Tap a button to open a tool; tap it again (or “Collapse”) to hide it.",
                "工具条常驻在棋盘底部，无需切换标签页。点击按钮展开工具，再次点击（或“收起”）即可隐藏。",
              )}
            </p>
            <BulletList
              items={[
                t(
                  "Teams: 2–6 teams with custom names and colors. Use +100 / −100 for manual adjustments, or Reset All Scores.",
                  "小组：支持 2–6 个小组，可自定义名称与颜色；用 +100 / −100 手动调分，或一键清零。",
                ),
                t(
                  "Picker: spin a random student. Keep “No repeats this round” on so everyone gets a turn; press Reset Round to start over.",
                  "抽人：随机抽取学生。开启“本轮不重复”可确保人人有机会；点击“重置本轮”重新开始。",
                ),
                t(
                  "Timer: presets of 30s, 1m, 3m and 5m with Pause and Reset. It keeps counting while collapsed and beeps at zero.",
                  "计时器：提供 30 秒 / 1 分 / 3 分 / 5 分预设，可暂停与重置；收起后仍会继续倒计时，归零时蜂鸣提示。",
                ),
                t(
                  "Speaker icon: one-tap mute for all sound effects, so there are no awkward surprises.",
                  "喇叭图标：一键静音全部音效，避免课堂尴尬。",
                ),
              ]}
            />
          </GuideSection>

          <GuideSection
            id="classroom"
            icon={<Users className="h-5 w-5" />}
            title={t("Classroom Hub & Praise Cards", "拟物教室座位与多语言表扬卡")}
          >
            <BulletList
              items={[
                t(
                  "Walk-in Periods: create multiple classes (Period 1, Period 2, etc.) and switch in one click.",
                  "走班制多班级：支持创建多个教学班（如第一节、第二节）并一键切换。",
                ),
                t(
                  "Board vs. Teacher View: flip the room 180° to match standing at the podium or looking at the board.",
                  "白板视角 / 老师视角：支持 180° 翻转教室，匹配站在讲台或面对白板的视角。",
                ),
                t(
                  "Positive Stars Only: click any student to award positive habit stars (Teamwork, Great Question, Helped a Peer, Focused Effort) or give the whole class +1 ★. There are no rankings or negative scores.",
                  "仅正向鼓励星：点击任意学生发放鼓励星（团队合作、善于提问、友善互助、专注努力），或给全班 +1 ★。绝无排名与扣分榜单。",
                ),
                t(
                  "Multilingual Praise Cards: generate a warm praise card translated into English, Spanish, Chinese, or French, and download it as a PNG or copy the message — rendered 100% locally.",
                  "多语言表扬卡：一键翻译成英语、西班牙语、简体中文或法语，支持下载 PNG 图片或复制文本，100% 在本地浏览器生成。",
                ),
                t(
                  "Sync to Game Picker: push the active class’s safe initials straight into the Live Whiteboard Game Random Picker.",
                  "同步至游戏抽人器：把当前班级的安全姓名缩写一键同步到白板游戏的随机点名器。",
                ),
              ]}
            />
          </GuideSection>

          <GuideSection
            id="roster"
            icon={<ShieldCheck className="h-5 w-5" />}
            title={t("Safe Roster Rules (Zero-PII)", "名单隐私规则（零个人信息）")}
          >
            <p>
              {t(
                "Open Picker → “Edit Local Roster”. Enter First Name + Last Initial only — one per line or separated by commas. The roster is saved only in your browser.",
                "打开“抽人”→“编辑本地名单”。只输入“名字 + 姓氏首字母”，每行一个或用逗号分隔。名单仅保存在你的浏览器本地。",
              )}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <Check className="h-4 w-4" />
                  {t("Allowed", "允许")}
                </p>
                <p className="mt-1 font-mono text-xs text-emerald-900">Leo M., Maya R., Noah K.</p>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <p className="flex items-center gap-1.5 font-bold text-rose-900">
                  <X className="h-4 w-4" />
                  {t("Blocked automatically", "会被自动拦截")}
                </p>
                <p className="mt-1 font-mono text-xs text-rose-900">
                  leo@school.edu · 555-123-4567 · 123-45-6789 · 102938
                </p>
              </div>
            </div>
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              {t(
                "If an entry contains an email, a phone number, or 6+ digits in a row, saving is blocked and you’ll see a friendly reminder. Nothing is stored until you fix it.",
                "如果某条内容包含邮箱、电话或连续 6 位以上数字，保存会被拦截并给出温和提示；修正前不会保存任何内容。",
              )}
            </p>
          </GuideSection>

          <GuideSection
            id="byok"
            icon={<KeyRound className="h-5 w-5" />}
            title={t("Use Your Own API Key (BYOK)", "使用自己的 API Key（BYOK）")}
          >
            <StepList
              items={[
                t(
                  "In the Studio, click “API Key Settings”.",
                  "在工作室点击“API Key 设置”。",
                ),
                t(
                  "Enter the Base URL (default https://api.openai.com/v1), your API key, and a model name such as gpt-4o-mini. Any OpenAI-compatible provider works.",
                  "填写 Base URL（默认 https://api.openai.com/v1）、你的 API Key 和模型名（如 gpt-4o-mini）。任何 OpenAI 兼容服务均可使用。",
                ),
                t(
                  "Save, then switch to “BYOK API Mode” and generate. When the interface is set to 中文, new boards are written in Chinese.",
                  "保存后切换到“BYOK API 模式”再生成。当界面语言为中文时，新生成的棋盘内容将使用中文。",
                ),
              ]}
            />
            <p className="rounded-xl bg-slate-100 p-3 text-xs text-slate-700">
              {t(
                "Your key stays in this browser’s localStorage and is sent only to the Base URL you entered. Some providers block direct browser calls (CORS) — if you see a network error, try another provider or use Demo Mode.",
                "你的 Key 只保存在本浏览器的 localStorage 中，并且只会发送到你填写的 Base URL。部分服务商会拦截浏览器直连（CORS）——若出现网络错误，请更换服务商或使用 Demo 模式。",
              )}
            </p>
          </GuideSection>

          <GuideSection
            id="saving"
            icon={<Save className="h-5 w-5" />}
            title={t("Saving & Recovery", "保存与恢复")}
          >
            <BulletList
              items={[
                t(
                  "Boards, answered tiles, team scores, your roster, mute setting and language are saved automatically in your browser.",
                  "棋盘、已答格子、小组分数、名单、静音设置和语言偏好都会自动保存在你的浏览器中。",
                ),
                t(
                  "If the page refreshes or Wi-Fi drops mid-game, reopen ClassSpark and click “Resume Game” to continue exactly where you left off.",
                  "如果游戏中途刷新页面或断网，重新打开 ClassSpark 并点击“继续游戏”，即可从中断处继续。",
                ),
                t(
                  "Data lives on this device only. Clearing browser data removes it, so use the same browser and device for class.",
                  "数据仅保存在本设备上。清除浏览器数据会一并删除，因此上课请使用同一浏览器和设备。",
                ),
              ]}
            />
          </GuideSection>

          <GuideSection
            id="faq"
            icon={<Clock className="h-5 w-5" />}
            title={t("Tips & FAQ", "技巧与常见问题")}
          >
            <div className="space-y-4">
              <div>
                <p className="font-bold text-slate-900">
                  {t("Do students need accounts or devices?", "学生需要账号或设备吗？")}
                </p>
                <p>
                  {t(
                    "No. You run everything from the teacher screen. ClassSpark never collects student accounts, emails, or grades.",
                    "不需要。所有操作都在老师的屏幕上完成，ClassSpark 不收集学生账号、邮箱或成绩。",
                  )}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  {t("Why are the Demo boards in English?", "为什么 Demo 棋盘是英文的？")}
                </p>
                <p>
                  {t(
                    "They are aligned to US standards (NGSS, CCSS, C3) for Grade 3–8. For Chinese content, use BYOK mode with the interface set to 中文, or edit any clue by hand.",
                    "它们对应美国 3–8 年级课标（NGSS、CCSS、C3）。若需要中文内容，请在界面设为中文的情况下使用 BYOK 模式，或手动编辑任意题目。",
                  )}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  {t("Does it work on a SMART Board or Chromebook?", "支持 SMART 白板或 Chromebook 吗？")}
                </p>
                <p>
                  {t(
                    "Yes. The board uses large high-contrast text for 16:9 screens and 13-inch laptops. Use any modern browser (Chrome recommended) and press Fullscreen.",
                    "支持。棋盘采用大字号高对比度设计，适配 16:9 大屏与 13 寸笔记本。使用任意现代浏览器（推荐 Chrome）并点击全屏即可。",
                  )}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  {t("Can I switch language any time?", "可以随时切换语言吗？")}
                </p>
                <p>
                  {t(
                    "Yes. Use the EN / 中文 switcher at the bottom of this User Guide, or add ?lang=zh / ?lang=en to any URL. Your choice is saved locally.",
                    "可以。你可以在本使用说明页面底部使用 EN / 中文 切换器，或在任意网址后加上 ?lang=zh / ?lang=en，选择会自动保存在本地。",
                  )}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Shuffle className="h-4 w-4 text-amber-500" />
                  {t("Quick tip", "小技巧")}
                </p>
                <p>
                  {t(
                    "Set a 1-minute timer for each clue and use the Picker to choose who speaks for the team — it keeps every student involved.",
                    "每道题设置 1 分钟计时，并用抽人工具选出小组代表发言，让每位学生都参与进来。",
                  )}
                </p>
              </div>
            </div>
          </GuideSection>
        </div>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
          <div className="text-xs text-slate-600">
            <p className="font-bold text-slate-900">
              {t("Interface Language / 界面语言", "界面语言 / Interface Language")}
            </p>
            <p className="mt-0.5">
              {t(
                "Tip: Top navbars default to pure English for US classrooms. Switch anytime here or via ?lang=zh / ?lang=en.",
                "提示：顶部导航栏默认保持纯英文界面，适合美国课堂展示。随时在此处切换，或使用网址参数 ?lang=zh / ?lang=en。",
              )}
            </p>
          </div>
          <LanguageSwitch forceVisible />
        </footer>
      </main>
    </div>
  );
}
