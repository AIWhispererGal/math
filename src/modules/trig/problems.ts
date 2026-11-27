import type { Choice, Step, StepProblem } from "../../kit/StepPlay";
import { gcd } from "../../shared/places";

/**
 * Trigonometry, starting from one lazy fact: triangles with the same
 * angles are the same shape, so their sides keep the same ratios.
 * sin, cos and tan are just the names of three of those ratios.
 * Memory hook: Oscar Had A Heap Of Apples (O/H, A/H, O/A).
 */
export type Side = "opp" | "adj" | "hyp";
export type Fn = "sin" | "cos" | "tan";

/** sides are always [opposite, adjacent, hypotenuse] seen from the marked bottom-left corner */
export type TgData =
  | { t: "scale"; sides: [number, number, number]; k: number }
  | { t: "half"; hyp: number }
  | { t: "name"; sides: [number, number, number]; corner: "A" | "B"; target: Side }
  | { t: "ratio"; sides: [number, number, number]; fn: Fn }
  | { t: "side"; angle: number; fn: Fn; len: number; story?: string }
  | { t: "angle"; angle: number; fn: Fn; num: number; den: number };

export type TgProblem = StepProblem<TgData>;

/** The ratio card: what a calculator has stored for a few friendly angles. */
export const CARD: Record<number, Record<Fn, number>> = {
  30: { sin: 0.5, cos: 0.87, tan: 0.58 },
  37: { sin: 0.6, cos: 0.8, tan: 0.75 },
  45: { sin: 0.71, cos: 0.71, tan: 1 },
  53: { sin: 0.8, cos: 0.6, tan: 1.33 },
  60: { sin: 0.87, cos: 0.5, tan: 1.73 },
};
export const WORD: Record<Side, string> = { opp: "opposite", adj: "adjacent", hyp: "hypotenuse" };
export const PAIR: Record<Fn, { top: Side; bot: Side; hook: string; letters: string }> = {
  sin: { top: "opp", bot: "hyp", hook: "Oscar Had", letters: "O over H" },
  cos: { top: "adj", bot: "hyp", hook: "A Heap", letters: "A over H" },
  tan: { top: "opp", bot: "adj", hook: "Of Apples", letters: "O over A" },
};
const IDX: Record<Side, number> = { opp: 0, adj: 1, hyp: 2 };
const fnChoice = (fn: Fn, value: number): Choice[] =>
  (["sin", "cos", "tan"] as Fn[]).map((f, i) => ({
    label: `${PAIR[f].hook}: ${WORD[PAIR[f].top]} and ${WORD[PAIR[f].bot]} (${f})`,
    value: value + i,
    wrong: f === fn ? undefined : `That pair is the ${WORD[PAIR[f].top]} and the ${WORD[PAIR[f].bot]}. Look at which two sides this problem is about.`,
  }));

export const scaleP = (sides: [number, number, number], k: number): TgProblem => {
  const [o, a, h] = sides;
  return {
    id: `scale-${sides.join("-")}-${k}`,
    title: "Same shape, bigger size",
    data: { t: "scale", sides, k },
    steps: () => [
      {
        kind: "ask",
        key: "k",
        say: `These two triangles have the same angles, so they are the same shape. One is just a blown-up copy. The slanted side grew from ${h} to ${h * k}. How many times bigger is the big one?`,
        hint: `${h} times what makes ${h * k}?`,
        parts: [`${h} × `, { blank: k }, ` = ${h * k}`],
      },
      { kind: "ask", key: "o", say: `Every side grew ${k} times, like both rows in a ratio table. So the tall side is…`, hint: `${o} × ${k}.`, parts: [`${o} × ${k} = `, { blank: o * k }] },
      { kind: "ask", key: "a", say: "And the bottom side?", hint: `${a} × ${k}.`, parts: [`${a} × ${k} = `, { blank: a * k }] },
    ],
    final: () => `${o}, ${a}, ${h}  →  ${o * k}, ${a * k}, ${h * k}   (all × ${k})`,
  };
};

export const halfP = (hyp: number): TgProblem => ({
  id: `half-${hyp}`,
  title: "The 30° triangle",
  data: { t: "half", hyp },
  steps: () => [
    {
      kind: "ask",
      key: "o",
      say: `Take a triangle with three equal sides of ${hyp}, and cut it straight down the middle. The piece you get has a 30° corner at the top. Its short side is half of the old bottom side.`,
      hint: `Half of ${hyp}.`,
      parts: [`half of ${hyp} = `, { blank: hyp / 2 }],
    },
    {
      kind: "choose",
      key: "big",
      say: `So across from the 30° corner you get half of the slanted side. Now imagine a huge one with a slanted side of ${hyp * 10}. Same angles. What is across from its 30° corner?`,
      options: [
        { label: String(hyp * 5), value: 1 },
        { label: String(hyp * 10), value: 2, wrong: "That is the whole slanted side. Across from 30° is always HALF of it." },
        { label: String(hyp / 2), value: 3, wrong: "That was the small triangle. The big one is 10 times bigger, and the short side grows too." },
      ],
    },
  ],
  final: () => "Across from 30° is always half the slanted side. That ratio, 0.5, belongs to the angle.",
});

