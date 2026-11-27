import type { Step, StepProblem } from "../../kit/StepPlay";
import { gcd } from "../../shared/places";

/**
 * Decimals. The decimal point is a fence between ones and tenths, and the
 * fence never moves. Digits live in columns and slide past it.
 * Every number here is stored as a whole count of hundredths, so 2.5 is 250.
 */
export type DcData =
  | { t: "read"; h: number }
  | { t: "zero"; h: number }
  | { t: "cmp"; a: number; b: number }
  | { t: "slide"; h: number; steps: 1 | 2; dir: "×" | "÷" }
  | { t: "add"; a: number; b: number; op: "+" | "−" }
  | { t: "grid"; a: number; b: number }
  | { t: "whole"; k: number; tenths: number }
  | { t: "same"; h: number };

export type DcProblem = StepProblem<DcData>;

/** 250 -> "2.5", 5 -> "0.05", 300 -> "3" */
export function dec(h: number): string {
  const s = (Math.round(h) / 100).toFixed(2);
  return s.replace(/0+$/, "").replace(/\.$/, "");
}
/** Digit of h (in hundredths) at a place: 0 = ones, -1 = tenths, -2 = hundredths, 1 = tens … */
export const digitAt = (h: number, place: number) => Math.floor(h / 10 ** (place + 2)) % 10;
const PLACE: Record<number, string> = { 2: "hundreds", 1: "tens", 0: "ones", [-1]: "tenths", [-2]: "hundredths" };

/* ---------- lessons 1 and 2: reading the columns ---------- */
export const readP = (h: number): DcProblem => {
  const two = digitAt(h, -2) > 0;
  return {
    id: `read-${h}`,
    title: "Read the columns",
    data: { t: "read", h },
    steps: () => [
      {
        kind: "ask",
        say: two
          ? "Count the dots in each column. Ones are left of the fence. Pink tenths come first after the fence, then cyan hundredths. An empty column gets a 0."
          : "Count the dots in each column. Ones are left of the fence. The pink dots right of the fence are tenths. An empty column gets a 0.",
        hint: `Ones: ${digitAt(h, 0)}. Tenths: ${digitAt(h, -1)}.${two ? ` Hundredths: ${digitAt(h, -2)}.` : ""}`,
        parts: [{ blank: digitAt(h, 0) }, " . ", { blank: digitAt(h, -1) }, ...(two ? [{ blank: digitAt(h, -2) }] : [])],
      },
    ],
    final: () => `${dec(h)} is ${[digitAt(h, 0) ? `${digitAt(h, 0)} ${digitAt(h, 0) === 1 ? "one" : "ones"}` : "", digitAt(h, -1) ? `${digitAt(h, -1)} ${digitAt(h, -1) === 1 ? "tenth" : "tenths"}` : "", two ? `${digitAt(h, -2)} ${digitAt(h, -2) === 1 ? "hundredth" : "hundredths"}` : ""].filter(Boolean).join(" and ")}`,
  };
};

/** Does a zero matter? 0.40 is 0.4, but 0.04 is not. */
export const zeroP = (h: number): DcProblem => {
  const t = digitAt(h, -1);
  // h is a number of tenths only, like 0.4 or 1.3
  const same = `${dec(h)}0`;
  const small = dec(Math.floor(h / 100) * 100 + t);
  return {
    id: `zero-${h}`,
    title: `Another way to write ${dec(h)}`,
    data: { t: "zero", h },
    steps: () => [
      {
        kind: "choose",
        say: `Which of these is the same amount as ${dec(h)}? Look at which column the ${t} sits in.`,
        options: [
          { label: same, value: 1 },
          { label: small, value: 2, wrong: `In ${small} the ${t} slid into the hundredths column. Those are much smaller pieces. A zero in the middle pushes digits over.` },
          { label: dec(h * 10), value: 3, wrong: `In ${dec(h * 10)} the ${t} moved left across the fence. That is ten times bigger.` },
        ],
      },
    ],
    final: () => `${dec(h)} = ${same}. A zero on the end changes nothing. A zero in the middle holds a spot.`,
  };
};

