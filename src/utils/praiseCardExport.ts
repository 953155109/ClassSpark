import { z } from "zod";
import type { TeamColor } from "../schemas/appSchema";
import { TEAM_COLOR_HEX } from "../components/StudentAvatar";

export const PraiseLangSchema = z.enum(["en", "es", "zh", "fr"]);
export type PraiseLang = z.infer<typeof PraiseLangSchema>;

export const PraisePresetIdSchema = z.enum([
  "teamwork",
  "curiosity",
  "kindness",
  "growth",
  "creativity",
]);
export type PraisePresetId = z.infer<typeof PraisePresetIdSchema>;

export interface PraiseLanguageMeta {
  code: PraiseLang;
  label: string;
  nativeLabel: string;
  headerBadge: string;
  fromLabel: string;
  dateLabel: string;
  starsLabel: (count: number) => string;
  footerNote: string;
  locale: string;
}

export const PRAISE_LANGUAGES: readonly [PraiseLanguageMeta, ...PraiseLanguageMeta[]] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    headerBadge: "POSITIVE CLASSROOM MOMENT",
    fromLabel: "From",
    dateLabel: "Date",
    starsLabel: (count) => `${count} positive ${count === 1 ? "star" : "stars"} earned in class`,
    footerNote: "ClassSpark • Zero-Student-PII Classroom Note (Generated Locally)",
    locale: "en-US",
  },
  {
    code: "es",
    label: "Spanish",
    nativeLabel: "Español",
    headerBadge: "MOMENTO POSITIVO EN CLASE",
    fromLabel: "De",
    dateLabel: "Fecha",
    starsLabel: (count) => `${count} ${count === 1 ? "estrella positiva" : "estrellas positivas"} en clase`,
    footerNote: "ClassSpark • Nota Escolar Sin Datos Privados (Generada Localmente)",
    locale: "es-ES",
  },
  {
    code: "zh",
    label: "Chinese",
    nativeLabel: "简体中文",
    headerBadge: "课堂正向表扬卡",
    fromLabel: "来自老师",
    dateLabel: "日期",
    starsLabel: (count) => `课堂累计获得 ${count} 颗鼓励星`,
    footerNote: "ClassSpark • 零学生隐私课堂鼓励卡（纯本地生成）",
    locale: "zh-CN",
  },
  {
    code: "fr",
    label: "French",
    nativeLabel: "Français",
    headerBadge: "MOMENT POSITIF EN CLASSE",
    fromLabel: "De la part de",
    dateLabel: "Date",
    starsLabel: (count) => `${count} ${count === 1 ? "étoile positive" : "étoiles positives"} en classe`,
    footerNote: "ClassSpark • Note Scolaire Sans Données Privées (Générée Localement)",
    locale: "fr-FR",
  },
];

export interface PraiseLocalizedCopy {
  title: string;
  body: string;
}

export interface PraisePreset {
  id: PraisePresetId;
  emoji: string;
  labelEn: string;
  labelZh: string;
  copy: Readonly<Record<PraiseLang, PraiseLocalizedCopy>>;
}

