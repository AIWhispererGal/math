import type { Step, StepProblem } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";

/**
 * The funny little letters of grown-up math. Each one is only a nickname
 * for an idea you can already picture:
 *   n any number · π the circle number · θ an angle · Δ a change ·
 *   Σ add them all · √ the side of a square · ∞ keeps going ·
 *   ε as tiny as you dare · i a quarter turn
 */
export type LtData =
  | { t: "n"; a: number; b: number; ns: number[] }
  | { t: "pi"; q: "what" | "where" | "use"; k: number }
  | { t: "theta"; kind: "tri" | "line"; known: number[] }
  | { t: "delta"; from: number; to: number; what: string }
  | { t: "sigma"; list: number[]; gauss: boolean }
  | { t: "root"; n: number; between: boolean }
  | { t: "inf"; k: number }
  | { t: "eps"; den: number }
  | { t: "i"; start: number; turns: number };

export type LtProblem = StepProblem<LtData>;

const num = (v: number) => (v < 0 ? `−${-v}` : String(v));
export const rule = (a: number, b: number) => `${a === 1 ? "" : a}n${b === 0 ? "" : ` + ${b}`}`;

export const nP = (a: number, b: number, ns: number[]): LtProblem => ({
  id: `n-${a}-${b}`,
  title: `The rule ${rule(a, b)}`,
  data: { t: "n", a, b, ns },
  steps: () =>
    ns.map(
      (n, i): Step => ({
        kind: "ask",
        key: `v${i}`,
        say:
          i === 0
            ? `n is a box that can hold ANY number. The rule says: ${a === 1 ? "take n" : `${a} times n`}${b ? `, then add ${b}` : ""}. Put ${n} in the box.`
            : i === ns.length - 1
            ? `Same rule, new number. That is the whole point of n: one rule for every number at once. Put ${fmt(n)} in.`
            : `Now put ${n} in the box.`,
        hint: `${a === 1 ? "" : `${a} × ${n} = ${a * n}. `}${b ? `Then add ${b}.` : ""}`,
        parts: [`n = ${fmt(n)}:   ${a === 1 ? "" : `${a} × `}${fmt(n)}${b ? ` + ${b}` : ""} = `, { blank: a * n + b }],
      })
    ),
  final: () => `${rule(a, b)} works for every n`,
});

export const piP = (q: "what" | "where" | "use", k = 1): LtProblem => ({
  id: `pi-${q}-${k}`,
  title: q === "what" ? "What is π?" : q === "where" ? "Where does π live?" : `${k === 1 ? "" : k}π`,
  data: { t: "pi", q, k },
  steps: () =>
    q === "what"
      ? [
          {
            kind: "choose",
            say: "You met π in The Circle's Secret. What is it?",
            options: [
              { label: "A number: a bit more than 3", value: 1 },
              { label: "A letter that stands for any number, like n", value: 2, wrong: "n can be any number. π is always the same one number. It just has a letter for a name because its digits never end." },
              { label: "A kind of shape", value: 3, wrong: "It comes from circles, but it is a number: how many acrosses fit around." },
            ],
          },
        ]
      : q === "where"
      ? [
          {
            kind: "ask",
            key: "lo",
            say: "π is about 3.14. Which two whole numbers does it sit between on the number line?",
            hint: "3.14 is more than 3 and less than 4.",
            parts: ["between ", { blank: 3 }, " and ", { blank: 4 }],
          },
          {
            kind: "choose",
            say: "Which one is it closer to?",
            options: [
              { label: "Closer to 3", value: 1 },
              { label: "Closer to 4", value: 2, wrong: "3.14 is only 0.14 past 3, and 0.86 away from 4." },
            ],
          },
        ]
      : [
          {
            kind: "ask",
            key: "est",
            say: `${k}π just means ${k} times π. Lazy guess first, using plain 3.`,
            hint: `${k} × 3.`,
            parts: [`${k} × 3 = `, { blank: 3 * k }],
          },
          {
            kind: "choose",
            say: `So ${k}π is a bit more than ${3 * k}. Which one is it?`,
            options: [
              { label: String(Math.round(314 + 100 * k) / 100), value: 2, wrong: `That is π PLUS ${k}. A number stuck to a letter means times.` },
              { label: String(Math.round(314 * k) / 100), value: 1 },
              { label: String(Math.round(3140 * k) / 100), value: 3, wrong: `Your guess was ${3 * k}. The answer should be close to that.` },
            ],
          },
        ],
  final: () => (q === "what" ? "π is a number, about 3.14" : q === "where" ? "3 < π < 4" : `${k}π ≈ ${Math.round(314 * k) / 100}`),
});