/* ---------- lesson 3: which is bigger ---------- */
export const cmpP = (a: number, b: number): DcProblem => {
  const hi = Math.max(a, b);
  let place = 1;
  while (place > -2 && digitAt(a, place) === digitAt(b, place)) place--;
  const why = `Line them up at the fence and read from the left. The ${PLACE[place]} column decides: ${digitAt(hi, place)} beats ${digitAt(Math.min(a, b), place)}.`;
  return {
    id: `cmp-${a}-${b}`,
    title: `${dec(a)} or ${dec(b)}?`,
    data: { t: "cmp", a, b },
    steps: () => [
      {
        kind: "choose",
        key: "col",
        say: "Line the numbers up at the fence. Read from the left. Which is the FIRST column where the two digits are different?",
        options: [0, -1, -2].map((p) => ({
          label: PLACE[p],
          value: p,
          wrong: p === place ? undefined : p > place ? `Both numbers have ${digitAt(a, p)} in the ${PLACE[p]} column. Keep reading to the right.` : `Stop sooner. The ${PLACE[place]} column is already different.`,
        })),
      },
      {
        kind: "choose",
        say: `So the ${PLACE[place]} column decides, and nothing to the right of it matters. Which number is bigger?`,
        options: [
          { label: dec(a), value: 1, wrong: a === hi ? undefined : why },
          { label: dec(b), value: 2, wrong: b === hi ? undefined : why },
        ],
      },
    ],
    final: () => `${dec(hi)} > ${dec(Math.min(a, b))}`,
  };
};

/* ---------- lessons 4 and 5: the digits slide ---------- */
export const slideP = (h: number, steps: 1 | 2, dir: "×" | "÷"): DcProblem => {
  const by = steps === 1 ? 10 : 100;
  const out = dir === "×" ? h * by : h / by;
  const wrongWay = dir === "×" ? h / by : h * by;
  const wrongSteps = dir === "×" ? h * (steps === 1 ? 100 : 10) : h / (steps === 1 ? 100 : 10);
  const opts = [out, wrongWay, wrongSteps].filter((v, i, arr) => Number.isInteger(v) && v > 0 && arr.indexOf(v) === i);
  return {
    id: `slide-${h}-${dir}-${by}`,
    title: `${dec(h)} ${dir} ${by}`,
    data: { t: "slide", h, steps, dir },
    steps: () => [
      {
        kind: "choose",
        key: "way",
        say: `${dir === "×" ? `Times ${by} makes every digit worth ${by} times more.` : `Dividing by ${by} makes every digit worth ${by} times less.`} The fence stays put. Which way do the digits slide?`,
        options: [
          { label: "← left, into bigger columns", value: 1, wrong: dir === "×" ? undefined : "Dividing makes things smaller. Smaller columns are to the right." },
          { label: "right, into smaller columns →", value: 2, wrong: dir === "÷" ? undefined : "Times makes things bigger. Bigger columns are to the left." },
        ],
      },
      {
        kind: "ask",
        key: "n",
        say: `How many columns does each digit slide? One column for every zero in ${by}.`,
        hint: `${by} has ${steps} ${steps === 1 ? "zero" : "zeros"}.`,
        parts: ["slide ", { blank: steps }, steps === 1 ? " column" : " columns"],
      },
      {
        kind: "choose",
        say: "Watch the digits slide. The fence did not move. Read the new number.",
        options: opts
          .map((v) => ({ label: dec(v), value: v, wrong: v === out ? undefined : v === wrongWay ? "That is the digits sliding the other way." : "Count the columns again." }))
          .sort((p, q) => p.value - q.value),
      },
    ],
    final: () => `${dec(h)} ${dir} ${by} = ${dec(out)}`,
  };
};

/* ---------- lesson 6: line up the fence ---------- */
export const addP = (a: number, b: number, op: "+" | "−"): DcProblem => {
  const res = op === "+" ? a + b : a - b;
  const sign = op;
  return {
    id: `add-${a}${op}${b}`,
    title: `${dec(a)} ${sign} ${dec(b)}`,
    data: { t: "add", a, b, op },
    steps: () => {
      const s: Step[] = [];
      let carry = 0;
      let note = "";
      const places = [-2, -1, 0, 1].filter((p) => p <= 0 || a >= 1000 || b >= 1000 || res >= 1000);
      for (const p of places) {
        const da = digitAt(a, p);
        const db = digitAt(b, p);
        if (p === -2 && da === 0 && db === 0) continue;
        const total = op === "+" ? da + db + carry : da - db;
        s.push({
          kind: "ask",
          key: `c${p}`,
          say:
            (s.length === 0 ? `The fences are lined up, so every column holds the same kind of piece. Start on the right, with the ${PLACE[p]}.` : `${note}Now the ${PLACE[p]}.`) +
            (carry ? " Add the 1 you traded up." : ""),
          hint: op === "+" ? `${da} + ${db}${carry ? " + 1" : ""}.` : `${da} take away ${db}.`,
          parts: [op === "+" ? `${da} + ${db}${carry ? " + 1" : ""} = ` : `${da} − ${db} = `, { blank: total }],
        });
        if (op === "+" && total >= 10) {
          note = `${total} ${PLACE[p]} is too many for one column. Keep ${total - 10} and trade ten of them for 1 in the next column. `;
          carry = 1;
        } else {
          note = "";
          carry = 0;
        }
      }
      return s;
    },
    final: () => `${dec(a)} ${sign} ${dec(b)} = ${dec(res)}`,
  };
};

