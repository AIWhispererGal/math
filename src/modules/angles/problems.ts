import type { Step, StepProblem } from "../../kit/StepPlay";

/**
 * Angles without a protractor. You almost never measure an angle.
 * You know a few facts and chase the missing one:
 *   a full turn is 360, a straight line is 180,
 *   angles across an X match, parallel lines copy the X,
 *   the corners of a triangle make a straight line.
 */
export type TriMode = "third" | "tear" | "iso-apex" | "iso-base" | "right" | "ext" | "vert";

export type AgData =
  | { t: "turn"; deg: number; mode: "set" | "read" }
  | { t: "line"; parts: number[] }
  | { t: "point"; parts: number[] }
  | { t: "cross"; a: number; want: "next" | "across" | "both" }
  /** A line crossing two parallel lines. Spots 0-3 go round an X: 0 and 2 are a, 1 and 3 are 180 − a. */
  | { t: "par"; a: number; given: number; want: number }
  /** angles = [bottom-left, bottom-right, top] */
  | { t: "tri"; angles: [number, number, number]; mode: TriMode; hide: number };

export type AgProblem = StepProblem<AgData>;

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

/* ---------- lesson 1: an angle is a turn ---------- */
const TURNS: Record<number, { name: string; how: string; parts: [string, number] }> = {
  360: { name: "a full turn", how: "all the way round", parts: ["a full turn = ", 360] },
  180: { name: "a half turn", how: "half of the way round", parts: ["360 ÷ 2 = ", 180] },
  90: { name: "a quarter turn", how: "a quarter of the way round", parts: ["360 ÷ 4 = ", 90] },
  270: { name: "three quarter turns", how: "three quarters of the way round", parts: ["3 × 90 = ", 270] },
  45: { name: "half of a quarter turn", how: "half of a quarter of the way round", parts: ["90 ÷ 2 = ", 45] },
  60: { name: "a third of a half turn", how: "a third of half the way round", parts: ["180 ÷ 3 = ", 60] },
  30: { name: "a third of a quarter turn", how: "a third of a quarter of the way round", parts: ["90 ÷ 3 = ", 30] },
};

export const turnP = (deg: number): AgProblem => ({
  id: `turn-${deg}`,
  title: `Make ${TURNS[deg].name}`,
  data: { t: "turn", deg, mode: "set" },
  steps: () => [
    {
      kind: "board",
      key: "at",
      say: `An angle is just how far something has turned. Turn the arm ${TURNS[deg].how}.`,
      tip: "Tap the turn buttons. Then tap That far.",
      check: (v) => (v === deg ? true : v < deg ? "Not far enough. Keep turning." : "Too far. Turn it back a bit."),
    },
    {
      kind: "ask",
      say: `A full turn is cut into 360 tiny steps called degrees. So how many degrees is ${TURNS[deg].name}?`,
      hint: `Work it out from 360: ${TURNS[deg].parts[0].replace(" = ", "")}.`,
      parts: [TURNS[deg].parts[0], { blank: deg }, "°"],
    },
  ],
  final: () => `${TURNS[deg].name[0].toUpperCase()}${TURNS[deg].name.slice(1)} is ${deg}°`,
});

export const kindP = (deg: number): AgProblem => ({
  id: `kind-${deg}`,
  title: `What kind of angle is ${deg}°?`,
  data: { t: "turn", deg, mode: "read" },
  steps: () => [
    {
      kind: "choose",
      say: "Compare it with a quarter turn, the square corner of a book. Is this angle smaller, the same, or bigger?",
      options: [
        { label: "Smaller than a square corner (sharp)", value: 1, wrong: deg < 90 ? undefined : `A square corner is 90°. This is ${deg}°.` },
        { label: "Exactly a square corner", value: 2, wrong: deg === 90 ? undefined : `A square corner is 90°. This is ${deg}°.` },
        { label: "Bigger than a square corner (wide)", value: 3, wrong: deg > 90 ? undefined : `A square corner is 90°. This is ${deg}°.` },
      ],
    },
  ],
  final: () => `${deg}° is ${deg < 90 ? "sharp. The grown-up word is acute." : deg === 90 ? "a square corner. The grown-up word is a right angle." : "wide. The grown-up word is obtuse."}`,
});

