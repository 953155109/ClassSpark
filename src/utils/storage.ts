import type { z } from "zod";

export type LoadStorageResult<T> =
  | { status: "ok"; data: T }
  | { status: "empty" }
  | { status: "corrupt" };

export function loadValidatedStorage<T>(
  key: string,
  schema: z.ZodType<T>,
): LoadStorageResult<T> {
  if (typeof window === "undefined") {
    return { status: "empty" };
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return { status: "empty" };
    }
    const parsedJson: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsedJson);
    if (!result.success) {
      return { status: "corrupt" };
    }
    return { status: "ok", data: result.data };
  } catch {
    return { status: "corrupt" };
  }
}

export function saveStorage(key: string, value: unknown): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
