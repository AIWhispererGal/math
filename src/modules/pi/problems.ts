import type { Step, StepProblem } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";

/**
 * Where pi comes from. Trap a circle between a shape inside it and a shape
 * outside it. Give the shapes more and more sides. The two numbers squeeze
 * together onto one number that never changes: a bit more than 3.14.
 * That squeezing is the idea grown-ups call a limit.
 */
export type PiData =
  | { t: "wrap"; d: number }
  | { t: "hex"; r: number }
  | { t: "square"; d: number }
  | { t: "squeeze"; goal: "digits" | "gap" | "talk"; digits?: string; gap?: number }
  | { t: "use"; d: number }
  | { t: "pizza"; r: number };

export type PiProblem = StepProblem<PiData>;

/** Distance around a shape with n sides drawn just inside the circle, counted in "acrosses". */
export const inner = (n: number) => n * Math.sin(Math.PI / n);
/** The same for the shape drawn just outside the circle. */
export const outer = (n: number) => n * Math.tan(Math.PI / n);
export const f4 = (v: number) => v.toFixed(4);
/** 3.14 × d written without floating-point dust: 31.4, 6.28, 314 */
export const times314 = (d: number) => String(Math.round(3140 * d) / 1000);

export const wrapP = (d: number): PiProblem => ({
  id: `wrap-${d}`,
  title: `A circle ${d} across`,
  data: { t: "wrap", d },
  steps: () => [
    {
      kind: "board",
      key: "k",
      say: `This circle is ${d} across. Take a string as long as the circle is wide, and lay it along the edge. Then another. How many fit around?`,
      tip: "Tap Lay one along the edge until no more fit. Then tap Done.",
      check: (v) => (v === 3 ? true : "There is still room for another whole one."),
    },
    {
      kind: "choose",
      say: "Three fit. Did they go ALL the way around?",
      options: [
        { label: "Not quite. A little gap is left.", value: 1 },
        { label: "Yes, exactly all the way.", value: 2, wrong: "Look closely at the edge. There is a small gap that is not covered." },
        { label: "No, only about half way.", value: 3, wrong: "Three strings cover almost all of it. Only a small gap is left." },
      ],
    },
    {
      kind: "ask",
      say: `So the way around is 3 acrosses and a little bit. Three acrosses of a circle ${d} wide is…`,
      hint: `3 × ${d}.`,
      parts: [`3 × ${d} = `, { blank: 3 * d }, " and a bit"],
    },
  ],
  final: () => `Around is a bit more than 3 × ${d} = ${3 * d}`,
});

export const hexP = (r: number): PiProblem => ({
  id: `hex-${r}`,
  title: "A six-sided shape inside",
  data: { t: "hex", r },
  steps: () => [
    {
      kind: "ask",
      key: "side",
      say: `Six triangles fit inside the circle. Every corner at the middle is 60°, and each triangle has two sides that are spokes of the circle, ${r} long. So all three corners are 60° and all three sides match. How long is the outside edge of one triangle?`,
      hint: "All three sides of each triangle are the same length as a spoke.",
      parts: ["edge = ", { blank: r }],
    },
    { kind: "ask", key: "around", say: "The six-sided shape has 6 of those edges. How far is it all the way around the shape?", hint: `6 × ${r}.`, parts: [`6 × ${r} = `, { blank: 6 * r }] },
    {
      kind: "ask",
      key: "times",
      say: `The circle is ${2 * r} across. So how many acrosses is the walk around the six-sided shape?`,
      hint: `${6 * r} ÷ ${2 * r}.`,
      parts: [`${6 * r} ÷ ${2 * r} = `, { blank: 3 }],
    },
  ],
  final: () => "The shape inside is exactly 3 acrosses. The circle bulges past it, so the circle is MORE than 3.",
});

