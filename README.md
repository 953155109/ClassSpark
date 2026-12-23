# ClassSpark

**English** | [中文](#中文说明)

Turn any lesson, passage, or US state standard (CCSS / NGSS) into a live classroom whiteboard game in 30 seconds — built for **Grade 3–8** educators with **100% Zero-Student-PII** and zero student logins required.

The interface is fully bilingual. Use the **EN / 中文** switch in the top bar (also available on the game board); your choice is remembered.

## Key Features

- **Landing (`/`), User Guide (`/guide`) & School Privacy (`/trust`)**: pricing (`Free`, `Teacher Pro`, `School Pack`), 1-click **Principal Request Letter & Price Quote** (always generated in English for US schools), and a printable IT privacy summary.
- **AI Game Studio (`/app`)**: Demo Mode (no API key, 3 built-in curriculum boards) and BYOK OpenAI-compatible mode with strict Zod validation (`JeopardyEngineSchema.safeParse()`); Loading / Empty / Error / Recovery states; inline editing.
- **Fullscreen Battle Grid (`/play/:deckId`)**: high-contrast 4×4 board, hints, answer reveal, Daily Double, confetti, Reset Board, Fullscreen API.
- **Floating Teacher Dock**: Team Scoreboard (2–6 teams), Zero-PII Random Name Picker, Classroom Timer, Mute toggle (offline Web Audio synthesis).
- **Live Classroom Hub (`/classroom`)**: skeuomorphic seating chart with walk-in period tabs, drag-and-drop or click-to-swap desks, Board/Teacher perspective flip, random seat spotlight, positive-only classroom stars (no rankings), Sync to Game Picker, and **1-click Multilingual Praise Cards** (English, Spanish, Chinese, French) exported locally as PNG.

## How to Use (3 minutes)

1. Open the app and click **Try Instant Demo (No Login)**.
2. In the Studio pick a grade (3–8), enter a topic or paste a passage, optionally add a standard (e.g. `NGSS 5-PS1-3`), then click **Generate Jeopardy Battle**.
3. (Optional) Click any tile in the preview to edit the question, answer, hint, or Daily Double.
4. Click **Launch Fullscreen Whiteboard**, then **Fullscreen** to project.
5. Click a tile → use **Show Hint** / **Reveal Answer** → tap the winning team to award points (Daily Double = 2×). Tap **No Points** if nobody got it. `Esc` closes a question card.
6. Use the bottom **Teacher Dock**: **Teams** (score), **Picker** (random student, "No repeats this round"), **Timer** (30s / 1m / 3m / 5m), speaker icon (mute).
7. Roster rule: enter **First Name + Last Initial** only (e.g. `Leo M.`). Emails, phone numbers, SSNs and 6+ consecutive digits are blocked automatically.
8. Refreshed or lost Wi-Fi? Reopen the app and click **Resume Game**. Data is stored only in this browser's `localStorage`.

**BYOK mode:** Studio → *API Key Settings* → enter Base URL (default `https://api.openai.com/v1`), API key and model → switch to *BYOK API Mode*. When the UI language is 中文, new boards are generated in Chinese. Built-in Demo boards stay in English (US Grade 3–8 standards).

## Tech Stack

React 19 + TypeScript (`strict`, no `any`, no unsafe `as`) · Vite 6 · Tailwind CSS · Zustand · Zod · React Router 7 · Lucide React

## Development

```bash
pnpm install
pnpm dev
pnpm exec tsc --noEmit
pnpm build
```

---

## 中文说明

**ClassSpark**：30 秒把任意课文、主题或美国州课标（CCSS / NGSS）变成可投屏到教室白板的互动抢答游戏，面向美国 3–8 年级教师，**学生零登录、零个人信息**。

界面支持中英双语：点击顶部栏的 **EN / 中文** 切换（游戏棋盘页同样有），选择会被记住。

### 使用说明（3 分钟）

1. 打开应用，点击 **“立即试玩 Demo（无需登录）”**。
2. 在工作室选择年级（3–8），输入主题或粘贴课文，可选填课标（如 `NGSS 5-PS1-3`），点击 **“生成 Jeopardy 对战”**。
3. （可选）点击预览棋盘中的任意格子，修改题目、答案、提示或 Daily Double。
4. 点击 **“启动全屏白板”**，再点 **“全屏”** 投屏。
5. 点击格子 → **显示提示 / 翻转看答案** → 点击获胜小组加分（Daily Double 为 2 倍）；无人答对点 **“无人得分”**；按 `Esc` 关闭题目卡。
6. 底部 **教师工具条**：**小组**（计分，2–6 组）、**抽人**（随机点名，可“本轮不重复”）、**计时**（30 秒 / 1 分 / 3 分 / 5 分）、喇叭图标（静音）。
7. 名单规则：只输入 **“名字 + 姓氏首字母”**（如 `Leo M.`）。邮箱、电话、SSN、连续 6 位以上数字会被自动拦截。
8. 刷新或断网后，重新打开应用点击 **“继续游戏”** 即可恢复。数据只保存在本浏览器的 `localStorage`。

**BYOK 模式**：工作室 → *API Key 设置* → 填写 Base URL（默认 `https://api.openai.com/v1`）、API Key 与模型 → 切换到 *BYOK API 模式*。界面为中文时，新生成的棋盘使用中文；内置 Demo 棋盘保持英文（对应美国 3–8 年级课标）。

**拟物教室与多语言表扬卡（`/classroom`）**：支持走班制多班级切换、白板/老师视角 180° 翻转、拖拽/点选调座、随机点座位聚光灯、仅正向鼓励星（无排名）、一键同步名单至游戏抽人器，以及纯本地渲染导出的多语言表扬卡（英语、西班牙语、简体中文、法语）。
