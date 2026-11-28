import type { Step, StepProblem } from "../../kit/StepPlay";

/**
 * Algebra with a cardboard box.
 * x is a box with a number hiding inside. Every box in a problem hides the
 * same number. A level scale stays level if you do the same thing to both
 * sides, so you unpack it until one box sits alone.
 */
export type Sym = "□" | "x";
export type Op = { op: "+" | "−" | "×" | "÷"; n: number };

export type AlData =
  | { t: "peek"; boxes: number; dots: number; x: number; sym: Sym; name?: boolean }
  /** a boxes + b dots  =  c boxes + d dots.  b < 0 means |b| dots are missing (dark chips). */
  | { t: "scale"; a: number; b: number; c: number; d: number; x: number; sym: Sym }
  | { t: "area"; k: number; n: number; x: number; solve: boolean }
  | { t: "back"; x: number; ops: Op[] }
  /** A heap puzzle, the way an Egyptian scribe posed it: words on a scroll, an uncounted pile. */
  | { t: "aha"; kind: "plus" | "times" | "part"; cover: Cover; lines: string[]; n: number; total: number; x: number; guess: number }
  /** Two kinds of wrapping, two different hidden numbers. */
  | { t: "gifts"; a: number; b: number; x: number; y: number };

/** Anything that hides a number will do. */
export type Cover = "heap" | "gift" | "laundry";
export const COVER: Record<Cover, { one: string; many: string; loose: string; looseOne: string }> = {
  heap: { one: "heap", many: "heaps", loose: "grains", looseOne: "grain" },
  gift: { one: "gift", many: "gifts", loose: "marbles", looseOne: "marble" },
  laundry: { one: "laundry pile", many: "laundry piles", loose: "socks", looseOne: "sock" },
};

export type AlProblem = StepProblem<AlData>;

const term = (boxes: number, sym: Sym) => (boxes === 0 ? "" : boxes === 1 ? sym : `${boxes}${sym}`);
/** "2x + 3", "x − 4", "8" */
export function side(boxes: number, dots: number, sym: Sym): string {
  const t = term(boxes, sym);
  if (!t) return String(dots);
  if (dots === 0) return t;
  return `${t} ${dots > 0 ? "+" : "−"} ${Math.abs(dots)}`;
}
export const eq = (a: number, b: number, c: number, d: number, sym: Sym) => `${side(a, b, sym)} = ${side(c, d, sym)}`;
const boxWord = (n: number) => (n === 1 ? "box" : "boxes");

/* ---------- lessons 1 and 2: what is in the box ---------- */
export const peekP = (boxes: number, dots: number, x: number, sym: Sym = "□"): AlProblem => ({
  id: `peek-${boxes}-${dots}-${x}-${sym}`,
  title: sym === "x" ? `${side(boxes, dots, sym)}  when x = ${x}` : `${side(boxes, dots, sym)}  when each box holds ${x}`,
  data: { t: "peek", boxes, dots, x, sym },
  steps: () => [
    ...(boxes > 1
      ? [
          {
            kind: "ask",
            say: `Every box holds ${x}. There are ${boxes} boxes. How many dots are hiding in the boxes altogether?`,
            hint: `${boxes} groups of ${x}.`,
            parts: [`${boxes} × ${x} = `, { blank: boxes * x }],
          } as Step,
        ]
      : []),
    {
      kind: "ask",
      say: dots > 0 ? `Now add the ${dots} loose ${dots === 1 ? "dot" : "dots"} sitting next to the ${boxWord(boxes)}.` : "No loose dots. So that is everything on the plate.",
      hint: `${boxes * x} in the ${boxWord(boxes)}, plus ${dots} loose.`,
      parts: [`${boxes * x} + ${dots} = `, { blank: boxes * x + dots }],
    },
  ],
  final: () => `${side(boxes, dots, sym)} = ${boxes * x + dots}  when ${sym === "x" ? "x" : "the box"} is ${x}`,
});

