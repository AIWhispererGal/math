import type { AskPart } from "../../kit/Ask";
import type { Step, StepProblem, Vals } from "../../kit/StepPlay";
import { gcd } from "../../shared/places";

/**
 * Fractions as slices of a square.
 * The whole method: if two fractions have different pieces, slice each
 * square the OTHER way too. Now both squares have the same small pieces,
 * and you can compare, add or subtract by counting.
 */
export type FrData =
  | { t: "read"; n: number; d: number }
  | { t: "equiv"; n: number; d: number; k: number }
  | { t: "shrink"; n: number; d: number }
  | { t: "like"; n1: number; n2: number; d: number; op: "+" | "-" }
  | { t: "cmp"; n1: number; d1: number; n2: number; d2: number }
  | { t: "unlike"; n1: number; d1: number; n2: number; d2: number; op: "+" | "-" }
  | { t: "mixed"; n: number; d: number; back?: boolean }
  | { t: "times"; n1: number; d1: number; n2: number; d2: number };

export type FrProblem = StepProblem<FrData>;

const NAMES: Record<number, string> = { 2: "halves", 3: "thirds", 4: "fourths", 5: "fifths", 6: "sixths", 8: "eighths", 9: "ninths", 10: "tenths", 12: "twelfths" };
export const pieces = (d: number) => NAMES[d] ?? `${d}ths`;
const Pieces = (d: number) => pieces(d)[0].toUpperCase() + pieces(d).slice(1);
const f = (n: number, d: number): AskPart => ({ frac: [n, d] });
const fb = (n: number, d: number): AskPart => ({ frac: [{ blank: n }, { blank: d }] });
const s = (n: number, d: number) => `${n}/${d}`;
const lowest = (n: number, d: number) => (g: number[]) => g[1] > 0 && g[0] * d === n * g[1] && gcd(g[0], g[1]) === 1;

/** One more step when the answer can be written with smaller numbers. */
function shrinkStep(n: number, d: number): Step[] {
  const g = gcd(n, d);
  if (g <= 1 || n === 0) return [];
  return [
    {
      kind: "ask",
      say: `${s(n, d)} can shrink. Glue the pieces into equal groups so the numbers get as small as they can.`,
      hint: `${n} and ${d} can both be split by ${g}.`,
      parts: [f(n, d), " = ", fb(n / g, d / g)],
      accept: lowest(n, d),
    },
  ];
}

export const readP = (n: number, d: number): FrProblem => ({
  id: `read-${n}-${d}`,
  title: "Name the fraction",
  data: { t: "read", n, d },
  steps: () => [
    {
      kind: "ask",
      say: `Count the equal pieces in the whole square. That is the bottom number. It is the NAME of the piece. Then count the shaded ones. That is the top number.`,
      hint: `The square is cut into ${d} equal pieces, so they are ${pieces(d)}. ${n} of them ${n === 1 ? "is" : "are"} shaded.`,
      parts: [fb(n, d)],
    },
    {
      kind: "ask",
      say: `Right. ${n} ${pieces(d)}. How many more ${pieces(d)} would fill the whole square?`,
      hint: `The whole square is ${d} ${pieces(d)}. ${n} are shaded already.`,
      parts: [`${n} + `, { blank: d - n }, ` = ${d} ${pieces(d)}`],
    },
  ],
  final: () => `${s(n, d)} is ${n} of ${d} equal pieces`,
});

export const equivP = (n: number, d: number, k: number): FrProblem => ({
  id: `equiv-${n}-${d}-${k}`,
  title: `${s(n, d)} = ?/${d * k}`,
  data: { t: "equiv", n, d, k },
  steps: () => [
    {
      kind: "board",
      key: "h",
      say: `This is ${s(n, d)}. I want the same amount, but in ${pieces(d * k)}. Slice the square across until it has ${d * k} pieces.`,
      tip: "Tap + to slice across. Then tap Done slicing.",
      check: (h) => (h === k ? true : `${d} strips cut into ${h} ${h === 1 ? "row" : "rows"} is ${d * h} pieces. We want ${d * k}.`),
    },
    {
      kind: "ask",
      say: `Nothing was added or taken away. Each old piece just became ${k} small ones. Count the shaded small pieces.`,
      hint: `${n} shaded ${n === 1 ? "strip" : "strips"}, each cut into ${k}. ${n} × ${k}.`,
      parts: [f(n, d), " = ", { frac: [{ blank: n * k }, d * k] }],
    },
  ],
  final: () => `${s(n, d)} = ${s(n * k, d * k)}  (top and bottom × ${k})`,
});

