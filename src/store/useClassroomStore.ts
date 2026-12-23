import { create } from "zustand";
import { TEAM_COLORS, type TeamColor } from "../schemas/appSchema";
import {
  ClassroomStateSchema,
  type Classroom,
  type ClassroomState,
  type Student,
} from "../schemas/classroomSchema";
import { loadValidatedStorage, saveStorage } from "../utils/storage";

export const CLASSROOM_STORAGE_KEY = "classspark_classroom_v2";

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function seatKey(row: number, col: number): string {
  return `${row}-${col}`;
}

function allSeatKeys(rows: number, cols: number): string[] {
  const keys: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      keys.push(seatKey(r, c));
    }
  }
  return keys;
}

function autoSeat(cls: Classroom, newStudents: readonly Student[]): Record<string, string> {
  const seats: Record<string, string> = { ...cls.seats };
  const free = allSeatKeys(cls.rows, cls.cols).filter((key) => seats[key] === undefined);
  newStudents.forEach((student, index) => {
    const key = free[index];
    if (key !== undefined) {
      seats[key] = student.id;
    }
  });
  return seats;
}

function buildSeedClass(
  id: string,
  name: string,
  names: readonly string[],
  initialStars: Readonly<Record<number, number>>,
): Classroom {
  const students: Student[] = names.map((studentName, index) => ({
    id: `${id}-stu-${index + 1}`,
    name: studentName,
    color: TEAM_COLORS[index % 4] ?? "indigo",
  }));
  const stars: Record<string, number> = {};
  for (const [idxStr, count] of Object.entries(initialStars)) {
    const idx = Number(idxStr);
    const stu = students[idx];
    if (stu !== undefined && count > 0) {
      stars[stu.id] = count;
    }
  }
  const base: Classroom = {
    id,
    name,
    rows: 4,
    cols: 6,
    students,
    seats: {},
    stars,
  };
  return { ...base, seats: autoSeat(base, students) };
}

function buildDefaultClasses(): Classroom[] {
  const science = buildSeedClass(
    "class-1",
    "Period 1 – Science",
    [
      "Leo M.",
      "Maya R.",
      "Noah K.",
      "Sofia T.",
      "Ethan B.",
      "Ava C.",
      "Lucas P.",
      "Chloe D.",
      "Mason G.",
      "Zoe L.",
      "Liam W.",
      "Hannah S.",
      "Owen J.",
      "Lily N.",
      "Caleb H.",
      "Aria V.",
      "Jack B.",
      "Mia P.",
    ],
    { 1: 2, 4: 3, 7: 1, 10: 2, 14: 1 },
  );
  const math = buildSeedClass(
    "class-2",
    "Period 2 – Math",
    [
      "Emma K.",
      "Eli R.",
      "Nora T.",
      "Aiden C.",
      "Ruby M.",
      "Leo S.",
      "Clara B.",
      "Isaac D.",
      "Grace W.",
      "Milo H.",
      "Eva J.",
      "Sam P.",
    ],
    { 0: 1, 3: 2, 6: 2 },
  );
  return [science, math];
}

function hydrate(): ClassroomState {
  const loaded = loadValidatedStorage(CLASSROOM_STORAGE_KEY, ClassroomStateSchema);
  if (loaded.status === "ok") {
    const exists = loaded.data.classes.some((c) => c.id === loaded.data.activeClassId);
    const firstId = loaded.data.classes[0]?.id;
    return exists || firstId === undefined
      ? loaded.data
      : { ...loaded.data, activeClassId: firstId };
  }
  const seeded = buildDefaultClasses();
  const firstId = seeded[0]?.id ?? "class-1";
  return { version: 1, classes: seeded, activeClassId: firstId, showStars: true };
}

const initial = hydrate();

export interface ClassroomStore {
  classes: Classroom[];
  activeClassId: string;
  showStars: boolean;

  setActiveClass: (id: string) => void;
  addClass: (name: string, rows: number, cols: number) => void;
  deleteClass: (id: string) => void;
  updateLayout: (rows: number, cols: number) => void;

  addStudents: (names: string[]) => void;
  removeStudent: (studentId: string) => void;
  setStudentColor: (studentId: string, color: TeamColor) => void;

  seatStudent: (studentId: string, key: string) => void;
  moveSeat: (fromKey: string, toKey: string) => void;
  unseat: (studentId: string) => void;
  shuffleSeats: () => void;

  awardStar: (studentId: string, delta: number) => void;
  awardAll: () => void;
  resetStars: () => void;
  toggleShowStars: () => void;
}

function mapActive(
  state: ClassroomStore,
  fn: (cls: Classroom) => Classroom,
): Pick<ClassroomStore, "classes"> {
  return {
    classes: state.classes.map((cls) => (cls.id === state.activeClassId ? fn(cls) : cls)),
  };
}

function withoutValue(record: Record<string, string>, value: string): Record<string, string> {
  return Object.fromEntries(Object.entries(record).filter(([, v]) => v !== value));
}