/* ---------- lessons 2 and 4: on a line, around a point ---------- */
function fill(total: number, parts: number[], what: string): Step[] {
  const known = parts.slice(0, -1);
  const s: Step[] = [];
  if (known.length > 1)
    s.push({
      kind: "ask",
      key: "sum",
      say: `${what} First add up the angles you know.`,
      hint: "Add the tens, then the ones.",
      parts: [`${known.join(" + ")} = `, { blank: sum(known) }],
    });
  s.push({
    kind: "ask",
    key: "x",
    say: known.length > 1 ? `The rest of the ${total} belongs to the missing angle.` : `${what} The missing angle is whatever is left.`,
    hint: `Count up from ${sum(known)} to ${total}, like in Friendly Jumps.`,
    parts: [`${total} − ${sum(known)} = `, { blank: total - sum(known) }, "°"],
  });
  return s;
}

export const lineP = (parts: number[]): AgProblem => ({
  id: `line-${parts.join("-")}`,
  title: "Angles on a straight line",
  data: { t: "line", parts },
  steps: () => fill(180, parts, "A straight line is a half turn. So the angles sitting on it add up to 180.")
  ,
  final: () => `${parts.join(" + ")} = 180`,
});

export const pointP = (parts: number[]): AgProblem => ({
  id: `point-${parts.join("-")}`,
  title: "Angles around a point",
  data: { t: "point", parts },
  steps: () => fill(360, parts, "All the way around a point is a full turn. So the angles add up to 360."),
  final: () => `${parts.join(" + ")} = 360`,
});

/* ---------- lesson 3: across the X ---------- */
export const crossP = (a: number, want: "next" | "across" | "both"): AgProblem => ({
  id: `cross-${a}-${want}`,
  title: want === "next" ? "The angle next door" : "The angle across the X",
  data: { t: "cross", a, want },
  steps: () => {
    if (want === "next")
      return [
        {
          kind: "ask",
          key: "n",
          say: `Two lines cross. One angle is ${a}°. The angle next door sits on a straight line with it.`,
          hint: `They share a straight line. 180 − ${a}.`,
          parts: [`180 − ${a} = `, { blank: 180 - a }, "°"],
        },
      ];
    if (want === "across")
      return [
        {
          kind: "ask",
          key: "x",
          say: `Two lines cross. One angle is ${a}°. What is the angle straight across the X? No sums needed.`,
          hint: "Angles across an X always match.",
          parts: ["across = ", { blank: a }, "°"],
        },
      ];
    return [
      {
        kind: "ask",
        key: "n",
        say: `Two lines cross. One angle is ${a}°. Start with the angle next door. It sits on a straight line with the ${a}.`,
        hint: `180 − ${a}.`,
        parts: [`180 − ${a} = `, { blank: 180 - a }, "°"],
      },
      {
        kind: "ask",
        key: "x",
        say: `Now the angle across the X. It sits on a straight line with that ${180 - a} too.`,
        hint: `180 − ${180 - a}.`,
        parts: [`180 − ${180 - a} = `, { blank: a }, "°"],
      },
    ];
  },
  final: () => (want === "next" ? `${a} + ${180 - a} = 180` : `Across the X: ${a}° and ${a}°. They always match.`),
});

/* ---------- lesson 5: parallel lines ---------- */
export const parP = (a: number, given: number, want: number): AgProblem => {
  const v = (spot: number) => (spot % 2 === 0 ? a : 180 - a);
  const shown = v(given);
  const other = 180 - shown;
  const answer = v(want);
  return {
    id: `par-${a}-${given}-${want}`,
    title: "A line across two parallel lines",
    data: { t: "par", a, given, want },
    steps: () => [
      {
        kind: "ask",
        key: "o",
        say: `The two lines are parallel, so the bottom X is a copy of the top X. That means the whole picture has only TWO different angles. One is ${shown}°. The other one sits next to it on a straight line.`,
        hint: `180 − ${shown}.`,
        parts: [`180 − ${shown} = `, { blank: other }, "°"],
      },
      {
        kind: "choose",
        key: "x",
        say: `So every angle here is ${Math.min(shown, other)}° or ${Math.max(shown, other)}°. Look at the one with the question mark. Is it a sharp one or a wide one?`,
        options: [Math.min(shown, other), Math.max(shown, other)].map((n) => ({
          label: `${n}° (${n < 90 ? "sharp" : "wide"})`,
          value: n,
          wrong: n === answer ? undefined : `Look at its shape. It is ${answer < 90 ? "smaller" : "bigger"} than a square corner.`,
        })),
      },
    ],
    final: () => `The missing angle is ${answer}°`,
  };
};

/* ---------- lessons 6 to 8: triangles ---------- */
const NAME = ["bottom-left", "bottom-right", "top"];