export const PRAISE_PRESETS: readonly [PraisePreset, ...PraisePreset[]] = [
  {
    id: "teamwork",
    emoji: "🤝",
    labelEn: "Teamwork",
    labelZh: "团队合作",
    copy: {
      en: {
        title: "Awesome Team Player!",
        body: "Today in class, {name} listened closely, encouraged teammates, and helped the whole group succeed together.",
      },
      es: {
        title: "¡Excelente Compañero de Equipo!",
        body: "Hoy en clase, {name} escuchó con atención, animó a sus compañeros y ayudó a todo el grupo a tener éxito juntos.",
      },
      zh: {
        title: "超棒的团队伙伴！",
        body: "今天的课堂上，{name} 认真倾听、鼓励同伴，带动整个小组一起顺利完成了任务。",
      },
      fr: {
        title: "Super Esprit d'Équipe !",
        body: "Aujourd'hui en classe, {name} a écouté attentivement, encouragé ses camarades et aidé tout le groupe à réussir ensemble.",
      },
    },
  },
  {
    id: "curiosity",
    emoji: "💡",
    labelEn: "Great Question",
    labelZh: "善于提问",
    copy: {
      en: {
        title: "Curious Thinker!",
        body: "{name} asked a thoughtful question today that sparked a great classroom discussion for everyone.",
      },
      es: {
        title: "¡Pensador Curioso!",
        body: "{name} hizo hoy una pregunta muy interesante que inspiró una excelente conversación en toda la clase.",
      },
      zh: {
        title: "充满好奇心的小思考者！",
        body: "{name} 今天提出了一个很有深度的好问题，带动全班展开了精彩的讨论。",
      },
      fr: {
        title: "Esprit Curieux !",
        body: "{name} a posé aujourd'hui une excellente question qui a lancé une très belle discussion dans toute la classe.",
      },
    },
  },
  {
    id: "kindness",
    emoji: "🌟",
    labelEn: "Kindness & Respect",
    labelZh: "友善互助",
    copy: {
      en: {
        title: "Kindness Shines Bright!",
        body: "Thank you, {name}, for showing kindness and respect and making our classroom feel welcoming today.",
      },
      es: {
        title: "¡Tu Amabilidad Brilla!",
        body: "Gracias, {name}, por mostrar amabilidad y respeto, y por hacer que nuestra clase se sienta acogedora hoy.",
      },
      zh: {
        title: "友善与尊重闪闪发光！",
        body: "谢谢你，{name}！你今天的友善与尊重，让整个教室都变得温暖而友好。",
      },
      fr: {
        title: "La Bienveillance Brille !",
        body: "Merci, {name}, pour ta gentillesse et ton respect qui ont rendu notre classe si accueillante aujourd'hui.",
      },
    },
  },
  {
    id: "growth",
    emoji: "🚀",
    labelEn: "Growth & Effort",
    labelZh: "努力进步",
    copy: {
      en: {
        title: "Keep Growing & Shining!",
        body: "{name} stayed focused, kept trying through a tricky problem, and showed real pride in learning today.",
      },
      es: {
        title: "¡Sigue Creciendo y Brillando!",
        body: "{name} se mantuvo concentrado, siguió intentando ante un reto difícil y demostró verdadero orgullo por aprender hoy.",
      },
      zh: {
        title: "坚持努力，持续成长！",
        body: "{name} 今天非常专注，面对有难度的挑战依然坚持尝试，展现了很棒的学习韧性。",
      },
      fr: {
        title: "Quelle Belle Progression !",
        body: "{name} est resté concentré, a persévéré face à un défi difficile et a montré beaucoup de fierté dans ses apprentissages aujourd'hui.",
      },
    },
  },
  {
    id: "creativity",
    emoji: "🎨",
    labelEn: "Creative Idea",
    labelZh: "创意满满",
    copy: {
      en: {
        title: "Brilliant Creative Idea!",
        body: "{name} shared an original, creative approach during class today and inspired classmates to think in new ways.",
      },
      es: {
        title: "¡Idea Creativa Brillante!",
        body: "{name} compartió hoy una idea original y creativa en clase e inspiró a sus compañeros a pensar de nuevas maneras.",
      },
      zh: {
        title: "非常有创意的想法！",
        body: "{name} 今天在课堂上分享了一个独特而有创意的思路，启发了同学们换个角度思考。",
      },
      fr: {
        title: "Idée Créative Brillante !",
        body: "{name} a partagé aujourd'hui une idée originale et créative qui a inspiré toute la classe à penser autrement.",
      },
    },
  },
];

export interface PraiseCardParams {
  studentName: string;
  className: string;
  teamColor: TeamColor;
  stars: number;
  presetId: PraisePresetId;
  lang: PraiseLang;
  customNote: string;
  teacherSignature: string;
}

export function getPraiseLangMeta(lang: PraiseLang): PraiseLanguageMeta {
  return PRAISE_LANGUAGES.find((item) => item.code === lang) ?? PRAISE_LANGUAGES[0];
}