/* ---------- lesson 7: times ---------- */
export const gridP = (a: number, b: number): DcProblem => ({
  id: `grid-${a}-${b}`,
  title: `0.${a} × 0.${b}`,
  data: { t: "grid", a, b },
  steps: () => [
    {
      kind: "ask",
      key: "n",
      say: `0.${a} is ${a} pink columns out of 10. 0.${b} of that is ${b} blue rows out of 10. Count the little squares that got BOTH colors.`,
      hint: `${a} columns cross ${b} rows. ${a} × ${b}.`,
      parts: ["both colors: ", { blank: a * b }, " squares"],
    },
    {
      kind: "choose",
      say: `The whole square has 100 little squares, so each one is a hundredth. ${a * b} hundredths is written…`,
      options: [
        { label: dec(a * b), value: 1 },
        { label: dec(a * b * 10), value: 2, wrong: `That would be ${a * b} tenths. These squares are hundredths: tenths of tenths.` },
        ...(a * b * 100 <= 9900 ? [{ label: dec(a * b * 100), value: 3, wrong: "Both numbers are less than 1. A piece of a piece is smaller, not bigger." }] : []),
      ],
    },
  ],
  final: () => `0.${a} × 0.${b} = ${dec(a * b)}  (tenths × tenths = hundredths)`,
});

export const wholeP = (k: number, tenths: number): DcProblem => ({
  id: `whole-${k}-${tenths}`,
  title: `${k} × ${dec(tenths * 10)}`,
  data: { t: "whole", k, tenths },
  steps: () => [
    {
      kind: "ask",
      key: "n",
      say: `${dec(tenths * 10)} is ${tenths} tenths. So ${k} × ${dec(tenths * 10)} is ${k} groups of ${tenths} tenths. Forget the fence for a second. How many tenths?`,
      hint: `${k} × ${tenths}.`,
      parts: [`${k} × ${tenths} = `, { blank: k * tenths }, " tenths"],
    },
    {
      kind: "choose",
      say: `${k * tenths} tenths. Ten tenths make a whole one. So ${k * tenths} tenths is written…`,
      options: [
        { label: dec(k * tenths * 10), value: 1 },
        { label: dec(k * tenths), value: 2, wrong: `That would be ${k * tenths} hundredths. These are tenths.` },
        { label: dec(k * tenths * 100), value: 3, wrong: `That would be ${k * tenths} whole ones. These are only tenths.` },
      ],
    },
  ],
  final: () => `${k} × ${dec(tenths * 10)} = ${dec(k * tenths * 10)}`,
});

/* ---------- lesson 8: three names ---------- */
export const sameP = (h: number): DcProblem => {
  const g = gcd(h, 100);
  return {
    id: `same-${h}`,
    title: `${dec(h)} three ways`,
    data: { t: "same", h },
    steps: () => [
      {
        kind: "ask",
        key: "f",
        say: `${dec(h)} of the big square is shaded. The square has 100 little squares. How many are shaded? That is the fraction.`,
        hint: `${dec(h)} is ${h} hundredths.`,
        parts: [`${dec(h)} = `, { frac: [{ blank: h }, 100] }],
      },
      {
        kind: "ask",
        key: "p",
        say: "Percent just means out of 100. So the percent is the same number again.",
        hint: `${h} out of 100 is ${h} percent.`,
        parts: [{ blank: h }, " %"],
      },
      ...(g > 1
        ? [
            {
              kind: "ask",
              key: "s",
              say: `${h}/100 can shrink. Glue the squares into equal groups, like in Slice It Fractions. What is the smallest way to write it?`,
              hint: `${h} and 100 can both be split by ${g}.`,
              parts: [{ frac: [h, 100] }, " = ", { frac: [{ blank: h / g }, { blank: 100 / g }] }],
              accept: (v: number[]) => v[1] > 0 && v[0] * 100 === h * v[1] && gcd(v[0], v[1]) === 1,
            } as Step,
          ]
        : []),
    ],
    final: () => `${dec(h)} = ${h}/100 = ${h}%${g > 1 ? ` = ${h / g}/${100 / g}` : ""}`,
  };
};
