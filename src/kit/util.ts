/** Small helpers for building randomized problems. */
export const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** n different items from a list, in random order. */
export const sample = <T,>(a: T[], n: number): T[] => shuffle(a).slice(0, n);

/** 1234567 -> "1,234,567" */
export const fmt = (n: number) => n.toLocaleString("en-US");
