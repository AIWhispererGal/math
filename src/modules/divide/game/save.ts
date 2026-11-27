export type SaveData = {
  name: string;
  points: number;
  done: string[];
  skill: Record<string, number>;
  sound: boolean;
  solved: number;
  unlockAll: boolean;
};

const KEY = "easy-louie-dots-v1";

export const emptySave = (): SaveData => ({
  name: "",
  points: 0,
  done: [],
  skill: {},
  sound: true,
  solved: 0,
  unlockAll: false,
});

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return { ...emptySave(), ...parsed, skill: parsed.skill ?? {}, done: parsed.done ?? [] };
  } catch {
    return emptySave();
  }
}

export function writeSave(save: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* storage is optional */
  }
}