export const triP = (angles: [number, number, number], mode: TriMode, hide = 2): AgProblem => {
  const [A, B, C] = angles;
  const known = angles.filter((_, i) => i !== hide);
  const steps = (): Step[] => {
    if (mode === "tear")
      return [
        { kind: "tap", say: "Here is a triangle. Tear off its three corners and push them together, point to point.", label: "Tear off the corners" },
        {
          kind: "ask",
          say: "They make a straight line! Every triangle does this. So what do the three corners add up to?",
          hint: "A straight line is a half turn.",
          parts: [`${A} + ${B} + ${C} = `, { blank: 180 }, "°"],
        },
      ];
    if (mode === "iso-apex")
      return [
        {
          kind: "ask",
          key: "rest",
          say: `Two sides are the same length (see the little marks). So the two bottom angles match. The top is ${C}°. How much is left for the two bottom angles together?`,
          hint: `180 − ${C}.`,
          parts: [`180 − ${C} = `, { blank: 180 - C }],
        },
        {
          kind: "ask",
          key: "x",
          say: "They match, so share that equally between the two of them.",
          hint: `Half of ${180 - C}.`,
          parts: [`${180 - C} ÷ 2 = `, { blank: A }, "°"],
        },
      ];
    if (mode === "iso-base")
      return [
        {
          kind: "ask",
          key: "two",
          say: `Two sides are the same length, so the two bottom angles match. One is ${A}°. So the other is ${A}° too. Together?`,
          hint: `${A} + ${A}.`,
          parts: [`${A} + ${A} = `, { blank: 2 * A }],
        },
        { kind: "ask", key: "x", say: "The top angle gets the rest of the 180.", hint: `180 − ${2 * A}.`, parts: [`180 − ${2 * A} = `, { blank: C }, "°"] },
      ];
    if (mode === "right")
      return [
        {
          kind: "ask",
          key: "x",
          say: `The square corner uses up 90 of the 180. So the other two angles share the other 90. One of them is ${A}°.`,
          hint: `90 − ${A}.`,
          parts: [`90 − ${A} = `, { blank: C }, "°"],
        },
      ];
    if (mode === "ext")
      return [
        { kind: "ask", key: "sum", say: `Chase it in two hops. First the inside of the triangle. Add the two angles you know.`, hint: `${A} + ${C}.`, parts: [`${A} + ${C} = `, { blank: A + C }] },
        { kind: "ask", key: "in", say: "The third inside angle gets the rest of the 180.", hint: `180 − ${A + C}.`, parts: [`180 − ${A + C} = `, { blank: B }, "°"] },
        {
          kind: "ask",
          key: "x",
          say: `Now the outside angle. It sits on a straight line with that ${B}.`,
          hint: `180 − ${B}.`,
          parts: [`180 − ${B} = `, { blank: 180 - B }, "°"],
        },
      ];
    if (mode === "vert")
      return [
        {
          kind: "ask",
          key: "top",
          say: `The ${C}° is outside the triangle, across an X from the top corner. What is the top corner, inside?`,
          hint: "Angles across an X match.",
          parts: ["top corner = ", { blank: C }, "°"],
        },
        { kind: "ask", key: "sum", say: "Now it is an ordinary triangle. Add the two angles you know.", hint: `${A} + ${C}.`, parts: [`${A} + ${C} = `, { blank: A + C }] },
        { kind: "ask", key: "x", say: "The last corner gets the rest of the 180.", hint: `180 − ${A + C}.`, parts: [`180 − ${A + C} = `, { blank: B }, "°"] },
      ];
    return [
      {
        kind: "ask",
        key: "sum",
        say: "The three corners of a triangle make a straight line: 180. Add the two you know.",
        hint: `${known[0]} + ${known[1]}.`,
        parts: [`${known[0]} + ${known[1]} = `, { blank: known[0] + known[1] }],
      },
      {
        kind: "ask",
        key: "x",
        say: `The ${NAME[hide]} corner gets the rest.`,
        hint: `180 − ${known[0] + known[1]}.`,
        parts: [`180 − ${known[0] + known[1]} = `, { blank: angles[hide] }, "°"],
      },
    ];
  };
  return {
    id: `tri-${mode}-${angles.join("-")}-${hide}`,
    title: mode === "tear" ? "Tear the corners" : mode === "ext" ? "Chase the outside angle" : mode === "vert" ? "Chase it through the X" : "Find the missing corner",
    data: { t: "tri", angles, mode, hide },
    steps,
    final: () =>
      mode === "ext"
        ? `Outside angle = ${180 - B}°. Lazy check: it equals the two far corners, ${A} + ${C}.`
        : mode === "tear"
        ? "The corners of any triangle add up to 180°"
        : `${A} + ${B} + ${C} = 180`,
  };
};