export const thetaP = (kind: "tri" | "line", known: number[]): LtProblem => {
  const total = 180;
  const s = known.reduce((p, q) => p + q, 0);
  return {
    id: `theta-${kind}-${known.join("-")}`,
    title: "Find θ",
    data: { t: "theta", kind, known },
    steps: () => [
      ...(known.length > 1
        ? [{ kind: "ask", key: "s", say: "θ is a Greek letter, said thay-ta. It is what people call an angle they do not know yet. An x for angles. Chase it: add the corners you know.", hint: `${known.join(" + ")}.`, parts: [`${known.join(" + ")} = `, { blank: s }] } as Step]
        : []),
      {
        kind: "ask",
        key: "x",
        say: known.length > 1 ? "The corners of a triangle add up to 180. θ gets the rest." : "θ is a Greek letter, said thay-ta. It is an x for angles. This one sits on a straight line with an angle you know.",
        hint: `180 − ${s}.`,
        parts: [`θ = ${total} − ${s} = `, { blank: total - s }, "°"],
      },
    ],
    final: () => `θ = ${total - s}°`,
  };
};

export const deltaP = (from: number, to: number, what: string): LtProblem => {
  const d = to - from;
  return {
    id: `delta-${from}-${to}`,
    title: `Δ ${what}`,
    data: { t: "delta", from, to, what },
    steps: () => [
      d >= 0 && from >= 0
        ? {
            kind: "ask",
            key: "d",
            say: `Δ is the Greek letter delta. It means "the change in". The ${what} went from ${num(from)} to ${num(to)}. Change is always: where it ended, take away where it started.`,
            hint: `${to} − ${from}.`,
            parts: [`Δ = ${num(to)} − ${num(from)} = `, { blank: d }],
          }
        : {
            kind: "choose",
            key: "d",
            say: `Δ means "the change in". The ${what} went from ${num(from)} to ${num(to)}. End take away start. Count the steps on the slider, and notice which way it went.`,
            options: [
              { label: num(-d), value: 2, wrong: `That is the right size, but look at the direction. It went ${d < 0 ? "down, so the change is dark (negative)" : "up, so the change is light (positive)"}.` },
              { label: num(d), value: 1 },
              { label: num(to + from), value: 3, wrong: "That is the two numbers added. A change is the distance between them." },
            ].filter((o, i, arr) => !o.wrong || (o.label !== num(d) && arr.findIndex((p) => p.label === o.label) === i)),
          },
    ],
    final: () => `Δ ${what} = ${num(to)} − ${from < 0 ? `(${num(from)})` : num(from)} = ${num(d)}`,
  };
};

export const sigmaP = (list: number[]): LtProblem => ({
  id: `sigma-${list.join("-")}`,
  title: `Σ of ${list.join(", ")}`,
  data: { t: "sigma", list, gauss: false },
  steps: () => [
    {
      kind: "ask",
      key: "s",
      say: "Σ is the Greek letter sigma, a capital S. It means: add them ALL up. That is it. A big scary sign for plain adding.",
      hint: "Look for pairs that make ten.",
      parts: [`${list.join(" + ")} = `, { blank: list.reduce((p, q) => p + q, 0) }],
    },
  ],
  final: () => `Σ = ${list.reduce((p, q) => p + q, 0)}`,
});