export const nameP = (sides: [number, number, number], corner: "A" | "B", target: Side): TgProblem => ({
  id: `name-${sides.join("-")}-${corner}-${target}`,
  title: "Name the side",
  data: { t: "name", sides, corner, target },
  steps: () => [
    {
      kind: "choose",
      say: "Stand in the marked corner and look at the glowing side. What is it called?",
      options: (["hyp", "opp", "adj"] as Side[]).map((s, i) => ({
        label: s === "hyp" ? "Hypotenuse: the long slanted one, across from the square corner" : s === "opp" ? "Opposite: across from my corner, not touching it" : "Adjacent: touching my corner (and not the slanted one)",
        value: i,
        wrong:
          s === target
            ? undefined
            : target === "hyp"
            ? "It is the longest side, facing the square corner. That one always has the same name."
            : target === "opp"
            ? "It does not touch the marked corner at all. It is straight across from it."
            : "It touches the marked corner, and it is not the long slanted side.",
      })),
    },
  ],
  final: () => `From that corner, the glowing side is the ${WORD[target]}`,
});

export const ratioP = (sides: [number, number, number], fn: Fn): TgProblem => {
  const n = sides[IDX[PAIR[fn].top]];
  const d = sides[IDX[PAIR[fn].bot]];
  const g = gcd(n, d);
  return {
    id: `ratio-${sides.join("-")}-${fn}`,
    title: `${fn} of the marked angle`,
    data: { t: "ratio", sides, fn },
    steps: () => [
      {
        kind: "ask",
        key: "r",
        say: `${fn} is the "${PAIR[fn].hook}" one: ${WORD[PAIR[fn].top]} over ${WORD[PAIR[fn].bot]}. Find those two sides and write the fraction.`,
        hint: `The ${WORD[PAIR[fn].top]} is ${n}. The ${WORD[PAIR[fn].bot]} is ${d}.`,
        parts: [`${fn} = `, { frac: [{ blank: n }, { blank: d }] }],
      },
      ...(g > 1
        ? [
            {
              kind: "ask",
              key: "s",
              say: "That fraction can shrink. Shrink it and you will see it is the same ratio as a smaller triangle of the same shape.",
              hint: `Both can be split by ${g}.`,
              parts: [{ frac: [n, d] }, " = ", { frac: [{ blank: n / g }, { blank: d / g }] }],
              accept: (v: number[]) => v[1] > 0 && v[0] * d === n * v[1] && gcd(v[0], v[1]) === 1,
            } as Step,
          ]
        : []),
    ],
    final: () => `${fn} = ${WORD[PAIR[fn].top]} ÷ ${WORD[PAIR[fn].bot]} = ${n}/${d}${g > 1 ? ` = ${n / g}/${d / g}` : ""}`,
  };
};

/** Known side times the card's ratio gives the wanted side. */
export const sideP = (angle: number, fn: Fn, len: number, story?: string): TgProblem => {
  const ratio = CARD[angle][fn];
  const want = PAIR[fn].top;
  const known = PAIR[fn].bot;
  const answer = Math.round(len * ratio * 100) / 100;
  return {
    id: `side-${angle}-${fn}-${len}`,
    title: story ? "Find the missing length" : `Find the ${WORD[want]}`,
    data: { t: "side", angle, fn, len, story },
    steps: () => [
      {
        kind: "choose",
        key: "fn",
        say: `${story ? `${story} ` : ""}You know the ${WORD[known]}: ${len}. You want the ${WORD[want]}. Which pair of sides is that?`,
        options: fnChoice(fn, 0),
      },
      {
        kind: "ask",
        key: "x",
        say: `Look at the card. ${fn} ${angle}° is ${ratio}. That means the ${WORD[want]} is ${ratio} times the ${WORD[known]}. For every triangle with a ${angle}° corner.`,
        hint: ratio === 1 ? "Times 1 changes nothing." : `${ratio} is ${Math.round(ratio * 100)} hundredths. Work out ${len} × ${Math.round(ratio * 100)}, then slide the digits two columns right.`,
        parts: [`${len} × ${ratio} = `, { blank: answer }],
      },
    ],
    final: () => `${WORD[want]} = ${len} × ${fn} ${angle}° = ${answer}`,
  };
};

/** Two sides known: turn them into a ratio and look the angle up. */
export const angleP = (angle: number, fn: Fn, num: number, den: number): TgProblem => {
  const ratio = CARD[angle][fn];
  const others = [30, 37, 45, 53, 60].filter((a) => a !== angle && CARD[a][fn] !== ratio).slice(0, 2);
  return {
    id: `angle-${angle}-${fn}-${num}-${den}`,
    title: "Find the angle",
    data: { t: "angle", angle, fn, num, den },
    steps: () => [
      {
        kind: "choose",
        key: "fn",
        say: `This time you know two sides and want the angle. You know the ${WORD[PAIR[fn].top]} (${num}) and the ${WORD[PAIR[fn].bot]} (${den}). Which pair is that?`,
        options: fnChoice(fn, 0),
      },
      {
        kind: "choose",
        key: "r",
        say: `So ${fn} of the angle is ${num} ÷ ${den}. What is that as a decimal?`,
        options: [ratio, ratio === 1 ? 2 : Math.round((1 / ratio) * 100) / 100, Math.round(ratio * 10) / 100]
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .map((v, i) => ({ label: String(v), value: i, wrong: v === ratio ? undefined : `${num} ÷ ${den}. Is the top smaller than the bottom? Then the answer is less than 1.` })),
      },
      {
        kind: "choose",
        key: "a",
        say: `Now read the card backwards. Which angle has ${fn} = ${ratio}?`,
        options: [angle, ...others].sort((p, q) => p - q).map((a) => ({ label: `${a}°`, value: a, wrong: a === angle ? undefined : `The card says ${fn} ${a}° is ${CARD[a][fn]}, not ${ratio}.` })),
      },
    ],
    final: () => `${fn} = ${num}/${den} = ${ratio}, so the angle is ${angle}°`,
  };
};