export function getPraisePreset(presetId: PraisePresetId): PraisePreset {
  return PRAISE_PRESETS.find((item) => item.id === presetId) ?? PRAISE_PRESETS[0];
}

export function formatPraiseContent(params: PraiseCardParams): {
  title: string;
  body: string;
  dateText: string;
  meta: PraiseLanguageMeta;
  emoji: string;
} {
  const meta = getPraiseLangMeta(params.lang);
  const preset = getPraisePreset(params.presetId);
  const localized = preset.copy[params.lang];
  const body = localized.body.replaceAll("{name}", params.studentName);
  const dateText = new Date().toLocaleDateString(meta.locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return {
    title: localized.title,
    body,
    dateText,
    meta,
    emoji: preset.emoji,
  };
}

export function buildPraiseCopyText(params: PraiseCardParams): string {
  const content = formatPraiseContent(params);
  const lines = [
    `${content.emoji} ${content.title}`,
    `${content.meta.headerBadge} · ${params.className}`,
    "",
    content.body,
  ];
  if (params.customNote.trim().length > 0) {
    lines.push("", `“${params.customNote.trim()}”`);
  }
  if (params.stars > 0) {
    lines.push("", `★ ${content.meta.starsLabel(params.stars)}`);
  }
  const teacher = params.teacherSignature.trim() || "Teacher";
  lines.push("", `${content.meta.fromLabel}: ${teacher} | ${content.meta.dateLabel}: ${content.dateText}`);
  return lines.join("\n");
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

export interface TextMeasurer {
  measureText(text: string): { width: number };
}

const MIXED_TOKEN_PATTERN =
  /[¡¿(]*[A-Za-z0-9À-ÿ]+(?:['’.-][A-Za-z0-9À-ÿ]+)*[.,!?;:)"”’]*|\s+|./gu;

/**
 * Splits mixed English/Latin + CJK text into wrap-safe tokens:
 * contiguous ASCII/Latin words stay together while individual CJK characters
 * and CJK punctuation split independently.
 */
export function tokenizeMixedText(text: string): string[] {
  return text.match(MIXED_TOKEN_PATTERN) ?? [];
}

function splitLongToken(
  ctx: TextMeasurer,
  token: string,
  maxWidth: number,
): string[] {
  const chunks: string[] = [];
  let piece = "";
  for (const ch of Array.from(token)) {
    const candidate = `${piece}${ch}`;
    if (ctx.measureText(candidate).width > maxWidth && piece.length > 0) {
      chunks.push(piece);
      piece = ch;
    } else {
      piece = candidate;
    }
  }
  if (piece.length > 0) {
    chunks.push(piece);
  }
  return chunks;
}

export function wrapTextLines(
  ctx: TextMeasurer,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim().length === 0) {
      continue;
    }
    const tokens = tokenizeMixedText(paragraph);
    let current = "";

    for (const token of tokens) {
      const isWhitespace = /^\s+$/.test(token);
      if (isWhitespace && current.length === 0) {
        continue;
      }

      const candidate = `${current}${token}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
        continue;
      }

      if (current.length > 0) {
        const trimmed = current.trimEnd();
        if (trimmed.length > 0) {
          lines.push(trimmed);
        }
        current = "";
      }

      if (isWhitespace) {
        continue;
      }

      if (ctx.measureText(token).width > maxWidth) {
        const parts = splitLongToken(ctx, token, maxWidth);
        const last = parts.pop() ?? "";
        for (const part of parts) {
          lines.push(part);
        }
        current = last;
      } else {
        current = token;
      }
    }

    const tail = current.trimEnd();
    if (tail.length > 0) {
      lines.push(tail);
    }
  }

  return lines;
}

export function exportPraiseCardPng(params: PraiseCardParams): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  const canvas = document.createElement("canvas");
  const width = 1080;
  const height = 680;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (ctx === null) {
    return false;
  }

  const accent = TEAM_COLOR_HEX[params.teamColor];
  const content = formatPraiseContent(params);
  const fontStack =
    'Inter, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, sans-serif';

  // Soft outer background
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative stars on backdrop
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `28px ${fontStack}`;
  ctx.fillText("★", 22, 42);
  ctx.fillText("★", width - 48, height - 22);

  // Main white card
  const cardX = 48;
  const cardY = 44;
  const cardW = width - 96;
  const cardH = height - 88;
  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  // Clip inside card for top accent bar
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.fillRect(cardX, cardY, cardW, 132);
  // Decorative translucent circles in header
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.arc(cardX + cardW - 60, cardY + 26, 95, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cardX + cardW - 150, cardY + 120, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle border
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header badge & class name
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = `700 18px ${fontStack}`;
  ctx.fillText(content.meta.headerBadge, cardX + 52, cardY + 52);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 32px ${fontStack}`;
  ctx.fillText(`${content.emoji}  ${params.studentName}`, cardX + 52, cardY + 98);

  // Class pill on right
  ctx.font = `700 18px ${fontStack}`;
  const classText = params.className;
  const pillW = Math.min(300, ctx.measureText(classText).width + 36);
  drawRoundedRect(ctx, cardX + cardW - pillW - 44, cardY + 34, pillW, 42, 21);
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(classText, cardX + cardW - pillW / 2 - 44, cardY + 61);
  ctx.textAlign = "left";

  // Praise title
  ctx.fillStyle = "#0f172a";
  ctx.font = `800 44px ${fontStack}`;
  ctx.fillText(content.title, cardX + 52, cardY + 210);

  // Body lines
  ctx.fillStyle = "#334155";
  ctx.font = `500 28px ${fontStack}`;
  const bodyLines = wrapTextLines(ctx, content.body, cardW - 104);
  let cursorY = cardY + 272;
  for (const line of bodyLines.slice(0, 4)) {
    ctx.fillText(line, cardX + 52, cursorY);
    cursorY += 42;
  }

  // Optional custom note box
  const note = params.customNote.trim();
  if (note.length > 0) {
    const noteLines = wrapTextLines(ctx, `“${note}”`, cardW - 148).slice(0, 2);
    const boxH = 34 + noteLines.length * 32;
    const boxY = Math.min(cursorY + 10, cardY + cardH - 165 - boxH + 40);
    drawRoundedRect(ctx, cardX + 52, boxY, cardW - 104, boxH, 18);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.font = `italic 600 22px ${fontStack}`;
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, cardX + 74, boxY + 38 + idx * 32);
    });
  }

  // Star pill if > 0
  if (params.stars > 0) {
    const starText = `★  ${content.meta.starsLabel(params.stars)}`;
    ctx.font = `700 20px ${fontStack}`;
    const starW = Math.min(cardW - 104, ctx.measureText(starText).width + 40);
    const starY = cardY + cardH - 146;
    drawRoundedRect(ctx, cardX + 52, starY, starW, 44, 22);
    ctx.fillStyle = "#fef3c7";
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#92400e";
    ctx.fillText(starText, cardX + 72, starY + 29);
  }

  // Divider line
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 52, cardY + cardH - 78);
  ctx.lineTo(cardX + cardW - 52, cardY + cardH - 78);
  ctx.stroke();

  // Footer signature + date
  const teacher = params.teacherSignature.trim() || "Teacher";
  ctx.fillStyle = "#0f172a";
  ctx.font = `700 20px ${fontStack}`;
  ctx.fillText(`${content.meta.fromLabel}: ${teacher}`, cardX + 52, cardY + cardH - 42);

  ctx.textAlign = "right";
  ctx.fillStyle = "#475569";
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText(`${content.meta.dateLabel}: ${content.dateText}`, cardX + cardW - 52, cardY + cardH - 42);
  ctx.textAlign = "left";

  // Very subtle Zero-PII note at bottom outside card
  ctx.textAlign = "center";
  ctx.fillStyle = "#64748b";
  ctx.font = `600 15px ${fontStack}`;
  ctx.fillText(content.meta.footerNote, width / 2, height - 16);

  const safeName = params.studentName.replace(/[^a-zA-Z0-9_-]+/g, "_").replace(/^_|_$/g, "") || "student";
  const link = document.createElement("a");
  link.download = `praise-card-${safeName}-${params.lang}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  return true;
}
