export type Place = "thousands" | "hundreds" | "tens" | "ones";
export type Zone = "top" | "side";
export interface Counts {
  thousands?: number;
  hundreds?: number;
  tens: number;
  ones: number;
}
/**
 * ONE consistent color system: a line's color IS its place color,
 * and a dot's color IS its answer-place color.
 *   blue = ones, red = tens, green = hundreds,
 *   purple = thousands, orange = ten-thousands, teal = hundred-thousands.
 * Dots are colored by multiplying worths: red (10) x red (10) = 100 -> green.
 * (Red is a rose-red and green is an emerald/bluish green: the
 * red-green pair most people with red-green colorblindness can still
 * tell apart. Every color is also always named in words on screen.)
 */
export type ColorKey = "teal" | "orange" | "purple" | "green" | "red" | "blue";
export type Step =
  | { t: "build" }
  | { t: "count"; color: ColorKey }
  | { t: "worth"; color: ColorKey }
  | { t: "sum" }
  | { t: "done" };

/** dots: a columns x b rows of loose dots. build: make number a. multiply: a x b. */
export interface Task {
  kind: "dots" | "build" | "multiply";
  a: number;
  b: number;
  preTop?: boolean;
}

export const LINE: Record<Place, { color: string; soft: string; name: string; worth: number }> = {
  thousands: { color: "#9333ea", soft: "#f3e8ff", name: "Purple", worth: 1000 },
  hundreds: { color: "#059669", soft: "#d1fae5", name: "Green", worth: 100 },
  tens: { color: "#e11d48", soft: "#ffe4e6", name: "Red", worth: 10 },
  ones: { color: "#2563eb", soft: "#dbeafe", name: "Blue", worth: 1 },
};

export const DOT: Record<ColorKey, { color: string; soft: string; name: string; unit: string; mult: number; short: string }> = {
  teal: { color: "#0891b2", soft: "#cffafe", name: "teal", unit: "hundred-thousands", mult: 100000, short: "100k" },
  orange: { color: "#f97316", soft: "#ffedd5", name: "orange", unit: "ten-thousands", mult: 10000, short: "10k" },
  purple: { color: "#9333ea", soft: "#f3e8ff", name: "purple", unit: "thousands", mult: 1000, short: "1k" },
  green: { color: "#059669", soft: "#d1fae5", name: "green", unit: "hundreds", mult: 100, short: "100s" },
  red: { color: "#e11d48", soft: "#ffe4e6", name: "red", unit: "tens", mult: 10, short: "10s" },
  blue: { color: "#2563eb", soft: "#dbeafe", name: "blue", unit: "ones", mult: 1, short: "1s" },
};
export const ORDER: ColorKey[] = ["teal", "orange", "purple", "green", "red", "blue"];

export const split = (n: number): Counts => ({
  thousands: Math.floor(n / 1000),
  hundreds: Math.floor((n % 1000) / 100),
  tens: Math.floor((n % 100) / 10),
  ones: n % 10,
});

/** True if the number has a zero digit in a non-leading place (needs a dashed placeholder). */
export function hasZeroPlace(n: number): boolean {
  const c = split(n);
  const vals = [c.thousands ?? 0, c.hundreds ?? 0, c.tens, c.ones];
  const hi = vals.findIndex((v) => v > 0);
  if (hi < 0) return false;
  return vals.slice(hi + 1).some((v) => v === 0);
}

/** Dot color = the color of the product's place value. */
export const dotKey = (a: Place, b: Place): ColorKey => {
  const prod = LINE[a].worth * LINE[b].worth;
  if (prod >= 100000) return "teal";
  if (prod >= 10000) return "orange";
  if (prod >= 1000) return "purple";
  if (prod >= 100) return "green";
  if (prod >= 10) return "red";
  return "blue";
};