/** Σ of 1 to n, the lazy way a schoolboy called Gauss found: pair the ends. */
export const gaussP = (n: number): LtProblem => ({
  id: `gauss-${n}`,
  title: `Σ of 1 to ${n}`,
  data: { t: "sigma", list: Array.from({ length: n }, (_, i) => i + 1), gauss: true },
  steps: () => [
    { kind: "ask", key: "p", say: `Add up every number from 1 to ${n}? Too much work. Pair the first with the last: 1 and ${n}. Then 2 and ${n - 1}. What does every pair make?`, hint: `1 + ${n}.`, parts: [`1 + ${n} = `, { blank: n + 1 }] },
    { kind: "ask", key: "k", say: `${n} numbers, two in each pair. How many pairs?`, hint: `Half of ${n}.`, parts: [`${n} ÷ 2 = `, { blank: n / 2 }] },
    { kind: "ask", key: "s", say: `${n / 2} pairs, and every pair is ${n + 1}.`, hint: `${n / 2} × ${n + 1}.`, parts: [`${n / 2} × ${n + 1} = `, { blank: (n / 2) * (n + 1) }] },
  ],
  final: () => `1 + 2 + … + ${n} = ${(n / 2) * (n + 1)}`,
});

export const rootP = (n: number): LtProblem => {
  const s = Math.floor(Math.sqrt(n));
  const exact = s * s === n;
  return {
    id: `root-${n}`,
    title: `√${n}`,
    data: { t: "root", n, between: !exact },
    steps: () =>
      exact
        ? [
            {
              kind: "ask",
              key: "s",
              say: `√ is the square root sign. √${n} asks: a square is made of ${n} little squares. How long is one side?`,
              hint: `What number times itself makes ${n}?`,
              parts: [`√${n} = `, { blank: s }],
            },
          ]
        : [
            {
              kind: "ask",
              key: "s",
              say: `${n} little squares do not make a perfect square. But √${n} is still a number. It is trapped between two whole numbers. A square of side ${s} has ${s * s}. A square of side ${s + 1} has ${(s + 1) * (s + 1)}.`,
              hint: `${s} × ${s} = ${s * s} is too small. ${s + 1} × ${s + 1} = ${(s + 1) * (s + 1)} is too big.`,
              parts: [`√${n} is between `, { blank: s }, " and ", { blank: s + 1 }],
            },
          ],
    final: () => (exact ? `√${n} = ${s}, because ${s} × ${s} = ${n}` : `${s} < √${n} < ${s + 1}`),
  };
};

export const infP = (k: number): LtProblem => ({
  id: `inf-${k}`,
  title: "Half, then half of what is left",
  data: { t: "inf", k },
  steps: () => [
    {
      kind: "board",
      key: "k",
      say: `Shade half of the square. Then half of what is left. Then half of what is left again. Do it ${k} times.`,
      tip: "Tap Shade half of what is left. Then tap Done.",
      check: (v) => (v === k ? true : v < k ? `That is ${v}. Do it ${k} times.` : `That is ${v} times. Only ${k} this round.`),
    },
    { kind: "ask", key: "left", say: "Every time, the white part is cut in half. How big is the white part now?", hint: `Start at 1 and halve it ${k} times: the bottom number doubles each time.`, parts: ["white part = ", { frac: [1, { blank: 2 ** k }] }] },
    {
      kind: "choose",
      say: "Imagine never stopping. That is what ∞ means: it keeps going, there is no last step. How much of the square gets shaded in the end?",
      options: [
        { label: "More than the whole square", value: 2, wrong: "You only ever shade part of what is left. You can never go past the edge." },
        { label: "Closer and closer to the whole square, never more", value: 1 },
        { label: "It stops at about half", value: 3, wrong: "After one step it is already half. Every step adds more." },
      ],
    },
  ],
  final: () => "½ + ¼ + ⅛ + … closes in on 1. ∞ is not a number. It means no last step.",
});