/** Picture to shorthand: 2 boxes and 3 dots is 2x + 3, never 5x. */
export const nameP = (boxes: number, dots: number, x: number): AlProblem => ({
  id: `name-${boxes}-${dots}`,
  title: "Write it the lazy way",
  data: { t: "peek", boxes, dots, x, sym: "x", name: true },
  steps: () => [
    {
      kind: "choose",
      say: `${boxes} ${boxWord(boxes)} and ${dots} loose ${dots === 1 ? "dot" : "dots"}. Drawing boxes is work, so we call a box x. How do you write this plate?`,
      options: [
        { label: side(boxes, dots, "x"), value: 1 },
        { label: `${boxes + dots}x`, value: 2, wrong: `Boxes and loose dots are different things. You cannot squash them into ${boxes + dots} boxes. Keep them apart.` },
        { label: side(dots, boxes, "x"), value: 3, wrong: `That says ${dots} ${boxWord(dots)} and ${boxes} loose. Look again: which number counts the boxes?` },
      ],
    },
    {
      kind: "ask",
      say: `Right. Now someone peeks: x is ${x}. How many dots are on the plate altogether?`,
      hint: `${boxes} × ${x} in the ${boxWord(boxes)}, plus ${dots} loose.`,
      parts: [`${side(boxes, dots, "x")} = `, { blank: boxes * x + dots }],
    },
  ],
  final: () => `${side(boxes, dots, "x")} = ${boxes * x + dots}  when x = ${x}`,
});

/* ---------- the scale ---------- */
export const scaleP = (a: number, b: number, c: number, d: number, sym: Sym = "x"): AlProblem => {
  const n = a - c;
  const rhs = d - b;
  const x = rhs / n;
  return {
    id: `scale-${a}-${b}-${c}-${d}`,
    title: eq(a, b, c, d, sym),
    data: { t: "scale", a, b, c, d, x, sym },
    steps: () => {
      const s: Step[] = [];
      if (c > 0)
        s.push({
          kind: "board",
          key: "bx",
          say: "Boxes on both sides. Take one box off EACH side. Both sides lose the same, so the scale stays level. Keep going until only one side has boxes.",
          tip: "Tap Take a box from each side. Then tap Done.",
          check: (v) => (v === c ? true : "There are still boxes on both sides."),
        });
      if (b > 0)
        s.push({
          kind: "board",
          key: "dt",
          say: `${c > 0 ? "Now" : "The scale is level. To find what is in the box,"} get the ${boxWord(n)} alone. Take a dot off EACH side until no loose dots sit next to the ${boxWord(n)}.`,
          tip: "Tap Take a dot from each side. Then tap Done.",
          check: (v) => (v === b ? true : `There are still loose dots next to the ${boxWord(n)}.`),
        });
      if (b < 0)
        s.push({
          kind: "board",
          key: "ad",
          say: `${side(a, b, sym)} means ${-b} ${-b === 1 ? "dot is" : "dots are"} missing. The dark chips are the holes. Add a dot to EACH side. On the left it fills a hole. Keep going until the holes are gone.`,
          tip: "Tap Add a dot to each side. Then tap Done.",
          check: (v) => (v === -b ? true : v < -b ? "There are still holes next to the box." : "Too many. Stop when the holes are just filled."),
        });
      s.push(
        n > 1
          ? {
              kind: "ask",
              key: "x",
              say: `${n} boxes balance ${rhs} dots. Every box holds the same amount. Share the dots out equally.`,
              hint: `${rhs} shared between ${n} boxes.`,
              parts: [`${rhs} ÷ ${n} = `, { blank: x }],
            }
          : {
              kind: "ask",
              key: "x",
              say: "One box, all alone. Whatever balances it is what it holds. Count.",
              hint: "Count the dots on the other side.",
              parts: [`${sym} = `, { blank: x }],
            }
      );
      if (a > 1 || b !== 0)
        s.push({
          kind: "ask",
          say: `Lazy people check, so they never do a problem twice. Put ${x} back in ${a === 1 ? "the box" : "every box"} on the left side. The right side is worth ${c * x + d}. Does the left side match?`,
          hint: `${a === 1 ? "" : `${a} × `}${x}${b === 0 ? "" : b > 0 ? `, then add ${b}` : `, then take away ${-b}`}.`,
          parts: [`${a === 1 ? "" : `${a} × `}${x}${b === 0 ? "" : ` ${b > 0 ? "+" : "−"} ${Math.abs(b)}`} = `, { blank: a * x + b }],
        });
      return s;
    },
    final: () => `${eq(a, b, c, d, sym)}   so   ${sym} = ${x}`,
  };
};