/* ---------- board geometry (shared by the big board and lesson pictures) ---------- */
const MID = 355;
function axis(c: Counts) {
  const places: Place[] = ["thousands", "hundreds", "tens", "ones"];
  const counts = places.map((p) => c[p] ?? 0);
  // Highest non-zero place. Every place below it gets a slot — even a zero
  // place — so place values line up in the diamond columns. Zero places
  // render as dashed placeholder lines.
  let hi = -1;
  for (let i = 0; i < 4; i++) {
    if (counts[i] > 0) {
      hi = i;
      break;
    }
  }
  const groups: { count: number; place: Place }[] = [];
  if (hi >= 0) {
    for (let i = hi; i < 4; i++) groups.push({ count: counts[i], place: places[i] });
  }

  const n = groups.reduce((s, g) => s + g.count, 0);
  const s = n > 16 ? 20 : n > 12 ? 24 : n > 8 ? 30 : n > 6 ? 36 : n > 5 ? 34 : 42;
  // Wide gaps between digit groups: the classic method needs clear space
  // between groups so the diamond slices fall in empty lanes.
  const gap = 2 * s + 20;

  const width = groups.reduce((sum, g) => sum + Math.max(0, g.count - 1) * s, 0) + Math.max(0, groups.length - 1) * gap;
  let p = MID - width / 2;
  const out: { pos: number; place: Place }[] = [];
  const ghosts: { pos: number; place: Place }[] = [];
  groups.forEach((g, idx) => {
    if (g.count === 0) ghosts.push({ pos: p, place: g.place });
    else for (let i = 0; i < g.count; i++) out.push({ pos: p + i * s, place: g.place });
    if (idx < groups.length - 1) p += Math.max(0, g.count - 1) * s + gap;
  });
  return { out, ghosts, s };
}

export function layout(top: Counts, side: Counts) {
  const v = axis(top);
  const h = axis(side);
  const dots: { id: string; x: number; y: number; color: ColorKey }[] = [];
  v.out.forEach((a, i) =>
    h.out.forEach((b, j) => dots.push({ id: `${i}-${j}`, x: a.pos, y: b.pos, color: dotKey(a.place, b.place) }))
  );
  return {
    v: v.out.map((l) => ({ x: l.pos, place: l.place })),
    h: h.out.map((l) => ({ y: l.pos, place: l.place })),
    vg: v.ghosts.map((l) => ({ x: l.pos, place: l.place })),
    hg: h.ghosts.map((l) => ({ y: l.pos, place: l.place })),
    dots,
    r: Math.min(v.s, h.s) * 0.3,
  };
}

/* ---------- task helpers ---------- */
export function colorCounts(t: Task): Record<ColorKey, number> {
  if (t.kind === "dots") return { teal: 0, orange: 0, purple: 0, green: 0, red: 0, blue: t.a * t.b };
  if (t.kind === "build") return { teal: 0, orange: 0, purple: 0, green: 0, red: 0, blue: 0 };
  const A = split(t.a),
    B = split(t.b);
  const thA = A.thousands ?? 0,
    hA = A.hundreds ?? 0,
    thB = B.thousands ?? 0,
    hB = B.hundreds ?? 0;
  return {
    teal: thA * hB + hA * thB,
    orange: thA * B.tens + hA * hB + A.tens * thB,
    purple: thA * B.ones + hA * B.tens + A.tens * hB + A.ones * thB,
    green: hA * B.ones + A.tens * B.tens + A.ones * hB,
    red: A.tens * B.ones + A.ones * B.tens,
    blue: A.ones * B.ones,
  };
}

export function stepsFor(t: Task, lv: Level): Step[] {
  const cc = colorCounts(t);
  const colors = ORDER.filter((c) => cc[c] > 0);
  const s: Step[] = [];
  if (t.kind !== "dots") s.push({ t: "build" });
  colors.forEach((color) => s.push({ t: "count", color }));
  if (lv.askWorth && colors.length === 1) s.push({ t: "worth", color: colors[0] });
  else if (colors.length > 1) s.push({ t: "sum" });
  s.push({ t: "done" });
  return s;
}

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Answer buttons: right answer plus wrong ones, in a random order every time. */
export function options(correct: number, cands: number[], n = 4): number[] {
  const set = new Set<number>([correct]);
  for (const c of shuffle(cands)) {
    if (set.size >= n) break;
    if (c > 0) set.add(c);
  }
  for (let k = 1; set.size < n; k++) set.add(correct + k);
  return shuffle([...set]);
}

/* ---------- lessons ---------- */
export type Mark =
  | { t: "dots"; n: number; color: string }
  | { t: "lines"; n: number; color: string }
  | { t: "text"; rows: string[] }
  | { t: "board"; top: [number, number]; side: [number, number] }
  | { t: "diamond" }
  | { t: "threeByTwo" }
  | { t: "megaColumns" }
  | { t: "mega" };

