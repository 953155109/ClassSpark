import type { TeamColor } from "../schemas/appSchema";

export const TEAM_COLOR_HEX: Readonly<Record<TeamColor, string>> = {
  indigo: "#2f7ff0",
  emerald: "#14b0a6",
  amber: "#f2b01e",
  rose: "#e5483b",
  cyan: "#0891b2",
  violet: "#7a5af5",
};

const INK = "#171717";
const UNI_BODY = "#28324b";
const UNI_ARM = "#3f4c6c";
const UNI_LINE = "#e9edf4";

export function hashAvatarId(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface StudentAvatarProps {
  id: string;
  color: TeamColor;
  size?: number;
  cheering?: boolean;
}

/** Minimalist ink-character portrait matching the architectural classroom scene. */
export function StudentAvatar({ id, color, size = 56, cheering = false }: StudentAvatarProps) {
  const h = hashAvatarId(id);
  const isGirl = (h & 1) === 1;
  const variant = (h >>> 1) % 3;
  const crest = TEAM_COLOR_HEX[color];

  return (
    <svg
      width={size}
      height={size}
      viewBox="-46 -38 92 92"
      aria-hidden="true"
      className={cheering ? "animate-slot-bounce" : undefined}
    >
      <circle cx="0" cy="8" r="46" fill="#f3f3f2" />
      <g transform="translate(0,6)">
        {/* Navy tracksuit outer sleeves + darker torso + crisp white piping */}
        <path
          d="M-26 58 C-27 32 -16 18 0 18 C16 18 27 32 26 58 Z"
          fill={UNI_ARM}
        />
        <path
          d="M-20.8 58 C-21.6 37.2 -12.8 26 0 26 C12.8 26 21.6 37.2 20.8 58 Z"
          fill={UNI_BODY}
        />
        <path
          d="M-20.8 58 C-21.2 46 -19 36 -12.5 30 M20.8 58 C21.2 46 19 36 12.5 30"
          fill="none"
          stroke={UNI_LINE}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path d="M0 27.4 L0 58" fill="none" stroke={UNI_LINE} strokeOpacity="0.5" strokeWidth="1.3" />
        {/* White turned collar */}
        <path
          d="M-12.5 20.8 L-0.5 27.4 L-8 32.8 Z M12.5 20.8 L0.5 27.4 L8 32.8 Z"
          fill={UNI_LINE}
        />
        {/* Group-colored crest dot */}
        <circle cx="9" cy="41" r="2.8" fill={crest} stroke={UNI_LINE} strokeWidth="0.9" />

        {/* Hair behind head */}
        {isGirl ? (
          variant === 0 ? (
            <>
              <ellipse cx="-17" cy="9" rx="6.2" ry="10" fill={INK} transform="rotate(28 -17 9)" />
              <ellipse cx="17" cy="9" rx="6.2" ry="10" fill={INK} transform="rotate(-28 17 9)" />
              <circle cx="-14.5" cy="1.5" r="2.7" fill={crest} />
              <circle cx="14.5" cy="1.5" r="2.7" fill={crest} />
            </>
          ) : variant === 1 ? (
            <path d="M-19 -2 C-21 10 -19 18 -13 20 L13 20 C19 18 21 10 19 -2 Z" fill={INK} />
          ) : (
            <>
              <circle cx="0" cy="-18" r="8.5" fill={INK} />
              <rect x="-6" y="-12.5" width="12" height="3.2" rx="1.6" fill={crest} />
            </>
          )
        ) : (
          <>
            <circle cx="-16.5" cy="2" r="4.4" fill={INK} />
            <circle cx="16.5" cy="2" r="4.4" fill={INK} />
          </>
        )}

        {/* Head silhouette */}
        <circle cx="0" cy="0" r="17" fill={INK} />

        {/* Hair accent / fringe */}
        {isGirl ? (
          variant === 1 ? (
            <rect x="8" y="-13" width="7" height="3.2" rx="1.6" fill={crest} transform="rotate(-30 11 -11)" />
          ) : null
        ) : variant === 0 ? (
          <path d="M-7 -14 L-5 -23 L-1 -16 L3 -25 L5 -15 L10 -21 L9 -12 Z" fill={INK} />
        ) : variant === 1 ? (
          <path d="M-12 -12 C-10 -24 6 -27 14 -18 C8 -19 2 -18 -2 -14 Z" fill={INK} />
        ) : (
          <path d="M-3 -16 C-2 -24 5 -26 8 -22 C4 -21 2 -19 2 -15 Z" fill={INK} />
        )}

        {/* Expressive eyes & rosy cheeks */}
        <ellipse cx="-6.6" cy="-0.5" rx="4.3" ry="5.1" fill="#ffffff" />
        <ellipse cx="6.6" cy="-0.5" rx="4.3" ry="5.1" fill="#ffffff" />
        <circle cx="-5.6" cy="0.4" r="2.3" fill={INK} />
        <circle cx="7.6" cy="0.4" r="2.3" fill={INK} />
        <ellipse cx="-11" cy="7" rx="3" ry="1.7" fill="#ff8f86" opacity="0.55" />
        <ellipse cx="11" cy="7" rx="3" ry="1.7" fill="#ff8f86" opacity="0.55" />
      </g>
    </svg>
  );
}