export const squareP = (d: number): PiProblem => ({
  id: `square-${d}`,
  title: "A square outside",
  data: { t: "square", d },
  steps: () => [
    { kind: "ask", key: "side", say: `Now put the circle in a box that just touches it. The circle is ${d} across. How long is one side of the box?`, hint: "The box is exactly as wide as the circle.", parts: ["side = ", { blank: d }] },
    { kind: "ask", key: "around", say: "How far is it all the way around the box?", hint: `4 × ${d}.`, parts: [`4 × ${d} = `, { blank: 4 * d }] },
    { kind: "ask", key: "times", say: "How many acrosses is that?", hint: `${4 * d} ÷ ${d}.`, parts: [`${4 * d} ÷ ${d} = `, { blank: 4 }] },
  ],
  final: () => "The box outside is exactly 4 acrosses. The circle cuts the corners, so the circle is LESS than 4.",
});

export const digitsP = (digits: string): PiProblem => ({
  id: `digits-${digits}`,
  title: `Trap the circle until both say ${digits}`,
  data: { t: "squeeze", goal: "digits", digits },
  steps: () => [
    {
      kind: "board",
      key: "n",
      say: `The teal shape is inside the circle. The coral shape is outside. The circle is trapped between them. Give both shapes more sides. Stop when both numbers start with ${digits}.`,
      tip: "Tap Double the sides. Then tap Trapped.",
      check: (n) =>
        n < 3 ? "Tap Double the sides first." :
        f4(inner(n)).startsWith(digits) && f4(outer(n)).startsWith(digits) ? true : `Not yet. Inside says ${f4(inner(n))} and outside says ${f4(outer(n))}. Keep doubling until both start with ${digits}.`,
    },
    {
      kind: "choose",
      say: "The circle is stuck between those two numbers. So what do you know for sure about the circle's own number?",
      options: [
        { label: `It starts with ${digits} too.`, value: 1 },
        { label: "It could be anything.", value: 2, wrong: "It is trapped. It cannot be smaller than the inside number or bigger than the outside one." },
        { label: "It is exactly 3.", value: 3, wrong: "The inside shape is already bigger than 3, and the circle is bigger than that." },
      ],
    },
  ],
  final: (v) => `With ${v.n} sides: ${f4(inner(v.n))} < circle < ${f4(outer(v.n))}`,
});

export const gapP = (gap: number): PiProblem => ({
  id: `gap-${gap}`,
  title: `Make the gap smaller than ${gap}`,
  data: { t: "squeeze", goal: "gap", gap },
  steps: () => [
    {
      kind: "board",
      key: "n",
      say: `I dare you: get the two numbers so close that the gap between them is smaller than ${gap}.`,
      tip: "Tap Double the sides. Then tap Trapped.",
      check: (n) => (n < 3 ? "Tap Double the sides first." : outer(n) - inner(n) < gap ? true : `The gap is ${f4(outer(n) - inner(n))}. That is not smaller than ${gap} yet. Keep doubling.`),
    },
    {
      kind: "choose",
      say: "You won. What if I pick an even tinier gap next time?",
      options: [
        { label: "Just keep doubling. I can always win.", value: 1 },
        { label: "Then it is impossible.", value: 2, wrong: "Every doubling makes the gap about four times smaller. It never stops shrinking." },
      ],
    },
  ],
  final: (v) => `With ${v.n} sides the gap is only ${f4(outer(v.n) - inner(v.n))}`,
});

export const talkP = (): PiProblem => ({
  id: "talk",
  title: "What is a limit?",
  data: { t: "squeeze", goal: "talk" },
  steps: () => [
    {
      kind: "choose",
      say: "Will the shape with straight sides ever BE the circle, if you keep doubling?",
      options: [
        { label: "No. It always has corners. But it gets as close as you like.", value: 1 },
        { label: "Yes, after about 100 sides.", value: 2, wrong: "Even with a million sides there are still tiny straight edges. It never quite gets there." },
      ],
    },
    {
      kind: "choose",
      say: "So the two numbers close in on one number forever, and never reach it. What do grown-ups call the number they are closing in on?",
      options: [
        { label: "The limit", value: 1 },
        { label: "The total", value: 2, wrong: "A total is what you get by adding. This is the number the squeeze is heading toward." },
        { label: "The remainder", value: 3, wrong: "A remainder is what is left after dividing. This is the number the squeeze is heading toward." },
      ],
    },
  ],
  final: () => "The limit of the squeeze is the circle's number: π",
});

