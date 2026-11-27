import type { Step, StepProblem, Vals } from "../../kit/StepPlay";

/**
 * Negative numbers without the scary minus sign.
 * Every number lives on a slider: light on one side of zero, dark on the
 * other, grey zero in the middle. A light chip and a dark chip cancel.
 * Only later do we admit that "−" is just a lazy way to write "dark".
 */
export type NgData =
  | { t: "spot"; n: number; mode: "set" | "read"; dash?: boolean }
  | { t: "cmp"; a: number; b: number; dash?: boolean }
  | { t: "chips"; light: number; dark: number; dash?: boolean }
  | { t: "dash"; n: number }
  | { t: "hop"; a: number; b: number; flip?: boolean }
  | { t: "take"; a: number; b: number }
  | { t: "times"; a: number; b: number };

export type NgProblem = StepProblem<NgData>;

/** "dark 3" / "light 3" / "zero" */
export const words = (n: number) => (n === 0 ? "zero" : `${n < 0 ? "dark" : "light"} ${Math.abs(n)}`);
/** "−3" / "3" */
export const num = (n: number) => (n < 0 ? `−${-n}` : String(n));
/** A number inside a sum: negatives get brackets. */
const inSum = (n: number) => (n < 0 ? `(−${-n})` : String(n));
const name = (n: number, dash?: boolean) => (dash ? num(n) : words(n));
const KIND = { dark: -1, zero: 0, light: 1 } as const;

/** Two small questions for a signed answer: which side of zero, then how far. */
function answer(value: number, key: string, sayKind: string, saySize: string, dash: boolean, hintSize?: string): Step[] {
  const s: Step[] = [
    {
      kind: "choose",
      key: `${key}k`,
      say: sayKind,
      options: [
        { label: dash ? "Light (above zero)" : "Light", value: KIND.light, wrong: value > 0 ? undefined : "Look at the picture. Is anything left on the light side?" },
        { label: dash ? "Dark (below zero, with a −)" : "Dark", value: KIND.dark, wrong: value < 0 ? undefined : "Look at the picture. Is anything left on the dark side?" },
        { label: "Grey zero. Nothing at all.", value: KIND.zero, wrong: value === 0 ? undefined : "Something is left. It is not zero." },
      ],
    },
  ];
  if (value !== 0)
    s.push({
      kind: "ask",
      key: `${key}n`,
      say: saySize,
      hint: hintSize ?? "Count the steps from grey zero.",
      parts: [value < 0 ? (dash ? "−" : "dark ") : dash ? "" : "light ", { blank: Math.abs(value) }],
    });
  return s;
}

/* ---------- lesson 1: a place on the slider ---------- */
export const setP = (n: number, story?: string): NgProblem => ({
  id: `set-${n}-${story ? story.length : 0}`,
  title: story ? "Where is it?" : `Find ${words(n)}`,
  data: { t: "spot", n, mode: "set" },
  steps: () => [
    {
      kind: "board",
      key: "at",
      say: story
        ? `${story} Slide the marker there. Below zero is the dark side.`
        : `Slide the marker to ${words(n)}. Start at grey zero. Count ${Math.abs(n)} ${Math.abs(n) === 1 ? "step" : "steps"} into the ${n < 0 ? "dark" : "light"}.`,
      tip: "Tap the arrows to slide the marker. Then tap Here.",
      check: (v) =>
        v === n ? true : v === -n ? `Right number of steps, wrong side. ${n < 0 ? "Below zero is the dark side." : "Above zero is the light side."}` : `That is ${words(v)}. We want ${Math.abs(n)} ${Math.abs(n) === 1 ? "step" : "steps"} from grey zero, on the ${n < 0 ? "dark" : "light"} side.`,
    },
  ],
  final: () => (story ? `${story.replace(/\.$/, "")}: ${words(n)}` : `${words(n)} is ${Math.abs(n)} from zero, on the ${n < 0 ? "dark" : "light"} side`),
});

export const readP = (n: number): NgProblem => ({
  id: `read-${n}`,
  title: "Read the marker",
  data: { t: "spot", n, mode: "read" },
  steps: () => answer(n, "r", "Where is the marker? First: which side of grey zero?", "How many steps from grey zero?", false),
  final: () => `The marker is on ${words(n)}`,
});

