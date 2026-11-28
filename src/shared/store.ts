import { useSyncExternalStore } from "react";
import { drawSticker } from "./stickers";

/**
 * Tiny shared settings + progress store, kept in localStorage.
 * Every module reads the same sound switch and player name, and reports
 * how far the player has come so the home screen can show it.
 */
export type ModuleProgress = { done: number; total: number; stars: number; /** lessons with three stars */ mastered?: number };

/** What the player's avatar is wearing. Each value is an item id from shared/avatar. */
export type Look = { skin: string; hair: string; hairColor: string; eyes: string; mouth: string; top: string; extra: string; back: string };
export const FIRST_LOOK: Look = { skin: "skin-3", hair: "hair-short", hairColor: "hc-brown", eyes: "eyes-dot", mouth: "mouth-smile", top: "top-teal", extra: "extra-none", back: "back-cream" };

type Shared = {
  sound: boolean;
  name: string;
  progress: Record<string, ModuleProgress>;
  look: Look;
  /** avatar items bought so far, and the stars spent on them */
  owned: string[];
  spent: number;
  /** sticker ids, in the order they were won */
  stickers: string[];
  /** up to three stickers shown next to the avatar */
  pins: string[];
};

const KEY = "easy-way-shared-v1";

function read(): Shared {
  const base: Shared = { sound: true, name: "", progress: {}, look: FIRST_LOOK, owned: [], spent: 0, stickers: [], pins: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Shared>;
      return { ...base, ...p, progress: p.progress ?? {}, look: { ...FIRST_LOOK, ...(p.look ?? {}) } };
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
    if (cur && cur.done === p.done && cur.total === p.total && cur.stars === p.stars && (cur.mastered ?? 0) === (p.mastered ?? 0)) return;
    // A newly finished lesson wins a sticker. A newly mastered one wins a shiny sticker.
    const stickers = [...state.stickers];
    const win = (n: number, shiny: boolean) => {
      for (let k = 0; k < n; k++) {
        const s = drawSticker(stickers, shiny);
        if (s) stickers.push(s.id);
      }
    };
    win(Math.max(0, p.done - (cur?.done ?? 0)), false);
    win(Math.max(0, (p.mastered ?? 0) - (cur?.mastered ?? 0)), true);
    set({ ...state, stickers, progress: { ...state.progress, [id]: p } });
  },
  /** Stars earned in every module, minus what was spent in the shop. */
  wallet: () => Object.values(state.progress).reduce((n, p) => n + p.stars, 0) - state.spent,
  wear: (part: Partial<Look>) => set({ ...state, look: { ...state.look, ...part } }),
  /** Buy an item. Returns false when there are not enough stars. */
  buy(item: string, cost: number) {
    if (state.owned.includes(item)) return true;
    if (shared.wallet() < cost) return false;
    set({ ...state, owned: [...state.owned, item], spent: state.spent + cost });
    return true;
  },
  /** Pin or unpin a sticker next to the avatar (three at most; the oldest pin makes room). */
  pin(id: string) {
    const pins = state.pins.includes(id) ? state.pins.filter((x) => x !== id) : [...state.pins, id].slice(-3);
    set({ ...state, pins });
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