/* ---------- break-apart with a box ---------- */
export const areaP = (k: number, n: number, x: number, solve: boolean): AlProblem => {
  const total = k * (x + n);
  return {
    id: `area-${k}-${n}-${x}-${solve ? 1 : 0}`,
    title: solve ? `${k}(x + ${n}) = ${total}` : `${k}(x + ${n})`,
    data: { t: "area", k, n, x, solve },
    steps: () => [
      {
        kind: "ask",
        key: "kn",
        say: `${k}(x + ${n}) means ${k} rows, and each row is a box and ${n} dots. Cut it in two, just like Break-Apart Facts. The box part is ${k} boxes: ${k}x. How many dots in the dot part?`,
        hint: `${k} rows of ${n}.`,
        parts: [`${k}(x + ${n}) = ${k}x + `, { blank: k * n }],
      },
      ...(solve
        ? [
            {
              kind: "ask",
              key: "rest",
              say: `So ${k}x + ${k * n} = ${total}. Take ${k * n} dots off both sides.`,
              hint: `${total} − ${k * n}.`,
              parts: [`${k}x = ${total} − ${k * n} = `, { blank: total - k * n }],
            } as Step,
            {
              kind: "ask",
              key: "x",
              say: `${k} boxes balance ${total - k * n} dots. Share them out.`,
              hint: `${total - k * n} ÷ ${k}.`,
              parts: ["x = ", { blank: x }],
            } as Step,
          ]
        : []),
    ],
    final: () => (solve ? `${k}(x + ${n}) = ${total}   so   x = ${x}` : `${k}(x + ${n}) = ${k}x + ${k * n}`),
  };
};

/* ---------- run the machine backwards ---------- */
const apply = (v: number, o: Op) => (o.op === "+" ? v + o.n : o.op === "−" ? v - o.n : o.op === "×" ? v * o.n : v / o.n);
const UNDO: Record<Op["op"], Op["op"]> = { "+": "−", "−": "+", "×": "÷", "÷": "×" };
const SAY: Record<Op["op"], (n: number) => string> = {
  "+": (n) => `add ${n}`,
  "−": (n) => `take away ${n}`,
  "×": (n) => (n === 2 ? "double it" : `times it by ${n}`),
  "÷": (n) => (n === 2 ? "cut it in half" : `divide it by ${n}`),
};
/** The value after each op, starting from x. */
export const trail = (x: number, ops: Op[]) => ops.reduce<number[]>((acc, o) => [...acc, apply(acc[acc.length - 1], o)], [x]);

export const backP = (x: number, ops: Op[]): AlProblem => {
  const vals = trail(x, ops);
  const end = vals[vals.length - 1];
  const story = `I think of a number. I ${ops.map((o) => SAY[o.op](o.n)).join(", then ")}. I get ${end}.`;
  return {
    id: `back-${x}-${ops.map((o) => o.op + o.n).join("")}`,
    title: "What was my number?",
    data: { t: "back", x, ops },
    steps: () =>
      [...ops].reverse().map((o, i): Step => {
        const j = ops.length - 1 - i; // index of the op being undone
        const from = vals[j + 1];
        return {
          kind: "ask",
          key: `u${i}`,
          say:
            i === 0
              ? `${story} Lazy way: walk it backwards. The last thing I did was ${SAY[o.op](o.n)}. Undo it.`
              : `Keep walking backwards. Before that I did: ${SAY[o.op](o.n)}. Undo it.`,
          hint: `The opposite of ${o.op} ${o.n} is ${UNDO[o.op]} ${o.n}.`,
          parts: [`${from} ${UNDO[o.op]} ${o.n} = `, { blank: vals[j] }],
        };
      }),
    final: () => `The number was ${x}`,
  };
};

/* ---------- the heap: puzzles from a 3,500-year-old scroll ---------- */
/** "A heap and 3 more make 10." */
export const ahaPlusP = (more: number, total: number, cover: Cover = "heap"): AlProblem => {
  const c = COVER[cover];
  const x = total - more;
  return {
    id: `aha-plus-${cover}-${more}-${total}`,
    title: `A ${c.one} and ${more} more make ${total}`,
    data: { t: "aha", kind: "plus", cover, lines: [`A ${c.one}`, `and ${more} more`, `make ${total}.`, "How big is", `the ${c.one}?`], n: more, total, x, guess: 0 },
    steps: () => [
      {
        kind: "ask",
        key: "x",
        say: `Nobody has counted the ${c.one}. But we know it and ${more} loose ${more === 1 ? c.looseOne : c.loose} make ${total} altogether. Take the ${more} loose ones away. What is left is the ${c.one}.`,
        hint: `${total} take away ${more}.`,
        parts: [`${total} − ${more} = `, { blank: x }],
      },
    ],
    final: () => `The ${c.one} hid ${x}.  ${x} + ${more} = ${total}`,
  };
};

