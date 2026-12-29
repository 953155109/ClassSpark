import { describe, expect, it, vi } from "vitest";
import type { EphemeralRoom } from "../schemas/ephemeralRoomSchema";
import {
  applyRoomMessage,
  createRoomTransport,
  parseIncomingRoomMessage,
} from "../utils/realtimeRoomTransport";

function makeRoom(): EphemeralRoom {
  return {
    roomCode: "SPARK-ABCD",
    deckId: "demo-ecosystems",
    createdAt: "2026-12-29T00:00:00.000Z",
    expiresAt: "2026-12-29T02:00:00.000Z",
    participants: [],
  };
}

describe("realtimeRoomTransport", () => {
  it("parses valid JSON messages and rejects malformed inputs", () => {
    const valid = parseIncomingRoomMessage(
      JSON.stringify({
        type: "join",
        roomCode: "SPARK-ABCD",
        participantId: "p-1",
        nickname: "Blue Panda",
        sentAt: "2026-12-29T00:01:00.000Z",
      }),
    );
    expect(valid?.type).toBe("join");
    expect(parseIncomingRoomMessage("{bad json")).toBeNull();
    expect(parseIncomingRoomMessage({ type: "unknown" })).toBeNull();
  });

  it("enforces Zero-PII validation on remote join messages", () => {
    const room = makeRoom();
    const withEmail = applyRoomMessage(room, {
      type: "join",
      roomCode: "SPARK-ABCD",
      participantId: "p-bad-1",
      nickname: "leo@school.edu",
      sentAt: "2026-12-29T00:01:00.000Z",
    });
    expect(withEmail?.participants).toHaveLength(0);

    const withFullName = applyRoomMessage(room, {
      type: "join",
      roomCode: "SPARK-ABCD",
      participantId: "p-bad-2",
      nickname: "Emily Johnson",
      sentAt: "2026-12-29T00:01:01.000Z",
    });
    expect(withFullName?.participants).toHaveLength(0);

    const withSafeAlias = applyRoomMessage(room, {
      type: "join",
      roomCode: "SPARK-ABCD",
      participantId: "p-ok",
      nickname: "Swift Otter",
      sentAt: "2026-12-29T00:01:02.000Z",
    });
    expect(withSafeAlias?.participants).toHaveLength(1);
    expect(withSafeAlias?.participants[0]?.nickname).toBe("Swift Otter");
  });

  it("records first buzz timestamp per player and clears buzzers cleanly", () => {
    const joined = applyRoomMessage(makeRoom(), {
      type: "join",
      roomCode: "SPARK-ABCD",
      participantId: "p-1",
      nickname: "Blue Panda",
      sentAt: "2026-12-29T00:01:00.000Z",
    });
    expect(joined).not.toBeNull();
    if (joined === null) return;

    const buzz1 = applyRoomMessage(joined, {
      type: "buzz",
      roomCode: "SPARK-ABCD",
      participantId: "p-1",
      sentAt: "2026-12-29T00:02:00.000Z",
    });
    expect(buzz1?.participants[0]?.buzzedAt).toBe("2026-12-29T00:02:00.000Z");

    // Duplicate buzz keeps original timestamp
    const buzz2 = applyRoomMessage(buzz1 ?? joined, {
      type: "buzz",
      roomCode: "SPARK-ABCD",
      participantId: "p-1",
      sentAt: "2026-12-29T00:02:05.000Z",
    });
    expect(buzz2?.participants[0]?.buzzedAt).toBe("2026-12-29T00:02:00.000Z");

    const cleared = applyRoomMessage(buzz2 ?? joined, {
      type: "clear_buzzers",
      roomCode: "SPARK-ABCD",
      sentAt: "2026-12-29T00:03:00.000Z",
    });
    expect(cleared?.participants[0]?.buzzedAt).toBeNull();
  });

  it("returns null on room_destroyed and ignores mismatched room codes", () => {
    const room = makeRoom();
    const wrongRoom = applyRoomMessage(room, {
      type: "room_destroyed",
      roomCode: "SPARK-9999",
      sentAt: "2026-12-29T00:04:00.000Z",
    });
    expect(wrongRoom).toEqual(room);

    const destroyed = applyRoomMessage(room, {
      type: "room_destroyed",
      roomCode: "SPARK-ABCD",
      sentAt: "2026-12-29T00:04:00.000Z",
    });
    expect(destroyed).toBeNull();
  });

  it("queues messages sent while WebSocket is CONNECTING and flushes on open", () => {
    const sentPayloads: string[] = [];
    const fakeSocket = {
      readyState: 0, // CONNECTING
      send: (data: string) => sentPayloads.push(data),
      close: vi.fn(),
      onmessage: null as ((event: MessageEvent<unknown>) => void) | null,
      onopen: null as ((event: Event) => void) | null,
    };

    const prevWs: unknown = Reflect.get(globalThis, "WebSocket");
    Reflect.set(globalThis, "WebSocket", { CONNECTING: 0, OPEN: 1 });
    try {
      const transport = createRoomTransport("SPARK-ABCD", {
        wsFactory: () => fakeSocket,
      });
      expect(transport.mode).toBe("websocket");

      transport.send({
        type: "request_sync",
        roomCode: "SPARK-ABCD",
        sentAt: "2026-12-29T00:05:00.000Z",
      });
      expect(sentPayloads).toHaveLength(0);

      fakeSocket.readyState = 1; // OPEN
      fakeSocket.onopen?.(new Event("open"));
      expect(sentPayloads).toHaveLength(1);
      expect(parseIncomingRoomMessage(sentPayloads[0])?.type).toBe("request_sync");

      transport.close();
    } finally {
      if (prevWs === undefined) {
        Reflect.deleteProperty(globalThis, "WebSocket");
      } else {
        Reflect.set(globalThis, "WebSocket", prevWs);
      }
    }
  });
});
