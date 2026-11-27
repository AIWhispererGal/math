/**
 * ONE place-value color code for the whole app.
 * Every module draws ones in orange, tens in green, hundreds in blue,
 * and so on. A color never means two different places.
 * Each color is also always named in words on screen.
 */
export type PlaceInfo = {
  place: number;
  /** "ones", "tens" ... */
  name: string;
  /** "1s", "10s" ... */
  short: string;
  /** the color word a kid would say: "orange", "green" ... */
  colorName: string;
  color: string;
  soft: string;
  ink: string;
};

export const PLACES: Record<number, PlaceInfo> = {
  5: { place: 5, name: "hundred-thousands", short: "100,000s", colorName: "gray", color: "#475569", soft: "#E2E8F0", ink: "#1E293B" },
  4: { place: 4, name: "ten-thousands", short: "10,000s", colorName: "brown", color: "#92400E", soft: "#F3E3D3", ink: "#78350F" },
  3: { place: 3, name: "thousands", short: "1,000s", colorName: "purple", color: "#7C3AED", soft: "#EDE9FE", ink: "#5B21B6" },
  2: { place: 2, name: "hundreds", short: "100s", colorName: "blue", color: "#2563EB", soft: "#DBEAFE", ink: "#1E3A8A" },
  1: { place: 1, name: "tens", short: "10s", colorName: "green", color: "#059669", soft: "#D1FAE5", ink: "#065F46" },
  0: { place: 0, name: "ones", short: "1s", colorName: "orange", color: "#EA580C", soft: "#FFEDD5", ink: "#9A3412" },
  [-1]: { place: -1, name: "tenths", short: "tenths", colorName: "pink", color: "#DB2777", soft: "#FCE7F3", ink: "#9D174D" },
  [-2]: { place: -2, name: "hundredths", short: "hundredths", colorName: "cyan", color: "#0891B2", soft: "#CFFAFE", ink: "#155E75" },
  [-3]: { place: -3, name: "thousandths", short: "thousandths", colorName: "gold", color: "#CA8A04", soft: "#FEF3C7", ink: "#854D0E" },
};

export function placeInfo(place: number): PlaceInfo {
  return (
    PLACES[place] ?? {
      place,
      name: "place",
      short: String(place),
      colorName: "gray",
      color: "#64748B",
      soft: "#F1F5F9",
      ink: "#334155",
    }
  );
}

export function pow10(exp: number): number {
  if (exp < 0) throw new Error("negative power");
  let n = 1;
  for (let i = 0; i < exp; i++) n *= 10;
  return n;
}

export function digitsOf(n: number): number[] {
  return String(Math.abs(n))
    .split("")
    .map(Number);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

export function easiestFactor(n: number, d: number): number {
  for (const f of [2, 3, 5]) {
    if (n % f === 0 && d % f === 0) return f;
  }
  const g = gcd(n, d);
  return g > 1 ? g : 0;
}

export function placeWorthPhrase(place: number): string {
  if (place >= 0) return String(pow10(place));
  if (place === -1) return "0.1";
  if (place === -2) return "0.01";
  if (place === -3) return "0.001";
  return "";
}