/** "3 heaps, all the same, make 12." */
export const ahaTimesP = (k: number, total: number, cover: Cover = "heap"): AlProblem => {
  const c = COVER[cover];
  const x = total / k;
  return {
    id: `aha-times-${cover}-${k}-${total}`,
    title: `${k} ${c.many}, all the same, make ${total}`,
    data: { t: "aha", kind: "times", cover, lines: [`${k} ${c.many},`, "all the same,", `make ${total}.`, "How big is", `one ${c.one}?`], n: k, total, x, guess: 0 },
    steps: () => [
      {
        kind: "ask",
        key: "x",
        say: `${k} ${c.many}. Every one hides the same number. Together they make ${total}. Share the ${total} fairly between the ${k}.`,
        hint: `${total} shared between ${k}.`,
        parts: [`${total} ÷ ${k} = `, { blank: x }],
      },
    ],
    final: () => `Each ${c.one} hid ${x}.  ${k} × ${x} = ${total}`,
  };
};

const PART: Record<number, string> = { 2: "half", 3: "third", 4: "quarter", 5: "fifth" };
/**
 * "A heap and its quarter together make 15": problem 26 on the Rhind papyrus.
 * The scribe's own lazy way: guess a number that is easy to cut up, see how
 * far off it is, then scale the guess.
 */
export const ahaPartP = (n: number, total: number): AlProblem => {
  const guess = n;
  const got = guess + 1;
  const k = total / got;
  const x = guess * k;
  return {
    id: `aha-part-${n}-${total}`,
    title: `A heap and its ${PART[n]} make ${total}`,
    data: { t: "aha", kind: "part", cover: "heap", lines: ["A heap", `and its ${PART[n]}`, "together", `make ${total}.`], n, total, x, guess },
    steps: () => [
      {
        kind: "ask",
        key: "q",
        say: `This one is from the real scroll. The scribe did not hunt for the answer. He made a lazy guess: a heap that is easy to cut into ${n}. He guessed ${guess}. What is a ${PART[n]} of ${guess}?`,
        hint: `${guess} cut into ${n} equal parts.`,
        parts: [`a ${PART[n]} of ${guess} = `, { blank: 1 }],
      },
      { kind: "ask", key: "s", say: `So his guess and its ${PART[n]} make how much?`, hint: `${guess} + 1.`, parts: [`${guess} + 1 = `, { blank: got }] },
      {
        kind: "ask",
        key: "k",
        say: `The guess makes ${got}. But the scroll says ${total}. The guess is too small. How many times does ${got} fit into ${total}?`,
        hint: `${got} × ? = ${total}.`,
        parts: [`${total} ÷ ${got} = `, { blank: k }],
      },
      {
        kind: "ask",
        key: "x",
        say: `${total} is ${k} times as big. So the real heap is ${k} times as big as the guess.`,
        hint: `${k} × ${guess}.`,
        parts: [`${k} × ${guess} = `, { blank: x }],
      },
      { kind: "ask", key: "chk", say: `Check it like the scribe did. A ${PART[n]} of ${x} is ${x / n}. Add it to the heap.`, hint: `${x} + ${x / n}.`, parts: [`${x} + ${x / n} = `, { blank: total }] },
    ],
    final: () => `The heap is ${x}.  ${x} + ${x / n} = ${total}`,
  };
};

/** Different wrapping, different number: 2 red gifts and 1 blue gift is 2x + y. */
export const giftsP = (a: number, b: number, x: number, y: number): AlProblem => ({
  id: `gifts-${a}-${b}-${x}-${y}`,
  title: `${side(a, 0, "x")} + ${b === 1 ? "y" : `${b}y`}  when x = ${x} and y = ${y}`,
  data: { t: "gifts", a, b, x, y },
  steps: () => [
    {
      kind: "ask",
      key: "p",
      say: `Two kinds of wrapping, so two different numbers. Red gifts are x. Blue gifts are y. Each red one hides ${x}. How many in the ${a === 1 ? "red gift" : `${a} red gifts`}?`,
      hint: `${a} × ${x}.`,
      parts: [`${a} × ${x} = `, { blank: a * x }],
    },
    {
      kind: "ask",
      key: "q",
      say: `Each blue one hides ${y}. How many in the ${b === 1 ? "blue gift" : `${b} blue gifts`}?`,
      hint: `${b} × ${y}.`,
      parts: [`${b} × ${y} = `, { blank: b * y }],
    },
    { kind: "ask", key: "t", say: "Now put the two colors together.", hint: `${a * x} + ${b * y}.`, parts: [`${a * x} + ${b * y} = `, { blank: a * x + b * y }] },
  ],
  final: () => `${side(a, 0, "x")} + ${b === 1 ? "y" : `${b}y`} = ${a * x + b * y}  when x = ${x} and y = ${y}`,
});