/* ---------- lesson 2: which is more ---------- */
export const cmpP = (a: number, b: number, ask = "Which number is MORE?", dash = false): NgProblem => {
  const hi = Math.max(a, b);
  const why = `More is always toward the light. ${name(hi, dash)} is further toward the light than ${name(Math.min(a, b), dash)}.`;
  return {
    id: `cmp-${a}-${b}`,
    title: `${name(a, dash)} or ${name(b, dash)}?`,
    data: { t: "cmp", a, b, dash },
    steps: () => [
      {
        kind: "choose",
        say: `${ask} Toward the light is more. Toward the dark is less.`,
        options: [
          { label: name(a, dash), value: 1, wrong: a === hi ? undefined : why },
          { label: name(b, dash), value: 2, wrong: b === hi ? undefined : why },
        ],
      },
      {
        kind: "ask",
        say: "How many steps apart are they on the slider?",
        hint: a * b < 0 ? `Count from ${name(Math.min(a, b), dash)} to grey zero, then on to ${name(hi, dash)}.` : "Count the steps between the two markers.",
        parts: ["steps apart: ", { blank: Math.abs(a - b) }],
      },
    ],
    final: () => `${name(hi, dash)} is more than ${name(Math.min(a, b), dash)}`,
  };
};

/* ---------- lessons 3 and 4: chips cancel ---------- */
export const chipsP = (light: number, dark: number, dash = false): NgProblem => {
  const left = light - dark;
  const pairs = Math.min(light, dark);
  return {
    id: `chips-${light}-${dark}-${dash ? 1 : 0}`,
    title: dash ? `${light} + (−${dark})` : `light ${light} and dark ${dark}`,
    data: { t: "chips", light, dark, dash },
    steps: () => [
      {
        kind: "board",
        key: "pairs",
        say: `${light} light ${light === 1 ? "chip" : "chips"} and ${dark} dark ${dark === 1 ? "chip" : "chips"}. A light and a dark cancel each other. Together they make grey zero. Cancel every pair you can.`,
        tip: "Tap Cancel a pair until no pairs are left. Then tap Done.",
        check: (v) => (v === pairs ? true : `There ${pairs - v === 1 ? "is" : "are"} still ${pairs - v} more ${pairs - v === 1 ? "pair" : "pairs"} to cancel.`),
      },
      ...answer(left, "a", "The pairs are gone. What kind of chips are left over?", "How many are left?", dash, "Count the chips that did not get cancelled."),
    ],
    final: () => (dash ? `${light} + (−${dark}) = ${num(left)}` : `light ${light} and dark ${dark} make ${words(left)}`),
  };
};

export const dashP = (n: number): NgProblem => ({
  id: `dash-${n}`,
  title: `Write ${words(n)} the lazy way`,
  data: { t: "dash", n },
  steps: () => [
    {
      kind: "choose",
      say: `Coloring every number is too much work. So people write a little dash for dark, and nothing for light. How do you write ${words(n)}?`,
      options: [
        { label: num(-Math.abs(n)), value: 1, wrong: n < 0 ? undefined : "The dash means dark. This one is light, so it gets no dash." },
        { label: String(Math.abs(n)), value: 2, wrong: n > 0 ? undefined : "No dash means light. This one is dark, so it needs the dash." },
      ],
    },
  ],
  final: () => `${words(n)} is written ${num(n)}`,
});

/* ---------- lessons 5 and 7: adding is hopping ---------- */
function hopSteps(a: number, b: number): Step[] {
  const dir = b < 0 ? KIND.dark : KIND.light;
  return [
    {
      kind: "choose",
      key: "dir",
      say: `Start on ${num(a)}. Now add ${num(b)}. Adding light hops toward the light. Adding dark hops toward the dark. Which way?`,
      options: [
        { label: "← toward the dark", value: KIND.dark, wrong: dir === KIND.dark ? undefined : `${num(b)} is a light number. Adding light goes toward the light.` },
        { label: "toward the light →", value: KIND.light, wrong: dir === KIND.light ? undefined : `${num(b)} is a dark number. Adding dark goes toward the dark.` },
      ],
    },
    ...answer(a + b, "s", `Hop ${Math.abs(b)} ${Math.abs(b) === 1 ? "step" : "steps"} that way. Which side of zero do you land on?`, "How far from zero is the landing spot?", true, "Count the hops on the slider, one at a time."),
  ];
}

export const hopP = (a: number, b: number): NgProblem => ({
  id: `hop-${a}-${b}`,
  title: `${num(a)} + ${inSum(b)}`,
  data: { t: "hop", a, b },
  steps: () => hopSteps(a, b),
  final: () => `${num(a)} + ${inSum(b)} = ${num(a + b)}`,
});

