import { z } from "zod";
import { TEAM_COLORS, TeamColorSchema } from "../schemas/appSchema";
import {
  EphemeralRoomSchema,
  type EphemeralParticipant,
  type EphemeralRoom,
} from "../schemas/ephemeralRoomSchema";
import { validateRosterLines } from "./piiGuard";

export const RoomMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join"),
    roomCode: z.string().min(4).max(16),
    participantId: z.string().min(1).max(64),
    nickname: z.string().min(1).max(32),
    color: TeamColorSchema.optional(),
    sentAt: z.string().min(1),
  }),
  z.object({
    type: z.literal("buzz"),
    roomCode: z.string().min(4).max(16),
    participantId: z.string().min(1).max(64),
    sentAt: z.string().min(1),
  }),
  z.object({
    type: z.literal("clear_buzzers"),
    roomCode: z.string().min(4).max(16),
    sentAt: z.string().min(1),
  }),
  z.object({
    type: z.literal("state_sync"),
    roomCode: z.string().min(4).max(16),
    room: EphemeralRoomSchema,
    sentAt: z.string().min(1),
  }),
  z.object({
    type: z.literal("request_sync"),
    roomCode: z.string().min(4).max(16),
    sentAt: z.string().min(1),
  }),
  z.object({
    type: z.literal("room_destroyed"),
    roomCode: z.string().min(4).max(16),
    sentAt: z.string().min(1),
  }),
]);

export type RoomMessage = z.infer<typeof RoomMessageSchema>;

export function parseIncomingRoomMessage(raw: unknown): RoomMessage | null {
  let candidate: unknown = raw;
  if (typeof raw === "string") {
    try {
      candidate = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const parsed = RoomMessageSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

/**
 * Pure reducer for host-side room updates.
 * Strictly enforces Zero-PII validation on every incoming remote `join`!
 */
export function applyRoomMessage(
  room: EphemeralRoom,
  msg: RoomMessage,
): EphemeralRoom | null {
  if (msg.roomCode.toUpperCase() !== room.roomCode.toUpperCase()) {
    return room;
  }

  switch (msg.type) {
    case "join": {
      const safeCheck = validateRosterLines(msg.nickname);
      if (!safeCheck.ok || safeCheck.names.length === 0) {
        return room;
      }
      const cleanNickname = safeCheck.names[0] ?? "";
      if (cleanNickname.length === 0) {
        return room;
      }
      if (room.participants.length >= 40) {
        return room;
      }
      const alreadyExists = room.participants.some(
        (p) =>
          p.id === msg.participantId ||
          p.nickname.toLowerCase() === cleanNickname.toLowerCase(),
      );
      if (alreadyExists) {
        return room;
      }
      const nextParticipant: EphemeralParticipant = {
        id: msg.participantId,
        nickname: cleanNickname,
        color:
          msg.color ??
          TEAM_COLORS[room.participants.length % TEAM_COLORS.length] ??
          "indigo",
        joinedAt: msg.sentAt,
        buzzedAt: null,
      };
      return {
        ...room,
        participants: [...room.participants, nextParticipant],
      };
    }

    case "buzz": {
      const exists = room.participants.some((p) => p.id === msg.participantId);
      if (!exists) {
        return room;
      }
      return {
        ...room,
        participants: room.participants.map((p) =>
          p.id === msg.participantId && p.buzzedAt === null
            ? { ...p, buzzedAt: msg.sentAt }
            : p,
        ),
      };
    }

    case "clear_buzzers": {
      return {
        ...room,
        participants: room.participants.map((p) => ({ ...p, buzzedAt: null })),
      };
    }

    case "room_destroyed":
      return null;

    case "state_sync":
    case "request_sync":
      return room;
  }
}

export function getRealtimeWsBaseUrl(): string {
  return import.meta.env.VITE_REALTIME_WS_URL?.trim().replace(/\/+$/, "") ?? "";
}

export function isLiveWebSocketConfigured(): boolean {
  const url = getRealtimeWsBaseUrl();
  return url.startsWith("wss://") || url.startsWith("ws://");
}

export interface RoomRealtimeTransport {
  mode: "websocket" | "broadcast_channel";
  send: (msg: RoomMessage) => void;
  onMessage: (handler: (msg: RoomMessage) => void) => () => void;
  close: () => void;
}

export interface MinimalWebSocket {
  readonly readyState: number;
  send: (data: string) => void;
  close: () => void;
  onmessage: ((event: MessageEvent<unknown>) => void) | null;
  onopen: ((event: Event) => void) | null;
}

export function createRoomTransport(
  roomCode: string,
  options?: { wsFactory?: (url: string) => MinimalWebSocket },
): RoomRealtimeTransport {
  const safeCode = roomCode.trim().toUpperCase();
  const handlers = new Set<(msg: RoomMessage) => void>();
  const pendingWsMessages: string[] = [];
  const MAX_PENDING_WS = 50;
  const dispatch = (raw: unknown) => {
    const parsed = parseIncomingRoomMessage(raw);
    if (parsed === null || parsed.roomCode.toUpperCase() !== safeCode) {
      return;
    }
    for (const handler of handlers) {
      handler(parsed);
    }
  };

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(`classspark-room-${safeCode}`);
      channel.onmessage = (event: MessageEvent<unknown>) => {
        dispatch(event.data);
      };
    } catch {
      channel = null;
    }
  }

  const wsBase = getRealtimeWsBaseUrl();
  let socket: MinimalWebSocket | null = null;
  const createWs =
    options?.wsFactory ??
    (isLiveWebSocketConfigured() && typeof WebSocket !== "undefined"
      ? (url: string): MinimalWebSocket => new WebSocket(url)
      : null);

  if (createWs !== null) {
    const targetUrl =
      options?.wsFactory !== undefined && wsBase.length === 0
        ? `wss://example.invalid/${encodeURIComponent(safeCode)}`
        : `${wsBase}/${encodeURIComponent(safeCode)}`;
    try {
      const ws = createWs(targetUrl);
      socket = ws;
      ws.onmessage = (event: MessageEvent<unknown>) => {
        dispatch(event.data);
      };
      ws.onopen = () => {
        while (pendingWsMessages.length > 0 && ws.readyState === WebSocket.OPEN) {
          const next = pendingWsMessages.shift();
          if (next !== undefined) {
            try {
              ws.send(next);
            } catch {
              break;
            }
          }
        }
      };
    } catch {
      socket = null;
    }
  }

  return {
    mode: socket !== null ? "websocket" : "broadcast_channel",
    send: (msg) => {
      try {
        channel?.postMessage(msg);
      } catch {
        // Ignore closed channel errors.
      }
      if (socket !== null) {
        const serialized = JSON.stringify(msg);
        if (socket.readyState === WebSocket.OPEN) {
          try {
            socket.send(serialized);
          } catch {
            // Ignore transient WS send errors.
          }
        } else if (socket.readyState === WebSocket.CONNECTING) {
          if (pendingWsMessages.length >= MAX_PENDING_WS) {
            pendingWsMessages.shift();
          }
          pendingWsMessages.push(serialized);
        }
      }
    },
    onMessage: (handler) => {
      handlers.add(handler);
      return () => {
        handlers.delete(handler);
      };
    },
    close: () => {
      handlers.clear();
      pendingWsMessages.length = 0;
      try {
        channel?.close();
      } catch {
        // Ignore close errors.
      }
      try {
        socket?.close();
      } catch {
        // Ignore close errors.
      }
    },
  };
}