export const shrinkP = (n: number, d: number): FrProblem => ({
  id: `shrink-${n}-${d}`,
  title: `Shrink ${s(n, d)}`,
  data: { t: "shrink", n, d },
  steps: (v) => {
    const out: Step[] = [];
    let cn = n;
    let cd = d;
    for (let i = 0; gcd(cn, cd) > 1; i++) {
      const an = cn;
      const ad = cd;
      out.push({
        kind: "board",
        key: `g${i}`,
        say:
          i === 0
            ? `${s(an, ad)} has a lot of small pieces. Glue strips together in equal groups. The groups must fit the whole square AND the shaded part.`
            : `${s(an, ad)} can shrink again. Glue once more.`,
        tip: "Tap + or − to change the group size. Then tap Glue.",
        check: (g) =>
          g < 2
            ? "Groups of 1 change nothing. Try a bigger group."
            : ad % g !== 0
            ? `Groups of ${g} do not fit: ${ad} strips cannot be split into ${g}s with none left over.`
            : an % g !== 0
            ? `Groups of ${g} fit the square, but not the shaded part. ${an} shaded strips cannot be split into ${g}s.`
            : true,
      });
      const g = v[`g${i}`];
      if (g === undefined) break;
      out.push({
        kind: "ask",
        key: `a${i}`,
        say: `Glued in ${g}s. Count the big pieces now. How many are shaded, out of how many?`,
        hint: `${an} ÷ ${g} on top. ${ad} ÷ ${g} on the bottom.`,
        parts: [f(an, ad), " = ", fb(an / g, ad / g)],
      });
      if (v[`a${i}`] === undefined) break;
      cn /= g;
      cd /= g;
    }
    return out;
  },
  final: () => `${s(n, d)} = ${s(n / gcd(n, d), d / gcd(n, d))}`,
});

export const likeP = (n1: number, n2: number, d: number, op: "+" | "-"): FrProblem => {
  const r = op === "+" ? n1 + n2 : n1 - n2;
  const sign = op === "+" ? "+" : "−";
  return {
    id: `like-${n1}${op}${n2}-${d}`,
    title: `${s(n1, d)} ${sign} ${s(n2, d)}`,
    data: { t: "like", n1, n2, d, op },
    steps: () => [
      {
        kind: "ask",
        say: `Both squares are cut into ${pieces(d)}. Same size pieces. So just count them. ${n1} ${pieces(d)} ${op === "+" ? "and" : "take away"} ${n2} ${pieces(d)}.`,
        hint: `Only count pieces. ${n1} ${sign} ${n2}.`,
        parts: [`${n1} ${sign} ${n2} = `, { blank: r }, ` ${pieces(d)}`],
      },
      {
        kind: "ask",
        say: `Now write it as a fraction. The pieces are still ${pieces(d)}.`,
        hint: `The bottom number is the NAME of the piece. The pieces did not change size, so the bottom stays ${d}. Only the top changes.`,
        parts: [f(n1, d), ` ${sign} `, f(n2, d), " = ", fb(r, d)],
      },
      ...shrinkStep(r, d),
    ],
    final: () => `${s(n1, d)} ${sign} ${s(n2, d)} = ${s(r, d)}${gcd(r, d) > 1 ? ` = ${s(r / gcd(r, d), d / gcd(r, d))}` : ""}`,
  };
};

