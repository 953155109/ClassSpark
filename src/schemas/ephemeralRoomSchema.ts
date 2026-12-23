import { z } from "zod";
import { TeamColorSchema } from "./appSchema";

export const EPHEMERAL_ROOM_TTL_MS = 2 * 60 * 60 * 1000;
export const EPHEMERAL_SESSION_KEY = "classspark_ephemeral_room_v1";

export const EphemeralParticipantSchema = z.object({
  id: z.string().min(1),
  nickname: z.string().min(1).max(32),
  color: TeamColorSchema,
  joinedAt: z.string().min(1),
  buzzedAt: z.string().nullable(),
});

export const EphemeralRoomSchema = z.object({
  roomCode: z.string().min(4).max(16),
  deckId: z.string().min(1),
  createdAt: z.string().min(1),
  expiresAt: z.string().min(1),
  participants: z.array(EphemeralParticipantSchema).max(40),
});

export type EphemeralParticipant = z.infer<typeof EphemeralParticipantSchema>;
export type EphemeralRoom = z.infer<typeof EphemeralRoomSchema>;

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateRoomCode(): string {
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    suffix += CODE_ALPHABET.charAt(idx);
  }
  return `SPARK-${suffix}`;
}

export function createEphemeralRoom(deckId: string): EphemeralRoom {
  const nowMs = Date.now();
  return {
    roomCode: generateRoomCode(),
    deckId,
    createdAt: new Date(nowMs).toISOString(),
    expiresAt: new Date(nowMs + EPHEMERAL_ROOM_TTL_MS).toISOString(),
    participants: [],
  };
}

export function destroyEphemeralRoom(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.removeItem(EPHEMERAL_SESSION_KEY);
  } catch {
    // Ignore storage removal errors in restricted browser contexts.
  }
}

export function saveEphemeralRoom(room: EphemeralRoom): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(EPHEMERAL_SESSION_KEY, JSON.stringify(room));
  } catch {
    // Ignore storage write errors in restricted browser contexts.
  }
}

export function loadEphemeralRoom(deckId: string): EphemeralRoom | null {
  if (typeof window === "undefined") {
    return null;
  }
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(EPHEMERAL_SESSION_KEY);
  } catch {
    return null;
  }
  if (raw === null) {
    return null;
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    destroyEphemeralRoom();
    return null;
  }

  const parsed = EphemeralRoomSchema.safeParse(parsedJson);
  if (!parsed.success) {
    destroyEphemeralRoom();
    return null;
  }

  const expiresAtMs = Date.parse(parsed.data.expiresAt);
  if (!Number.isFinite(expiresAtMs) || Date.now() >= expiresAtMs) {
    destroyEphemeralRoom();
    return null;
  }

  if (parsed.data.deckId !== deckId) {
    return null;
  }

  return parsed.data;
}
