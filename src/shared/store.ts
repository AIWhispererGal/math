import { useSyncExternalStore } from "react";

/**
 * Tiny shared settings + progress store, kept in localStorage.
 * Every module reads the same sound switch and player name, and reports
 * how far the player has come so the home screen can show it.
 */
export type ModuleProgress = { done: number; total: number; stars: number };

type Shared = {
  sound: boolean;
  name: string;
  progress: Record<string, ModuleProgress>;
};

const KEY = "easy-way-shared-v1";

function read(): Shared {
  const base: Shared = { sound: true, name: "", progress: {} };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Shared>;
      return { ...base, ...p, progress: p.progress ?? {} };
    }
    // First run of the combined app: carry over what the single games stored.
    const oldSound = localStorage.getItem("lazy-leo-sound");
    if (oldSound !== null) base.sound = oldSound === "true";
    const oldDivide = localStorage.getItem("easy-louie-dots-v1");
    if (oldDivide) {
      const d = JSON.parse(oldDivide) as { name?: string; sound?: boolean };
      if (typeof d.name === "string") base.name = d.name;
      if (d.sound === false) base.sound = false;
    }
  } catch {
    /* storage is optional */
  }
  return base;
}

let state: Shared = read();
const listeners = new Set<() => void>();

function set(next: Shared) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage is optional */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const shared = {
  get: () => state,
  setSound: (sound: boolean) => set({ ...state, sound }),
  setName: (name: string) => set({ ...state, name }),
  report(id: string, p: ModuleProgress) {
    const cur = state.progress[id];
    if (cur && cur.done === p.done && cur.total === p.total && cur.stars === p.stars) return;
    set({ ...state, progress: { ...state.progress, [id]: p } });
  },
  clearProgress(id: string) {
    const progress = { ...state.progress };
    delete progress[id];
    set({ ...state, progress });
  },
};

export function useShared(): Shared {
  return useSyncExternalStore(subscribe, shared.get, shared.get);
}

export function useSoundOn(): [boolean, (on: boolean) => void] {
  return [useShared().sound, shared.setSound];
}
