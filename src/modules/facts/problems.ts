import type { Step, StepProblem, Vals } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";

/**
 * Times-table shortcuts. Every shortcut works on the FIRST number,
 * which is the number of rows in the dot picture:
 *   5 rows  = half of 10 rows
 *   2, 4, 8 = double, double, double
 *   9 rows  = 10 rows, take one row away
 *   others  = cut the rows into two easy chunks
 * "Turn it around" lets you put the handy number first.
 */
export type FactsData =
  | { t: "spin"; rows: number; cols: number }
  | { t: "half"; n: number; /** just 10 × n: never cut in half */ whole?: boolean }
  | { t: "dbl"; k: 2 | 4 | 8; n: number }
  | { t: "nine"; n: number }
  | { t: "cut"; a: number; b: number; must?: number }
  | { t: "pick"; a: number; b: number }
  | { t: "area"; a: number; b: number }
  | { t: "halve"; a: number; b: number; times: 1 | 2 };

export type FactsProblem = StepProblem<FactsData>;

/* ---------- step builders (shared by the lessons and by "pick your shortcut") ---------- */
export function halfSteps(n: number): Step[] {
  return [
    { kind: "ask", say: `Ten rows of ${n} is easy. Just write ${n} with a zero.`, hint: `10 × ${n} is ${n} tens.`, parts: [`10 × ${n} = `, { blank: 10 * n }] },
    {
      kind: "ask",
      say: `5 rows is half of 10 rows. So cut ${10 * n} in half.`,
      hint: `Half of ${10 * n}: split it into two equal piles. ${5 * n} + ${5 * n} = ${10 * n}.`,
      parts: [`half of ${10 * n} = `, { blank: 5 * n }],
    },
  ];
}

export function dblSteps(k: number, n: number): Step[] {
  const s: Step[] = [
    { kind: "ask", say: `Start with 2 rows of ${n}. That is ${n} + ${n}.`, hint: `${n} + ${n}. Count on from ${n}.`, parts: [`2 × ${n} = `, { blank: 2 * n }] },
  ];
  if (k >= 4)
    s.push({
      kind: "ask",
      say: `4 rows is 2 rows, two times. So double ${2 * n}.`,
      hint: `${2 * n} + ${2 * n}. Add the tens, then the ones.`,
      parts: [`4 × ${n} = double ${2 * n} = `, { blank: 4 * n }],
    });
  if (k >= 8)
    s.push({
      kind: "ask",
      say: `8 rows is 4 rows, two times. Double one more time.`,
      hint: `${4 * n} + ${4 * n}. Add the tens, then the ones.`,
      parts: [`8 × ${n} = double ${4 * n} = `, { blank: 8 * n }],
    });
  return s;
}

export function nineSteps(n: number): Step[] {
  return [
    { kind: "ask", say: `Pretend there are 10 rows of ${n}. That one is easy.`, hint: `10 × ${n} is ${n} tens.`, parts: [`10 × ${n} = `, { blank: 10 * n }] },
    {
      kind: "ask",
      say: `But we only want 9 rows. So take one row of ${n} away.`,
      hint: `${10 * n} − ${n}. Go back ${n} from ${10 * n}.`,
      parts: [`${10 * n} − ${n} = `, { blank: 9 * n }],
    },
  ];
}