export const useP = (d: number): PiProblem => {
  const exact = times314(d);
  return {
    id: `use-${d}`,
    title: `Around a circle ${fmt(d)} across`,
    data: { t: "use", d },
    steps: () => [
      {
        kind: "ask",
        key: "est",
        say: `The circle's number is called π, said "pie". It is about 3.14. Lazy people guess first with plain 3. A circle ${fmt(d)} across is about how far around?`,
        hint: `3 × ${d}.`,
        parts: [`3 × ${fmt(d)} = `, { blank: 3 * d }],
      },
      {
        kind: "choose",
        key: "c",
        say: `So the real answer is a bit more than ${fmt(3 * d)}. Which of these is 3.14 × ${fmt(d)}?`,
        options: [times314(d / 10), exact, times314(d * 10)].map((t, i) => ({
          label: t,
          value: i,
          wrong: t === exact ? undefined : `Your guess was ${fmt(3 * d)}. The real answer must be just a bit bigger than that.`,
        })),
      },
    ],
    final: () => `Around ≈ 3.14 × ${fmt(d)} = ${exact}`,
  };
};

export const pizzaP = (r: number): PiProblem => {
  const half = times314(r);
  const area = times314(r * r);
  return {
    id: `pizza-${r}`,
    title: `How much pizza? Radius ${fmt(r)}`,
    data: { t: "pizza", r },
    steps: () => [
      { kind: "tap", say: `How much room is INSIDE a circle? Cut it into slices like a pizza, and line the slices up, pointing up, down, up, down.`, label: "Line up the slices" },
      {
        kind: "choose",
        key: "shape",
        say: "With thinner and thinner slices, the bumpy edge gets flatter and flatter. What shape is it closing in on?",
        options: [
          { label: "A rectangle", value: 1 },
          { label: "A triangle", value: 2, wrong: "Look at it. It has a flat top and a flat bottom." },
          { label: "A bigger circle", value: 3, wrong: "Look at it. The edges are getting straighter, not rounder." },
        ],
      },
      { kind: "ask", key: "tall", say: `How tall is it? Each slice reaches from the crust to the middle of the pizza. The radius is ${fmt(r)}.`, hint: "As tall as one slice is long.", parts: ["tall = ", { blank: r }] },
      {
        kind: "choose",
        key: "wide",
        say: `How wide is it? Half of the crust is along the top and half along the bottom. So it is HALF the way around. The whole way around is about 3.14 × ${fmt(2 * r)}.`,
        options: [times314(r), times314(2 * r), "3.14"]
          .filter((t, i, arr) => arr.indexOf(t) === i)
          .map((t, i) => ({ label: t, value: i, wrong: t === half ? undefined : t === times314(2 * r) ? "That is the whole way around. Only half of the crust is on top." : "That is π itself. Times it by the radius." })),
      },
      ...(r === 1
        ? []
        : [
            {
              kind: "choose",
              key: "area",
              say: `A rectangle's room is wide times tall: ${half} × ${fmt(r)}.`,
              options: [times314(r), area, times314(r * r * 10)]
                .filter((t, i, arr) => arr.indexOf(t) === i)
                .map((t, i) => ({ label: t, value: i, wrong: t === area ? undefined : `${half} × ${fmt(r)}. Slide the digits.` })),
            } as Step,
          ]),
    ],
    final: () => `Room inside = ${half} × ${fmt(r)} = ${area}   (π × radius × radius)`,
  };
};