export const useClassroomStore = create<ClassroomStore>((set) => ({
  classes: initial.classes,
  activeClassId: initial.activeClassId,
  showStars: initial.showStars,

  setActiveClass: (id) =>
    set((state) => (state.classes.some((c) => c.id === id) ? { activeClassId: id } : state)),

  addClass: (name, rows, cols) =>
    set((state) => {
      if (state.classes.length >= 12) {
        return state;
      }
      const cls: Classroom = {
        id: uid("class"),
        name: name.trim().slice(0, 40) || "New Class",
        rows,
        cols,
        students: [],
        seats: {},
        stars: {},
      };
      return { classes: [...state.classes, cls], activeClassId: cls.id };
    }),

  deleteClass: (id) =>
    set((state) => {
      if (state.classes.length <= 1) {
        return state;
      }
      const remaining = state.classes.filter((c) => c.id !== id);
      const nextActive =
        state.activeClassId === id ? (remaining[0]?.id ?? state.activeClassId) : state.activeClassId;
      return { classes: remaining, activeClassId: nextActive };
    }),

  updateLayout: (rows, cols) =>
    set((state) =>
      mapActive(state, (cls) => {
        const seats = Object.fromEntries(
          Object.entries(cls.seats).filter(([key]) => {
            const [r, c] = key.split("-").map(Number);
            return r !== undefined && c !== undefined && r < rows && c < cols;
          }),
        );
        return { ...cls, rows, cols, seats };
      }),
    ),

  addStudents: (names) =>
    set((state) =>
      mapActive(state, (cls) => {
        const room = Math.max(0, 60 - cls.students.length);
        const created: Student[] = names.slice(0, room).map((name, index) => ({
          id: uid("stu"),
          name,
          color: TEAM_COLORS[(cls.students.length + index) % 4] ?? "indigo",
        }));
        return {
          ...cls,
          students: [...cls.students, ...created],
          seats: autoSeat(cls, created),
        };
      }),
    ),

  removeStudent: (studentId) =>
    set((state) =>
      mapActive(state, (cls) => ({
        ...cls,
        students: cls.students.filter((s) => s.id !== studentId),
        seats: withoutValue(cls.seats, studentId),
        stars: Object.fromEntries(Object.entries(cls.stars).filter(([id]) => id !== studentId)),
      })),
    ),

  setStudentColor: (studentId, color) =>
    set((state) =>
      mapActive(state, (cls) => ({
        ...cls,
        students: cls.students.map((s) => (s.id === studentId ? { ...s, color } : s)),
      })),
    ),

  seatStudent: (studentId, key) =>
    set((state) =>
      mapActive(state, (cls) => {
        const seats: Record<string, string> = { ...cls.seats };
        const oldKey = Object.keys(seats).find((k) => seats[k] === studentId);
        const occupant = seats[key];
        if (oldKey !== undefined) {
          delete seats[oldKey];
          if (occupant !== undefined) {
            seats[oldKey] = occupant;
          }
        }
        seats[key] = studentId;
        return { ...cls, seats };
      }),
    ),

  moveSeat: (fromKey, toKey) =>
    set((state) =>
      mapActive(state, (cls) => {
        if (fromKey === toKey) {
          return cls;
        }
        const seats: Record<string, string> = { ...cls.seats };
        const mover = seats[fromKey];
        if (mover === undefined) {
          return cls;
        }
        const other = seats[toKey];
        if (other !== undefined) {
          seats[fromKey] = other;
        } else {
          delete seats[fromKey];
        }
        seats[toKey] = mover;
        return { ...cls, seats };
      }),
    ),

  unseat: (studentId) =>
    set((state) =>
      mapActive(state, (cls) => ({ ...cls, seats: withoutValue(cls.seats, studentId) })),
    ),

  shuffleSeats: () =>
    set((state) =>
      mapActive(state, (cls) => {
        const ids = cls.students.map((s) => s.id);
        for (let i = ids.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          const a = ids[i];
          const b = ids[j];
          if (a !== undefined && b !== undefined) {
            ids[i] = b;
            ids[j] = a;
          }
        }
        const keys = allSeatKeys(cls.rows, cls.cols);
        const seats: Record<string, string> = {};
        ids.forEach((id, index) => {
          const key = keys[index];
          if (key !== undefined) {
            seats[key] = id;
          }
        });
        return { ...cls, seats };
      }),
    ),

  awardStar: (studentId, delta) =>
    set((state) =>
      mapActive(state, (cls) => ({
        ...cls,
        stars: { ...cls.stars, [studentId]: Math.max(0, (cls.stars[studentId] ?? 0) + delta) },
      })),
    ),

  awardAll: () =>
    set((state) =>
      mapActive(state, (cls) => {
        const stars: Record<string, number> = { ...cls.stars };
        cls.students.forEach((s) => {
          stars[s.id] = (stars[s.id] ?? 0) + 1;
        });
        return { ...cls, stars };
      }),
    ),

  resetStars: () => set((state) => mapActive(state, (cls) => ({ ...cls, stars: {} }))),

  toggleShowStars: () => set((state) => ({ showStars: !state.showStars })),
}));

useClassroomStore.subscribe((state) => {
  const persisted: ClassroomState = {
    version: 1,
    classes: state.classes,
    activeClassId: state.activeClassId,
    showStars: state.showStars,
  };
  saveStorage(CLASSROOM_STORAGE_KEY, persisted);
});