export function cutSteps(a: number, b: number, v: Vals, must?: number): Step[] {
  const s: Step[] = [
    {
      kind: "board",
      key: "k",
      say:
        a > 5
          ? `${a} rows of ${b} is a lot. Cut the rows into two chunks. Tap a gap between rows, then tap Cut here. Tip: 5 rows is a friendly chunk.`
          : `Cut the ${a} rows into two chunks you know. Tap a gap between rows, then tap Cut here.`,
      tip: "Tap a gap between two rows. Then tap Cut here.",
      check: (k) =>
        k < 1 || k >= a
          ? "Tap a gap between two rows first."
          : must && k !== must && k !== a - must
          ? `Any cut works. But for this first one, cut after ${must} rows so we can do it together.`
          : true,
    },
  ];
  if (v.k === undefined) return s;
  const k = v.k;
  const r = a - k;
  s.push(
    {
      kind: "ask",
      say: `Top chunk first. ${k} ${k === 1 ? "row" : "rows"} of ${b}.`,
      hint: k === 5 ? `5 × ${b} is half of 10 × ${b}. Half of ${10 * b}.` : `${k} rows of ${b}. Count by ${b}s, ${k} ${k === 1 ? "time" : "times"}.`,
      parts: [`${k} × ${b} = `, { blank: k * b }],
    },
    {
      kind: "ask",
      say: `Now the bottom chunk. ${r} ${r === 1 ? "row" : "rows"} of ${b}.`,
      hint: r === 5 ? `5 × ${b} is half of 10 × ${b}. Half of ${10 * b}.` : `${r} rows of ${b}. Count by ${b}s, ${r} ${r === 1 ? "time" : "times"}.`,
      parts: [`${r} × ${b} = `, { blank: r * b }],
    },
    {
      kind: "ask",
      say: "Put the two chunks back together. Add them.",
      hint: `${k * b} + ${r * b}. Add the tens, then the ones.`,
      parts: [`${k * b} + ${r * b} = `, { blank: a * b }],
    }
  );
  return s;
}

/* ---------- problems ---------- */
const done = (a: number, b: number) => () => `${fmt(a)} × ${fmt(b)} = ${fmt(a * b)}`;

export const spinP = (rows: number, cols: number): FactsProblem => ({
  id: `spin-${rows}-${cols}`,
  title: `${rows} × ${cols}`,
  data: { t: "spin", rows, cols },
  steps: () => [
    { kind: "tap", say: `${rows} rows of ${cols}. That is a lot of rows to count. Turn the picture on its side.`, label: "Turn it around ↻" },
    {
      kind: "ask",
      say: `Same dots. Now it is ${cols} rows of ${rows}. Count by ${rows}s.`,
      hint: cols === 2 ? `${rows} + ${rows}.` : `Count by ${rows}s, ${cols} times.`,
      parts: [`${cols} × ${rows} = `, { blank: rows * cols }],
    },
    {
      kind: "ask",
      say: "No dots were added. No dots were taken away. So the first way has the same answer.",
      hint: `Turning does not change how many dots there are. It is still ${rows * cols}.`,
      parts: [`${rows} × ${cols} = `, { blank: rows * cols }],
    },
  ],
  final: () => `${rows} × ${cols} = ${cols} × ${rows} = ${rows * cols}`,
});

export const tenP = (n: number): FactsProblem => ({
  id: `ten-${n}`,
  title: `10 × ${n}`,
  data: { t: "half", n, whole: true },
  steps: () => [halfSteps(n)[0]],
  final: done(10, n),
});

export const halfP = (n: number): FactsProblem => ({ id: `half-${n}`, title: `5 × ${n}`, data: { t: "half", n }, steps: () => halfSteps(n), final: done(5, n) });

export const dblP = (k: 2 | 4 | 8, n: number): FactsProblem => ({ id: `dbl-${k}-${n}`, title: `${k} × ${n}`, data: { t: "dbl", k, n }, steps: () => dblSteps(k, n), final: done(k, n) });

export const nineP = (n: number): FactsProblem => ({ id: `nine-${n}`, title: `9 × ${n}`, data: { t: "nine", n }, steps: () => nineSteps(n), final: done(9, n) });

export const cutP = (a: number, b: number, must?: number): FactsProblem => ({
  id: `cut-${a}-${b}`,
  title: `${a} × ${b}`,
  data: { t: "cut", a, b, must },
  steps: (v) => cutSteps(a, b, v, must),
  final: (v) => `${a} × ${b} = ${v.k * b} + ${(a - v.k) * b} = ${a * b}`,
});

export const WAY = { cut: 1, dbl: 2, nine: 3, half: 4 } as const;