/** The two "slice it the other way" questions shared by compare, add and subtract. */
function sliceSteps(n1: number, d1: number, n2: number, d2: number): Step[] {
  return [
    {
      kind: "ask",
      key: "ra",
      say: `${Pieces(d1)} and ${pieces(d2)} are different sizes. You cannot count them together yet. Slice the first square ACROSS. Use the other fraction's bottom number.`,
      hint: `The other fraction is ${s(n2, d2)}. Its bottom number is ${d2}. Cut the first square into ${d2} rows.`,
      parts: ["first square: ", { blank: d2 }, " rows"],
    },
    {
      kind: "ask",
      key: "rb",
      say: `Now slice the second square DOWN. Use the first fraction's bottom number.`,
      hint: `The first fraction is ${s(n1, d1)}. Its bottom number is ${d1}. Cut the second square into ${d1} columns.`,
      parts: ["second square: ", { blank: d1 }, " columns"],
    },
    {
      kind: "ask",
      key: "ta",
      say: `Both squares have ${d1 * d2} small pieces now. Same size! Count the shaded pieces in the first square.`,
      hint: `${n1} shaded ${n1 === 1 ? "strip" : "strips"}, each cut into ${d2}. ${n1} × ${d2}.`,
      parts: [f(n1, d1), " = ", { frac: [{ blank: n1 * d2 }, d1 * d2] }],
    },
    {
      kind: "ask",
      key: "tb",
      say: "And the shaded pieces in the second square.",
      hint: `${n2} shaded ${n2 === 1 ? "strip" : "strips"}, each cut into ${d1}. ${n2} × ${d1}.`,
      parts: [f(n2, d2), " = ", { frac: [{ blank: n2 * d1 }, d1 * d2] }],
    },
  ];
}

export const cmpP = (n1: number, d1: number, n2: number, d2: number): FrProblem => {
  const a = n1 * d2;
  const b = n2 * d1;
  const D = d1 * d2;
  return {
    id: `cmp-${n1}-${d1}-${n2}-${d2}`,
    title: `${s(n1, d1)} or ${s(n2, d2)}?`,
    data: { t: "cmp", n1, d1, n2, d2 },
    steps: () => [
      ...sliceSteps(n1, d1, n2, d2),
      {
        kind: "choose",
        say: `Same size pieces. ${a} of them or ${b} of them. Which fraction is bigger?`,
        options: [
          { label: `${s(n1, d1)} is bigger`, value: 1, wrong: a > b ? undefined : `${s(n1, d1)} is ${a} small pieces. ${s(n2, d2)} is ${b} small pieces.` },
          { label: `${s(n2, d2)} is bigger`, value: 2, wrong: b > a ? undefined : `${s(n2, d2)} is ${b} small pieces. ${s(n1, d1)} is ${a} small pieces.` },
          { label: "They are the same amount", value: 0, wrong: a === b ? undefined : `Count again: ${a} pieces and ${b} pieces.` },
        ],
      },
    ],
    final: () => `${s(n1, d1)} ${a > b ? ">" : a < b ? "<" : "="} ${s(n2, d2)}  because  ${s(a, D)} ${a > b ? ">" : a < b ? "<" : "="} ${s(b, D)}`,
  };
};

export const unlikeP = (n1: number, d1: number, n2: number, d2: number, op: "+" | "-"): FrProblem => {
  const a = n1 * d2;
  const b = n2 * d1;
  const D = d1 * d2;
  const r = op === "+" ? a + b : a - b;
  const sign = op === "+" ? "+" : "−";
  return {
    id: `unlike-${n1}-${d1}${op}${n2}-${d2}`,
    title: `${s(n1, d1)} ${sign} ${s(n2, d2)}`,
    data: { t: "unlike", n1, d1, n2, d2, op },
    steps: () => [
      ...sliceSteps(n1, d1, n2, d2),
      {
        kind: "ask",
        say: `Same size pieces, so just count. ${a} ${op === "+" ? "and" : "take away"} ${b}. The pieces are ${pieces(D)}.`,
        hint: `${a} ${sign} ${b} on top. The bottom stays ${D}, because the pieces did not change size.`,
        parts: [f(a, D), ` ${sign} `, f(b, D), " = ", fb(r, D)],
      },
      ...shrinkStep(r, D),
    ],
    final: () => `${s(n1, d1)} ${sign} ${s(n2, d2)} = ${s(r, D)}${gcd(r, D) > 1 ? ` = ${s(r / gcd(r, D), D / gcd(r, D))}` : ""}`,
  };
};