export type Art =
  | { k: "leo" }
  | { k: "board"; top: [number, number]; side: [number, number] }
  | { k: "count"; n: number }
  | { k: "trade" }
  | { k: "split"; n: number }
  | { k: "worth"; color: ColorKey; n: number }
  | { k: "sum"; parts: [ColorKey, number][] }
  | { k: "diamond" }
  | { k: "diamondColumns" }
  | { k: "bigDigits" }
  | { k: "carryColumns" }
  | { k: "threeByTwo" }
  | { k: "threeByTwoColumns" }
  | { k: "threeByFour" }
  | { k: "megaColumns" };

export interface Slide {
  text: string;
  art?: Art;
  lazy?: { hard: Mark; hardLabel: string; easy: Mark; easyLabel: string };
}

export interface Level {
  id: number;
  title: string;
  goal: string;
  emoji: string;
  mustTap?: boolean;
  askWorth?: boolean;
  red?: boolean;
  green?: boolean;
  purple?: boolean;
  gen: () => Task;
  slides: Slide[];
}

const R = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const GREY = "#94a3b8";
const B = LINE.ones.color,
  RED = LINE.tens.color;

export const LEVELS: Level[] = [
  {
    id: 1,
    title: "Dots are numbers",
    goal: "Count dots by tapping them",
    emoji: "👆",
    mustTap: true,
    gen: () => ({ kind: "dots", a: R(2, 4), b: R(2, 3) }),
    slides: [
      { art: { k: "leo" }, text: "Hi! I'm Leo. I do not like hard work. So I always look for the easy way." },
      { art: { k: "count", n: 5 }, text: "My first trick: tap each dot and count. 1, 2, 3… The last number you say is how many." },
      {
        lazy: { hard: { t: "text", rows: ["“Um… 7?", "Or 9?”"] }, hardLabel: "Guessing", easy: { t: "dots", n: 6, color: B }, easyLabel: "Tap and count" },
        text: "Why is it lazy? You touch each dot one time. No guessing. No doing it over.",
      },
    ],
  },
  {
    id: 2,
    title: "Lines are numbers",
    goal: "Make a number with lines",
    emoji: "📏",
    gen: () => ({ kind: "build", a: R(2, 6), b: 0 }),
    slides: [
      { art: { k: "board", top: [0, 3], side: [0, 0] }, text: "A line can be a number too. 3 lines mean 3." },
      { art: { k: "board", top: [0, 5], side: [0, 0] }, text: "Blue lines are ONES. Drag blue lines onto the board to make the number. Here is 5." },
      {
        lazy: { hard: { t: "text", rows: ["🍎🍎", "🍎🍎"] }, hardLabel: "Drawing 4 apples", easy: { t: "lines", n: 4, color: B }, easyLabel: "Drawing 4 lines" },
        text: "Why is it lazy? A line is the fastest thing to draw. One quick swipe!",
      },
    ],
  },
  {
    id: 3,
    title: "Crossing makes dots",
    goal: "Cross lines, then count the dots",
    emoji: "✖️",
    mustTap: true,
    gen: () => ({ kind: "multiply", a: R(2, 4), b: R(2, 4), preTop: true }),
    slides: [
      { art: { k: "board", top: [0, 2], side: [0, 1] }, text: "Some lines stand up. Some lines lie down. Where they cross, a dot pops up." },
      { art: { k: "board", top: [0, 2], side: [0, 3] }, text: "2 standing lines and 3 lying lines cross 6 times. So 2 × 3 = 6. The dots are the answer!" },
      {
        lazy: { hard: { t: "dots", n: 12, color: GREY }, hardLabel: "Drawing every dot", easy: { t: "board", top: [0, 3], side: [0, 4] }, easyLabel: "Lines make the dots" },
        text: "Why is it lazy? You never draw the dots. The lines make them for you.",
      },
    ],
  },
  {
    id: 4,
    title: "Lazy multiplying",
    goal: "Build both numbers yourself",
    emoji: "😎",
    mustTap: true,
    gen: () => ({ kind: "multiply", a: R(2, 5), b: R(2, 5) }),
    slides: [
      { art: { k: "board", top: [0, 3], side: [0, 0] }, text: "Now you do it all. The TOP number gets standing lines." },
      { art: { k: "board", top: [0, 3], side: [0, 4] }, text: "The SIDE number gets lying lines. Then count the dots. That is multiplying!" },
      {
        lazy: { hard: { t: "text", rows: ["3 × 1 = 3", "3 × 2 = 6", "3 × 3 = 9", "3 × 4 = ?"] }, hardLabel: "Remembering facts", easy: { t: "board", top: [0, 3], side: [0, 4] }, easyLabel: "Draw and count" },
        text: "Why is it lazy? You don't have to remember the answer. You draw it and count.",
      },
    ],
  },
  {
    id: 5,
    title: "Red means ten",
    goal: "Make tens with red lines",
    emoji: "🔴",
    red: true,
    gen: () => ({ kind: "build", a: R(1, 5) * 10, b: 0 }),
    slides: [
      { art: { k: "trade" }, text: "Ten blue lines are a lot to draw. So we trade them for 1 RED line. Red means 10." },
      { art: { k: "board", top: [3, 0], side: [0, 0] }, text: "3 red lines are 3 tens. That is 30." },
      {
        lazy: { hard: { t: "lines", n: 30, color: B }, hardLabel: "30 blue lines", easy: { t: "lines", n: 3, color: RED }, easyLabel: "3 red lines" },
        text: "Why is it lazy? Three lines do the work of thirty.",
      },
    ],
  },
  {
    id: 6,
    title: "Red and blue together",
    goal: "Split a number into tens and ones",
    emoji: "🔀",
    red: true,
    gen: () => ({ kind: "build", a: R(1, 4) * 10 + R(1, 5), b: 0 }),
    slides: [
      { art: { k: "split", n: 23 }, text: "23 has two digits. The 2 means 2 tens. The 3 means 3 ones." },
      { art: { k: "board", top: [2, 3], side: [0, 0] }, text: "So 23 is 2 red lines and 3 blue lines." },
      {
        lazy: { hard: { t: "lines", n: 23, color: B }, hardLabel: "23 blue lines", easy: { t: "board", top: [2, 3], side: [0, 0] }, easyLabel: "Only 5 lines" },
        text: "Why is it lazy? You make 23 with only 5 lines.",
      },
    ],
  },
  {
    id: 7,
    title: "Red dots are tens",
    goal: "Red crosses blue",
    emoji: "🔴",
    red: true,
    askWorth: true,
    gen: () => {
      const t = R(1, 4) * 10,
        o = R(2, 4);
      return Math.random() < 0.5 ? { kind: "multiply", a: t, b: o } : { kind: "multiply", a: o, b: t };
    },
    slides: [
      { art: { k: "board", top: [2, 0], side: [0, 3] }, text: "When RED crosses BLUE, the dot is RED. Multiply the worths: 10 × 1 = 10. Red means tens!" },
      { art: { k: "worth", color: "red", n: 6 }, text: "One of the lines was a ten. So each red dot is worth 10. 6 red dots are 60." },
      {
        lazy: { hard: { t: "dots", n: 60, color: GREY }, hardLabel: "Counting 60 dots", easy: { t: "dots", n: 6, color: DOT.red.color }, easyLabel: "Counting 6 dots" },
        text: "Why is it lazy? 20 × 3 the long way is 60 dots. Leo counts only 6.",
      },
    ],
  },
  {
    id: 8,
    title: "Green dots are hundreds",
    goal: "Red crosses red",
    emoji: "🟢",
    red: true,
    askWorth: true,
    gen: () => ({ kind: "multiply", a: R(1, 4) * 10, b: R(1, 4) * 10 }),
    slides: [
      { art: { k: "board", top: [2, 0], side: [3, 0] }, text: "When RED crosses RED, the dot is GREEN. Multiply the worths: 10 × 10 = 100. Green means hundreds!" },
      { art: { k: "worth", color: "green", n: 6 }, text: "Ten tens make one hundred. So each green dot is worth 100. 6 green dots are 600." },
      {
        lazy: { hard: { t: "dots", n: 600, color: GREY }, hardLabel: "Counting 600 dots", easy: { t: "dots", n: 6, color: DOT.green.color }, easyLabel: "Counting 6 dots" },
        text: "Why is it lazy? 20 × 30 the long way is 600 dots. Leo still counts only 6!",
      },
    ],
  },
  {
    id: 9,
    title: "Two colors of dots",
    goal: "Count each color by itself",
    emoji: "🎨",
    red: true,
    gen: () => ({ kind: "multiply", a: R(1, 3) * 10 + R(1, 4), b: R(2, 4) }),
    slides: [
      { art: { k: "board", top: [1, 2], side: [0, 3] }, text: "12 × 3 makes two colors of dots. Red dots and blue dots." },
      {
        art: { k: "sum", parts: [["red", 3], ["blue", 6]] },
        text: "Count each color by itself. Red: 3 tens are 30. Blue: 6 ones are 6. Then add: 30 + 6 = 36.",
      },
      {
        lazy: { hard: { t: "dots", n: 36, color: GREY }, hardLabel: "One big pile", easy: { t: "board", top: [1, 2], side: [0, 3] }, easyLabel: "Two small piles" },
        text: "Why is it lazy? Small piles are quick to count. The colors keep you from mixing them up.",
      },
    ],
  },
  {
    id: 10,
    title: "The big one",
    goal: "Two digits times two digits",
    emoji: "🏆",
    red: true,
    gen: () => ({ kind: "multiply", a: R(1, 3) * 10 + R(1, 4), b: R(1, 3) * 10 + R(1, 3) }),
    slides: [
      { art: { k: "board", top: [1, 2], side: [1, 3] }, text: "12 × 13 makes three colors. Green, red and blue." },
      {
        art: { k: "sum", parts: [["green", 1], ["red", 5], ["blue", 6]] },
        text: "Count each color by itself. Then add them all up. 100 + 50 + 6 = 156.",
      },
      {
        lazy: { hard: { t: "text", rows: ["   12", " × 13", " ────", "   36", " +120", " ────"] }, hardLabel: "Lots of steps", easy: { t: "board", top: [1, 2], side: [1, 3] }, easyLabel: "3 small counts" },
        text: "Why is it lazy? Three small counts and one add. Quick and neat!",
      },
    ],
  },
  {
    id: 11,
    title: "The diamond trick",
    goal: "Tilt to a diamond, slice columns",
    emoji: "💎",
    red: true,
    gen: () => {
      // Half the time, use a number with a zero place so students see the
      // dashed placeholder line keeping the columns lined up.
      if (Math.random() < 0.5) {
        const zeros = [
          { a: 101, b: 21 },
          { a: 20, b: 30 },
          { a: 101, b: 11 },
          { a: 30, b: 20 },
          { a: 110, b: 21 },
          { a: 102, b: 12 },
        ];
        return { kind: "multiply", ...zeros[Math.floor(Math.random() * zeros.length)] };
      }
      return { kind: "multiply", a: R(1, 3) * 10 + R(1, 3), b: R(1, 3) * 10 + R(1, 3) };
    },
    slides: [
      {
        art: { k: "diamond" },
        text: "Take your square grid and TILT it! Tip the top corner to the LEFT so it sits like a diamond. Same dots — brand-new shape! Here 11 × 11 becomes 1 hundred, 2 tens, 1 one = 121!",
      },
      {
        art: { k: "diamondColumns" },
        text: "Now draw STRAIGHT up-and-down lines to slice the diamond into columns. Left = Hundreds, Middle = Tens, Right = Ones. 12 × 12: 1 hundred, 4 tens, 4 ones = 144!",
      },
      {
        lazy: { hard: { t: "text", rows: ["Find blue pen...", "Find red pen...", "Find green pen..."] }, hardLabel: "Hunting for pens", easy: { t: "diamond" }, easyLabel: "1 pencil + columns" },
        text: "Why is it lazy? You only need ONE pencil. Tilt to a diamond, draw straight slices, and the place values sort themselves out! (Tip: leave BIG spaces between line groups so the slices fall in empty lanes.)",
      },
    ],
  },
  {
    id: 12,
    title: "Big digits & 87 × 49",
    goal: "Carrying & Leo's lazy secret",
    emoji: "⚡",
    red: true,
    gen: () => {
      // Numbers with bigger digits where carrying occurs in the sum.
      // Digits up to 9 are buildable now (line cap is 9).
      const list = [
        { a: 16, b: 15 },
        { a: 24, b: 18 },
        { a: 28, b: 14 },
        { a: 35, b: 24 },
        { a: 26, b: 25 },
        { a: 19, b: 24 },
        { a: 87, b: 49 },
        { a: 76, b: 38 },
        { a: 58, b: 47 },
        { a: 69, b: 57 },
      ];
      return { kind: "multiply", ...list[Math.floor(Math.random() * list.length)] };
    },
    slides: [
      {
        art: { k: "bigDigits" },
        text: "What about huge digits like 87 × 49? 7 × 9 makes 63 dots! Leo says: “Counting 63 dots by hand? My wrist hurts just thinking about it!”",
      },
      {
        art: { k: "carryColumns" },
        text: "When a column has more than 9 dots, CARRY over! 63 ones = keep 3, carry 6 tens. Tens: 72 + 28 + 6 = 106 tens! Keep 6, carry 10 hundreds. 32 + 10 = 42. Total: 4,263!",
      },
      {
        lazy: { hard: { t: "dots", n: 63, color: GREY }, hardLabel: "Drawing 63 dots", easy: { t: "text", rows: ["7 × 9 = 63", "(Write 3, carry 6!)"] }, easyLabel: "Times fact shortcut" },
        text: "Why is it lazy? When numbers have big digits, drawing 72 sticks is crazy hard work. Knowing your times-tables (7 × 9 = 63) is the REAL lazy way! Write the numbers in the columns without drawing 63 dots.",
      },
    ],
  },
  {
    id: 13,
    title: "3 digits × 2 digits",
    goal: "Hundreds, tens, and ones",
    emoji: "🚀",
    red: true,
    green: true,
    gen: () => {
      const list = [
        { a: 123, b: 21 },
        { a: 212, b: 13 },
        { a: 113, b: 22 },
        { a: 132, b: 21 },
        { a: 221, b: 13 },
        { a: 103, b: 23 },
      ];
      return { kind: "multiply", ...list[Math.floor(Math.random() * list.length)] };
    },
    slides: [
      {
        art: { k: "threeByTwo" },
        text: "Can we multiply a 3-digit number like 123 × 21? Yes! 3 groups of sticks standing up (green hundreds, red tens, blue ones), crossed by 2 groups lying down.",
      },
      {
        art: { k: "threeByTwoColumns" },
        text: "How many columns? 3 + 2 - 1 = 4 columns! Right to left: Ones (3×1=3), Tens (2+6=8), Hundreds (1+4=5), Thousands (1×2=2). Put them together: 2,583!",
      },
      {
        lazy: { hard: { t: "text", rows: ["  123", " × 21", " ────", "  123", "+2460", " ────"] }, hardLabel: "2 lines of math + zeros", easy: { t: "threeByTwo" }, easyLabel: "4 visual columns" },
        text: "Why is it lazy? Every step to the left is multiplied by 10. Ones → Tens → Hundreds → Thousands. Four quick column counts and you're done!",
      },
    ],
  },
  {
    id: 14,
    title: "3 digits × 4 digits",
    goal: "The Mega Grid (6 columns!)",
    emoji: "🌌",
    red: true,
    green: true,
    purple: true,
    gen: () => {
      // True 4-digit practice: small digits keep every column countable.
      const list = [
        { a: 121, b: 1112 },
        { a: 213, b: 1211 },
        { a: 112, b: 2111 },
        { a: 103, b: 1212 },
        { a: 221, b: 1111 },
      ];
      return { kind: "multiply", ...list[Math.floor(Math.random() * list.length)] };
    },
    slides: [
      {
        art: { k: "threeByFour" },
        text: "What about a giant problem like 213 × 1,214? 3 groups of sticks crossing 4 groups of sticks! Purple lines mean THOUSANDS.",
      },
      {
        art: { k: "megaColumns" },
        text: "Look at the columns: 3 + 4 - 1 = 6 diagonal columns! They go all the way up to HUNDRED-THOUSANDS: [100,000s] [10,000s] [1,000s] [100s] [10s] [1s].",
      },
      {
        lazy: { hard: { t: "text", rows: ["4 lines of work,", "12 carries,", "lots of zeros!"] }, hardLabel: "Giant scratchpad mess", easy: { t: "megaColumns" }, easyLabel: "6 clean diagonal slices" },
        text: "Why is it lazy? Leo's Mega Rule: (Digits in A) + (Digits in B) - 1 = Columns. The diagonal columns NEVER break, no matter how huge the numbers are!",
      },
    ],
  },
];