export const epsP = (den: number): LtProblem => ({
  id: `eps-${den}`,
  title: `Beat ε = 1/${fmt(den)}`,
  data: { t: "eps", den },
  steps: () => [
    {
      kind: "board",
      key: "k",
      say: `ε is the Greek letter epsilon. It means a tiny amount, as tiny as someone dares to pick. I dare you: ε is 1/${fmt(den)}. Keep halving until the white part is smaller than that.`,
      tip: "Tap Shade half of what is left. Then tap Done.",
      check: (v) => (2 ** v > den ? true : `The white part is 1/${fmt(2 ** v)}. That is not smaller than 1/${fmt(den)} yet. A bigger bottom number means a smaller piece.`),
    },
    {
      kind: "choose",
      say: "You beat my ε. What if I pick one a thousand times smaller?",
      options: [
        { label: "I just halve some more. I always win.", value: 1 },
        { label: "Then I lose.", value: 2, wrong: "Halving never runs out. Whatever tiny ε I pick, enough halvings will get under it." },
      ],
    },
  ],
  final: (v) => `After ${v.k} halvings the white part is 1/${fmt(2 ** v.k)}, smaller than ε = 1/${fmt(den)}`,
});

/** Where a marker that started on `start` ends up after some quarter turns. */
export const spot = (start: number, turns: number) => {
  const t = ((turns % 4) + 4) % 4;
  const s = start === 1 ? "" : String(start);
  return t === 0 ? String(start) : t === 1 ? `${s}i` : t === 2 ? `−${start}` : `−${s}i`;
};

export const iP = (start: number, turns: number): LtProblem => ({
  id: `i-${start}-${turns}`,
  title: turns === 4 ? "All the way round" : `${start} × ${Array(turns).fill("i").join(" × ")}`,
  data: { t: "i", start, turns },
  steps: () => [
    {
      kind: "board",
      key: "t",
      say:
        turns === 1
          ? `Times −1 flips a number to the other side of zero. That is a half turn. So what would HALF of that flip be? A quarter turn. Give ${start} one quarter turn.`
          : turns === 4
          ? `Keep giving ${start} quarter turns until it is back exactly where it started.`
          : `Multiplying by i is a quarter turn. Start on ${start} and turn ${turns} times.`,
      tip: "Tap × i for each quarter turn. Then tap Done.",
      check: (v) => (v === turns ? true : turns === 4 ? "Not home yet. Keep turning until the marker is back on its starting spot." : `That is ${v} quarter ${v === 1 ? "turn" : "turns"}. Do ${turns}.`),
    },
    turns === 4
      ? { kind: "ask", key: "n", say: "Home again. How many quarter turns did that take?", hint: "Four quarters make a whole.", parts: ["quarter turns: ", { blank: 4 }] }
      : {
          kind: "choose",
          key: "at",
          say: turns === 1 ? `It left the number line! It is ${start} step${start === 1 ? "" : "s"} straight up, in a brand-new direction. Steps in that direction are counted in i. Where is it?` : "Two quarter turns make a half turn. Where did it land?",
          options: [spot(start, turns), spot(start, turns + 2), spot(start, turns + 1), "0"]
            .filter((l, i, arr) => arr.indexOf(l) === i)
            .slice(0, 3)
            .sort()
            .map((l, i) => ({
              label: l,
              value: i,
              wrong: l === spot(start, turns) ? undefined : "Look at where the marker is in the picture.",
            })),
        },
  ],
  final: () =>
    turns === 1
      ? `One quarter turn takes ${start} to ${spot(start, 1)}. That sideways direction is called i.`
      : turns === 2
      ? `${start} × i × i = ${spot(start, 2)}. Two quarter turns are one flip, so i × i = −1.`
      : "Four quarter turns bring you home: i × i × i × i = 1",
});