export const mixedP = (n: number, d: number): FrProblem => {
  const w = Math.floor(n / d);
  const rem = n % d;
  return {
    id: `mixed-${n}-${d}`,
    title: `${s(n, d)} as wholes and pieces`,
    data: { t: "mixed", n, d },
    steps: () => [
      {
        kind: "ask",
        say: `${n} ${pieces(d)} is more than one whole square. How many ${pieces(d)} fill ONE whole square?`,
        hint: `Each square is cut into ${d} equal pieces.`,
        parts: ["1 whole = ", { blank: d }, ` ${pieces(d)}`],
      },
      {
        kind: "ask",
        say: `So every ${d} pieces make a whole. How many whole squares can ${n} pieces fill? How many pieces are left over?`,
        hint: `This is ${n} ÷ ${d}. The lines are the wholes. The leftover dots are the extra pieces.`,
        parts: [`${n} ${pieces(d)} = `, { blank: w }, ` whole${w === 1 ? "" : "s"} and `, { blank: rem }, ` ${pieces(d)}`],
      },
    ],
    final: () => `${s(n, d)} = ${w} and ${s(rem, d)}`,
  };
};

export const mixedBackP = (w: number, rem: number, d: number): FrProblem => ({
  id: `back-${w}-${rem}-${d}`,
  title: `${w} and ${s(rem, d)} as one fraction`,
  data: { t: "mixed", n: w * d + rem, d, back: true },
  steps: () => [
    {
      kind: "ask",
      say: `${w} whole ${w === 1 ? "square" : "squares"} and ${rem} more ${pieces(d)}. First: how many ${pieces(d)} are in the ${w === 1 ? "whole square" : `${w} whole squares`}?`,
      hint: `Each whole is ${d} ${pieces(d)}. ${w} × ${d}.`,
      parts: [`${w} whole${w === 1 ? "" : "s"} = `, { blank: w * d }, ` ${pieces(d)}`],
    },
    {
      kind: "ask",
      say: `Now add the ${rem} extra. Write it as one fraction.`,
      hint: `${w * d} + ${rem} on top. They are still ${pieces(d)}, so the bottom is ${d}.`,
      parts: [fb(w * d + rem, d)],
    },
  ],
  final: () => `${w} and ${s(rem, d)} = ${s(w * d + rem, d)}`,
});

export const timesP = (n1: number, d1: number, n2: number, d2: number): FrProblem => {
  const n = n1 * n2;
  const d = d1 * d2;
  return {
    id: `times-${n1}-${d1}-${n2}-${d2}`,
    title: `${s(n1, d1)} of ${s(n2, d2)}`,
    data: { t: "times", n1, d1, n2, d2 },
    steps: () => [
      {
        kind: "ask",
        key: "rows",
        say: `The pink part is ${s(n2, d2)}. We want ${s(n1, d1)} OF it. So slice the square across into ${pieces(d1)}. How many rows?`,
        hint: `${pieces(d1)} means ${d1} equal rows.`,
        parts: ["slice into ", { blank: d1 }, " rows"],
      },
      {
        kind: "ask",
        key: "all",
        say: `Good. The blue rows are ${s(n1, d1)} of the square. Count ALL the small pieces in the whole square. That is the new bottom number.`,
        hint: `${d2} columns and ${d1} rows. ${d2} × ${d1}.`,
        parts: ["all pieces: ", { blank: d }],
      },
      {
        kind: "ask",
        key: "both",
        say: `Now count the pieces that are pink AND blue. Those are ${s(n1, d1)} of ${s(n2, d2)}.`,
        hint: `${n2} pink ${n2 === 1 ? "column" : "columns"} cross ${n1} blue ${n1 === 1 ? "row" : "rows"}. ${n2} × ${n1}.`,
        parts: [f(n1, d1), " × ", f(n2, d2), " = ", { frac: [{ blank: n }, d] }],
      },
      ...shrinkStep(n, d),
    ],
    final: () => `${s(n1, d1)} × ${s(n2, d2)} = ${s(n, d)}${gcd(n, d) > 1 ? ` = ${s(n / gcd(n, d), d / gcd(n, d))}` : ""}  (top × top, bottom × bottom)`,
  };
};

export type { Vals };