export const pickP = (a: number, b: number): FactsProblem => ({
  id: `pick-${a}-${b}`,
  title: `${a} × ${b}`,
  data: { t: "pick", a, b },
  steps: (v) => {
    const first: Step = {
      kind: "choose",
      key: "way",
      say: `${a} rows of ${b}. Look at the first number. Which shortcut fits?`,
      options: [
        {
          label: "Half of 10 rows",
          value: WAY.half,
          wrong: a === 5 ? undefined : `That one is for 5 rows, because 5 is half of 10. This has ${a} rows.`,
        },
        {
          label: "Double, double",
          value: WAY.dbl,
          wrong: a === 4 || a === 8 ? undefined : `Doubling lands on 2, 4 or 8 rows. This has ${a} rows.`,
        },
        {
          label: "10 rows, take one away",
          value: WAY.nine,
          wrong: a === 9 ? undefined : `That one is for 9 rows, because 9 is one less than 10. This has ${a} rows.`,
        },
        { label: "Cut it into two chunks", value: WAY.cut },
      ],
    };
    if (v.way === undefined) return [first];
    if (v.way === WAY.half) return [first, ...halfSteps(b)];
    if (v.way === WAY.dbl) return [first, ...dblSteps(a, b)];
    if (v.way === WAY.nine) return [first, ...nineSteps(b)];
    return [first, ...cutSteps(a, b, v)];
  },
  final: done(a, b),
});

export const areaP = (a: number, b: number): FactsProblem => {
  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;
  return {
    id: `area-${a}-${b}`,
    title: `${a} × ${b}`,
    data: { t: "area", a, b },
    steps: () => [
      {
        kind: "ask",
        say: `${b} is ${tens} and ${ones}. Do the tens chunk first. It is the green part.`,
        hint: `${a} × ${tens / 10} tens is ${a * (tens / 10)} tens. Write that with a zero.`,
        parts: [`${a} × ${tens} = `, { blank: a * tens }],
      },
      {
        kind: "ask",
        say: "Now the ones chunk. The orange part.",
        hint: `${a} rows of ${ones}. Count by ${ones}s, ${a} times.`,
        parts: [`${a} × ${ones} = `, { blank: a * ones }],
      },
      {
        kind: "ask",
        say: "Add the two chunks.",
        hint: `${a * tens} + ${a * ones}. Add the tens, then the ones.`,
        parts: [`${a * tens} + ${a * ones} = `, { blank: a * b }],
      },
    ],
    final: () => `${a} × ${b} = ${a * tens} + ${a * ones} = ${a * b}`,
  };
};

export const halveP = (a: number, b: number, times: 1 | 2): FactsProblem => ({
  id: `halve-${a}-${b}`,
  title: `${a} × ${b}`,
  data: { t: "halve", a, b, times },
  steps: () => {
    const s: Step[] = [];
    let x = a;
    let y = b;
    for (let i = 0; i < times; i++) {
      s.push(
        {
          kind: "ask",
          say: i === 0 ? `${x} × ${y} looks hard. Cut the block in half and slide one half over. First: half of ${x}?` : `Still not easy enough. Do it again. Half of ${x}?`,
          hint: `Two equal piles that make ${x}.`,
          parts: [`half of ${x} = `, { blank: x / 2 }],
        },
        {
          kind: "ask",
          say: `Half as tall means twice as wide. Double ${y}.`,
          hint: `${y} + ${y}.`,
          parts: [`double ${y} = `, { blank: y * 2 }],
        }
      );
      x /= 2;
      y *= 2;
    }
    s.push({
      kind: "ask",
      say: `Same block, new shape. ${x} × ${y} is a much easier fact.`,
      hint: y % 100 === 0 ? `${x} × ${y / 100} hundreds.` : `${x} × ${y / 10} tens is ${(x * y) / 10} tens. Write that with a zero.`,
      parts: [`${x} × ${y} = `, { blank: a * b }],
    });
    return s;
  },
  final: () => {
    const chain = [`${a} × ${b}`];
    let x = a;
    let y = b;
    for (let i = 0; i < times; i++) {
      x /= 2;
      y *= 2;
      chain.push(`${x} × ${y}`);
    }
    return `${chain.join(" = ")} = ${fmt(a * b)}`;
  },
});
