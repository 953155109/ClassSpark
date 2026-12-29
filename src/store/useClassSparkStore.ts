import { create } from "zustand";
import { createStarterMyDecks } from "../data/demoDecks";
import {
  PersistedAppStateSchema,
  TEAM_COLORS,
  type ActiveSession,
  type ByokConfig,
  type PersistedAppState,
  type RosterState,
  type Team,
  type TeamColor,
} from "../schemas/appSchema";
import type { InteractiveDeck } from "../schemas/deckSchema";
import { loadValidatedStorage, saveStorage } from "../utils/storage";

export const STORAGE_KEY = "classspark_state_v2";
export const BYOK_SESSION_KEY = "classspark_byok_session_key_v1";

function readSessionApiKey(): string {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    return window.sessionStorage.getItem(BYOK_SESSION_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeSessionApiKey(apiKey: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (apiKey.trim().length > 0) {
      window.sessionStorage.setItem(BYOK_SESSION_KEY, apiKey.trim());
    } else {
      window.sessionStorage.removeItem(BYOK_SESSION_KEY);
    }
  } catch {
    // Ignore storage write errors in restricted contexts.
  }
}

const DEFAULT_TEAMS: readonly Team[] = [
  { id: "team-1", name: "Blue Rockets", color: "indigo", score: 0 },
  { id: "team-2", name: "Emerald Sparks", color: "emerald", score: 0 },
  { id: "team-3", name: "Amber Comets", color: "amber", score: 0 },
  { id: "team-4", name: "Rose Pioneers", color: "rose", score: 0 },
];

const DEFAULT_ROSTER: RosterState = {
  names: [
    "Leo M.",
    "Maya R.",
    "Noah K.",
    "Sofia T.",
    "Ethan B.",
    "Ava C.",
    "Lucas P.",
    "Chloe D.",
  ],
  pickedNames: [],
  noRepeat: true,
};

const DEFAULT_BYOK: ByokConfig = {
  mode: "demo",
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
  useCorsProxy: true,
};

function hasBoardProgress(decks: readonly InteractiveDeck[]): boolean {
  return decks.some(
    (deck) =>
      deck.engineType === "jeopardy_battle" &&
      deck.categories.some((cat) => cat.tiles.some((tile) => tile.answered)),
  );
}

interface InitialHydration {
  persisted: PersistedAppState;
  recoveredFromStorage: boolean;
  storageCorruptNotice: boolean;
}

function hydrateInitialState(): InitialHydration {
  const loaded = loadValidatedStorage(STORAGE_KEY, PersistedAppStateSchema);
  if (loaded.status === "ok") {
    const legacyLocalKey = loaded.data.byokConfig.apiKey.trim();
    const sessionKey = readSessionApiKey();
    const activeApiKey = sessionKey.length > 0 ? sessionKey : legacyLocalKey;
    if (legacyLocalKey.length > 0) {
      // One-time migration: move legacy plaintext key out of localStorage into sessionStorage.
      writeSessionApiKey(activeApiKey);
      saveStorage(STORAGE_KEY, {
        ...loaded.data,
        byokConfig: {
          ...loaded.data.byokConfig,
          apiKey: "",
        },
      });
    }
    const recovered =
      loaded.data.activeSession !== null || hasBoardProgress(loaded.data.decks);
    return {
      persisted: {
        ...loaded.data,
        byokConfig: {
          ...loaded.data.byokConfig,
          apiKey: activeApiKey,
          useCorsProxy: loaded.data.byokConfig.useCorsProxy ?? true,
        },
      },
      recoveredFromStorage: recovered,
      storageCorruptNotice: false,
    };
  }

  const freshState: PersistedAppState = {
    version: 1,
    decks: createStarterMyDecks(),
    teams: DEFAULT_TEAMS.map((team) => ({ ...team })),
    roster: {
      names: [...DEFAULT_ROSTER.names],
      pickedNames: [],
      noRepeat: DEFAULT_ROSTER.noRepeat,
    },
    soundMuted: false,
    byokConfig: { ...DEFAULT_BYOK },
    activeSession: null,
  };

  return {
    persisted: freshState,
    recoveredFromStorage: false,
    storageCorruptNotice: loaded.status === "corrupt",
  };
}

const initial = hydrateInitialState();

export interface ClassSparkStore {
  decks: InteractiveDeck[];
  teams: Team[];
  roster: RosterState;
  soundMuted: boolean;
  byokConfig: ByokConfig;
  activeSession: ActiveSession | null;
  recoveredFromStorage: boolean;
  storageCorruptNotice: boolean;

  addDeck: (deck: InteractiveDeck) => void;
  updateDeck: (deck: InteractiveDeck) => void;
  deleteDeck: (deckId: string) => void;
  restoreDemoTemplates: () => void;
  markTileAnswered: (deckId: string, tileId: string, answered: boolean) => void;
  resetBoard: (deckId: string) => void;

  addTeam: () => void;
  removeTeam: (teamId: string) => void;
  updateTeam: (teamId: string, patch: { name?: string; color?: TeamColor }) => void;
  adjustTeamScore: (teamId: string, delta: number) => void;
  resetAllScores: () => void;

  setRosterNames: (names: string[]) => void;
  recordPickedName: (name: string) => void;
  resetPickedNames: () => void;
  setNoRepeat: (noRepeat: boolean) => void;

  toggleSoundMuted: () => void;
  setByokConfig: (patch: Partial<ByokConfig>) => void;
  setActiveSession: (session: ActiveSession | null) => void;
  dismissRecoveryBanner: () => void;
  dismissCorruptNotice: () => void;
}

function toPersistedState(state: ClassSparkStore): PersistedAppState {
  return {
    version: 1,
    decks: state.decks,
    teams: state.teams,
    roster: state.roster,
    soundMuted: state.soundMuted,
    // Never persist BYOK API keys in plaintext localStorage; keep only in sessionStorage.
    byokConfig: {
      ...state.byokConfig,
      apiKey: "",
    },
    activeSession: state.activeSession,
  };
}

export const useClassSparkStore = create<ClassSparkStore>((set) => ({
  decks: initial.persisted.decks,
  teams: initial.persisted.teams,
  roster: initial.persisted.roster,
  soundMuted: initial.persisted.soundMuted,
  byokConfig: initial.persisted.byokConfig,
  activeSession: initial.persisted.activeSession,
  recoveredFromStorage: initial.recoveredFromStorage,
  storageCorruptNotice: initial.storageCorruptNotice,

  addDeck: (deck) =>
    set((state) => ({
      decks: [deck, ...state.decks.filter((item) => item.id !== deck.id)],
    })),

  updateDeck: (updatedDeck) =>
    set((state) => ({
      decks: state.decks.map((item) => (item.id === updatedDeck.id ? updatedDeck : item)),
    })),

  deleteDeck: (deckId) =>
    set((state) => ({
      decks: state.decks.filter((item) => item.id !== deckId),
      activeSession:
        state.activeSession?.deckId === deckId ? null : state.activeSession,
    })),

  restoreDemoTemplates: () =>
    set((state) => {
      const fresh = createStarterMyDecks();
      const existingIds = new Set(state.decks.map((deck) => deck.id));
      const missing = fresh.filter((deck) => !existingIds.has(deck.id));
      return {
        decks: missing.length > 0 ? [...state.decks, ...missing] : fresh,
      };
    }),

  markTileAnswered: (deckId, tileId, answered) =>
    set((state) => ({
      decks: state.decks.map((deck) => {
        if (deck.id !== deckId || deck.engineType !== "jeopardy_battle") {
          return deck;
        }
        return {
          ...deck,
          categories: deck.categories.map((category) => ({
            ...category,
            tiles: category.tiles.map((tile) =>
              tile.id === tileId ? { ...tile, answered } : tile,
            ),
          })),
        };
      }),
      activeSession: {
        deckId,
        updatedAt: new Date().toISOString(),
      },
    })),

  resetBoard: (deckId) =>
    set((state) => ({
      decks: state.decks.map((deck) => {
        if (deck.id !== deckId || deck.engineType !== "jeopardy_battle") {
          return deck;
        }
        return {
          ...deck,
          categories: deck.categories.map((category) => ({
            ...category,
            tiles: category.tiles.map((tile) => ({ ...tile, answered: false })),
          })),
        };
      }),
      activeSession: {
        deckId,
        updatedAt: new Date().toISOString(),
      },
    })),

  addTeam: () =>
    set((state) => {
      if (state.teams.length >= 6) {
        return state;
      }
      const nextIndex = state.teams.length + 1;
      const usedColors = new Set(state.teams.map((team) => team.color));
      const nextColor =
        TEAM_COLORS.find((color) => !usedColors.has(color)) ??
        TEAM_COLORS[state.teams.length % TEAM_COLORS.length] ??
        "indigo";
      const newTeam: Team = {
        id: `team-${Date.now()}-${nextIndex}`,
        name: `Team ${nextIndex}`,
        color: nextColor,
        score: 0,
      };
      return { teams: [...state.teams, newTeam] };
    }),

  removeTeam: (teamId) =>
    set((state) => {
      if (state.teams.length <= 2) {
        return state;
      }
      return { teams: state.teams.filter((team) => team.id !== teamId) };
    }),

  updateTeam: (teamId, patch) =>
    set((state) => ({
      teams: state.teams.map((team) => {
        if (team.id !== teamId) {
          return team;
        }
        const nextName =
          patch.name !== undefined ? patch.name.slice(0, 24) : team.name;
        return {
          ...team,
          name: nextName.trim().length > 0 ? nextName : team.name,
          color: patch.color ?? team.color,
        };
      }),
    })),

  adjustTeamScore: (teamId, delta) =>
    set((state) => ({
      teams: state.teams.map((team) =>
        team.id === teamId
          ? { ...team, score: Math.round(team.score + delta) }
          : team,
      ),
    })),

  resetAllScores: () =>
    set((state) => ({
      teams: state.teams.map((team) => ({ ...team, score: 0 })),
    })),

  setRosterNames: (names) =>
    set((state) => ({
      roster: {
        ...state.roster,
        names,
        pickedNames: state.roster.pickedNames.filter((picked) =>
          names.includes(picked),
        ),
      },
    })),

  recordPickedName: (name) =>
    set((state) => {
      if (!state.roster.noRepeat || state.roster.pickedNames.includes(name)) {
        return state;
      }
      return {
        roster: {
          ...state.roster,
          pickedNames: [...state.roster.pickedNames, name],
        },
      };
    }),

  resetPickedNames: () =>
    set((state) => ({
      roster: {
        ...state.roster,
        pickedNames: [],
      },
    })),

  setNoRepeat: (noRepeat) =>
    set((state) => ({
      roster: {
        ...state.roster,
        noRepeat,
      },
    })),

  toggleSoundMuted: () =>
    set((state) => ({ soundMuted: !state.soundMuted })),

  setByokConfig: (patch) =>
    set((state) => ({
      byokConfig: {
        ...state.byokConfig,
        ...patch,
      },
    })),

  setActiveSession: (session) =>
    set({ activeSession: session }),

  dismissRecoveryBanner: () =>
    set({ recoveredFromStorage: false }),

  dismissCorruptNotice: () =>
    set({ storageCorruptNotice: false }),
}));

useClassSparkStore.subscribe((state) => {
  writeSessionApiKey(state.byokConfig.apiKey);
  saveStorage(STORAGE_KEY, toPersistedState(state));
});