/** a − b, first rewritten as a + (opposite of b). */
export const flipP = (a: number, b: number): NgProblem => ({
  id: `flip-${a}-${b}`,
  title: `${num(a)} − ${inSum(b)}`,
  data: { t: "hop", a, b: -b, flip: true },
  steps: () => [
    {
      kind: "choose",
      say: `Taking away is the same as adding the opposite color. So ${num(a)} − ${inSum(b)} is the same as…`,
      options: [
        { label: `${num(a)} + ${inSum(-b)}`, value: 1 },
        { label: `${num(a)} + ${inSum(b)}`, value: 2, wrong: `That adds ${num(b)}. But we are taking ${num(b)} away, so add its opposite: ${num(-b)}.` },
        { label: `${num(-a)} + ${inSum(-b)}`, value: 3, wrong: `Only the number you take away flips. ${num(a)} stays as it is.` },
      ],
    },
    ...hopSteps(a, -b),
  ],
  final: () => `${num(a)} − ${inSum(b)} = ${num(a)} + ${inSum(-b)} = ${num(a - b)}`,
});

/* ---------- lesson 6: taking away with chips ---------- */
/** Zero pairs needed before |b| chips of b's color can be taken from a. */
export const pairsNeeded = (a: number, b: number) => Math.max(0, Math.abs(b) - (a * b > 0 ? Math.abs(a) : 0));

export const takeP = (a: number, b: number): NgProblem => {
  const need = pairsNeeded(a, b);
  const color = b < 0 ? "dark" : "light";
  const n = Math.abs(b);
  return {
    id: `take-${a}-${b}`,
    title: `${num(a)} − ${inSum(b)}`,
    data: { t: "take", a, b },
    steps: () => [
      ...(need > 0
        ? [
            {
              kind: "board",
              key: "added",
              say: `You have ${words(a)}. You must take away ${n} ${color} ${n === 1 ? "chip" : "chips"}, but there are not enough. Lazy fix: add zero pairs. A light and a dark together are worth nothing, so adding them changes nothing.`,
              tip: `Tap Add a zero pair until there are ${n} ${color} chips. Then tap Enough.`,
              check: (v: number) => (v === need ? true : v < need ? `Not enough yet. You need ${n} ${color} ${n === 1 ? "chip" : "chips"} to take away.` : `That is more than you need. ${need} ${need === 1 ? "pair is" : "pairs are"} enough.`),
            } as Step,
          ]
        : []),
      {
        kind: "tap",
        say: need > 0 ? `Now there are ${n} ${color} chips. Take them away.` : `You have ${words(a)}. Take away ${n} ${color} ${n === 1 ? "chip" : "chips"}.`,
        label: `Take away ${n} ${color}`,
      },
      ...answer(a - b, "a", "What kind of chips are left?", "How many are left?", true, "Count the chips that are still there."),
    ],
    final: () => `${num(a)} − ${inSum(b)} = ${num(a - b)}`,
  };
};

/* ---------- lesson 8: times ---------- */
export const timesP = (a: number, b: number): NgProblem => {
  const flips = (a < 0 ? 1 : 0) + (b < 0 ? 1 : 0);
  const size = Math.abs(a * b);
  return {
    id: `times-${a}-${b}`,
    title: `${num(a)} × ${inSum(b)}`,
    data: { t: "times", a, b },
    steps: () => [
      {
        kind: "ask",
        key: "size",
        say: `Forget the colors for a second. Just the sizes: ${Math.abs(a)} groups of ${Math.abs(b)}.`,
        hint: `${Math.abs(a)} × ${Math.abs(b)}.`,
        parts: [`${Math.abs(a)} × ${Math.abs(b)} = `, { blank: size }],
      },
      {
        kind: "ask",
        key: "flips",
        say: "Now the color. The chips start light. Every dash flips the color one time. How many dashes are in the question?",
        hint: `Look at ${num(a)} × ${inSum(b)} and count the − signs.`,
        parts: ["dashes: ", { blank: flips }],
      },
      {
        kind: "choose",
        key: "kind",
        say: flips === 0 ? "No flips. So the answer is…" : flips === 1 ? "One flip. Light turns to dark. So the answer is…" : "Two flips. Light to dark, then dark back to light. So the answer is…",
        options: [
          { label: `Light: ${size}`, value: KIND.light, wrong: flips === 1 ? "One flip turns light into dark." : undefined },
          { label: `Dark: −${size}`, value: KIND.dark, wrong: flips === 1 ? undefined : flips === 0 ? "Nothing flipped. It stays light." : "Two flips bring it back to light." },
        ],
      },
    ],
    final: () => `${num(a)} × ${inSum(b)} = ${num(a * b)}`,
  };
};

export type { Vals };
