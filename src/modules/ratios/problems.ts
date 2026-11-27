import type { Step, StepProblem } from "../../kit/StepPlay";

/**
 * Ratios and percent, the lazy way: never work out the hard amount directly.
 * Find an easy amount first (one batch, one item, ten percent) and build.
 */
export type Col = {
  x: number;
  y: number;
  /** label on the arrow into this column, like "×3" or "half" */
  how?: string;
  /** which cell the kid fills in */
  ask?: "x" | "y";
  say?: string;
  hint?: string;
};

export type RtData =
  | { t: "table"; top: string; bot: string; cols: Col[] }
  | { t: "same"; top: string; bot: string; a: [number, number]; b: [number, number]; k: number }
  | { t: "grid"; n: number }
  | { t: "blocks"; total: number; pct: number; unit: string; sale?: "off" | "more" };

export type RtProblem = StepProblem<RtData>;

/** "pencils" -> "pencil", for when there is exactly one. */
const one = (name: string) => (/(x|ch|sh)es$/.test(name) ? name.slice(0, -2) : name.replace(/s$/, ""));
const count = (n: number, name: string) => `${n} ${n === 1 ? one(name) : name}`;

/* ---------- ratio tables ---------- */
export const tableP = (id: string, title: string, top: string, bot: string, cols: Col[], done: string): RtProblem => ({
  id: `table-${id}`,
  title,
  data: { t: "table", top, bot, cols },
  steps: () =>
    cols.flatMap((c, i): Step[] =>
      c.ask
        ? [
            {
              kind: "ask",
              key: `c${i}`,
              say: c.say ?? "",
              hint: c.hint ?? "Do the same thing to both rows.",
              parts: c.ask === "y" ? [`${count(c.x, top)} → `, { blank: c.y }, ` ${bot}`] : [{ blank: c.x }, ` ${top} → ${count(c.y, bot)}`],
            },
          ]
        : []
    ),
  final: () => done,
});

/** More batches of the same recipe. */
export const batchP = (top: string, bot: string, a: number, b: number, mults: number[]): RtProblem =>
  tableP(
    `batch-${top}-${a}-${b}-${mults.join("")}`,
    `${a} ${top} for every ${b} ${bot}`,
    top,
    bot,
    [
      { x: a, y: b },
      ...mults.map(
        (m, i): Col => ({
          x: a * m,
          y: b * m,
          how: `×${m}`,
          ask: "y",
          say:
            i === 0
              ? `One batch is ${a} ${top} and ${b} ${bot}. Now make ${m} batches. That is ${a * m} ${top}. The ${bot} must grow the same way, or it is not the same recipe.`
              : `Now ${m} batches: ${a * m} ${top}. How many ${bot}?`,
          hint: `${m} batches. ${m} × ${b}.`,
        })
      ),
    ],
    `${a} to ${b} is the same recipe as ${a * mults[mults.length - 1]} to ${b * mults[mults.length - 1]}`
  );

/** Find one first, then any amount. */
export const unitP = (top: string, bot: string, a: number, b: number, want: number): RtProblem => {
  const one = b / a;
  return tableP(
    `unit-${top}-${a}-${b}-${want}`,
    `${a} ${top} → ${b} ${bot}. What about ${want}?`,
    top,
    bot,
    [
      { x: a, y: b },
      { x: 1, y: one, how: `÷${a}`, ask: "y", say: `${a} ${top} go with ${b} ${bot}. I want ${want} ${top}. Going from ${a} to ${want} is awkward. So find ONE first. Share both rows by ${a}.`, hint: `${b} ÷ ${a}.` },
      { x: want, y: want * one, how: `×${want}`, ask: "y", say: `1 goes with ${one}. Now ${want} is easy. Times both rows by ${want}.`, hint: `${want} × ${one}.` },
    ],
    `${want} ${top} → ${want * one} ${bot}`
  );
};

/** Halve, double and add columns to reach an awkward amount. */
export const movesP = (top: string, bot: string, a: number, b: number): RtProblem =>
  tableP(
    `moves-${top}-${a}-${b}`,
    `${a} ${top} → ${b} ${bot}. What about ${a + a / 2}?`,
    top,
    bot,
    [
      { x: a, y: b },
      { x: a / 2, y: b / 2, how: "half", ask: "y", say: `I want ${a + a / 2} ${top}. That is ${a} and half of ${a}. So first cut the column in half. Half of ${a} is ${a / 2}. Half of ${b} is…`, hint: `Half of ${b}.` },
      { x: a + a / 2, y: b + b / 2, how: "add", ask: "y", say: `Now add the two columns together. ${a} + ${a / 2} = ${a + a / 2} ${top}. So add the ${bot} too.`, hint: `${b} + ${b / 2}.` },
    ],
    `${a + a / 2} ${top} → ${b + b / 2} ${bot}`
  );

/** Are two mixes the same recipe? Scale one until the top rows match. */
export const sameP = (top: string, bot: string, a: [number, number], b: [number, number]): RtProblem => {
  const k = b[0] / a[0];
  const scaled = a[1] * k;
  const same = scaled === b[1];
  return {
    id: `same-${a.join("-")}-${b.join("-")}`,
    title: `${a[0]} to ${a[1]} and ${b[0]} to ${b[1]}: same mix?`,
    data: { t: "same", top, bot, a, b, k },
    steps: () => [
      {
        kind: "ask",
        key: "s",
        say: `Mix A is ${a[0]} ${top} to ${a[1]} ${bot}. Mix B is ${b[0]} ${top} to ${b[1]} ${bot}. Hard to compare. So make ${k} batches of Mix A. Then both have ${b[0]} ${top}. How many ${bot} would A need?`,
        hint: `${k} batches. ${k} × ${a[1]}.`,
        parts: [`${b[0]} ${top} → `, { blank: scaled }, ` ${bot}`],
      },
      {
        kind: "choose",
        say: `Same ${top} now. A has ${scaled} ${bot}. B has ${b[1]} ${bot}. Are they the same recipe?`,
        options: [
          { label: "Yes. Same recipe.", value: 1, wrong: same ? undefined : `With the same ${top}, A has ${scaled} ${bot} but B has ${b[1]}. Different.` },
          { label: `No. B has more ${bot}.`, value: 2, wrong: !same && b[1] > scaled ? undefined : same ? "They match exactly." : `B has ${b[1]}. A has ${scaled}. B has less.` },
          { label: `No. B has less ${bot}.`, value: 3, wrong: !same && b[1] < scaled ? undefined : same ? "They match exactly." : `B has ${b[1]}. A has ${scaled}. B has more.` },
        ],
      },
    ],
    final: () => (same ? `${a[0]} to ${a[1]} is the same as ${b[0]} to ${b[1]}` : `${a[0]} to ${a[1]} is ${b[0]} to ${scaled}, not ${b[0]} to ${b[1]}`),
  };
};

/* ---------- percent ---------- */
export const gridP = (n: number): RtProblem => {
  const frac: Record<number, string> = { 50: "one half", 25: "one quarter", 75: "three quarters", 10: "one tenth", 20: "one fifth" };
  return {
    id: `grid-${n}`,
    title: "How much is shaded?",
    data: { t: "grid", n },
    steps: () => [
      {
        kind: "ask",
        key: "p",
        say: "The square has 100 little squares. Percent means out of 100. Count the shaded ones. Lazy tip: count whole columns of ten first.",
        hint: `${Math.floor(n / 10)} full columns of ten${n % 10 ? `, and ${n % 10} more` : ""}.`,
        parts: [{ blank: n }, " %"],
      },
      {
        kind: "ask",
        key: "rest",
        say: "The whole square is 100%. What percent is NOT shaded?",
        hint: `100 − ${n}.`,
        parts: [`100 − ${n} = `, { blank: 100 - n }, " %"],
      },
      ...(frac[n]
        ? [
            {
              kind: "choose",
              say: `${n}% is worth knowing by heart. What part of the square is it?`,
              options: [n, ...[50, 25, 75, 10, 20].filter((v) => v !== n).slice(0, 2)]
                .sort((p, q) => p - q)
                .map((v) => ({ label: frac[v], value: v, wrong: v === n ? undefined : `${frac[v]} would be ${v} of the 100 squares.` })),
            } as Step,
          ]
        : []),
    ],
    final: () => `${n} out of 100 is ${n}%${frac[n] ? `, which is ${frac[n]}` : ""}`,
  };
};

/** k percent of a total, built from ten-percent blocks (and half blocks for the 5s). */
export const blocksP = (pct: number, total: number, unit = "", sale?: "off" | "more"): RtProblem => {
  const block = total / 10;
  const whole = Math.floor(pct / 10);
  const half = pct % 10 === 5;
  const part = (total * pct) / 100;
  const u = unit ? ` ${unit}` : "";
  const money = unit === "$";
  const show = (v: number) => (money ? `$${v}` : `${v}${u}`);
  return {
    id: `blocks-${pct}-${total}-${sale ?? ""}`,
    title: sale === "off" ? `${pct}% off ${show(total)}` : sale === "more" ? `${show(total)} plus ${pct}%` : `${pct}% of ${show(total)}`,
    data: { t: "blocks", total, pct, unit, sale },
    steps: () => [
      {
        kind: "ask",
        key: "block",
        say: `${pct}% of ${show(total)} sounds hard. So do not do it. Cut ${show(total)} into 10 equal blocks. Each block is 10%. How much is one block?`,
        hint: `${total} ÷ 10. Slide the digits one column to the right.`,
        parts: ["10% = ", { blank: block }],
      },
      ...(whole > 1
        ? [
            {
              kind: "ask",
              key: "whole",
              say: `${whole * 10}% is ${whole} blocks.`,
              hint: `${whole} × ${block}.`,
              parts: [`${whole * 10}% = ${whole} × ${block} = `, { blank: whole * block }],
            } as Step,
          ]
        : []),
      ...(half
        ? [
            {
              kind: "ask",
              key: "half",
              say: "5% is half a block.",
              hint: `Half of ${block}.`,
              parts: [`5% = half of ${block} = `, { blank: block / 2 }],
            } as Step,
          ]
        : []),
      ...(half && whole > 0
        ? [
            {
              kind: "ask",
              key: "part",
              say: `${pct}% is ${whole * 10}% and 5% together. Add them.`,
              hint: `${whole * block} + ${block / 2}.`,
              parts: [`${whole * block} + ${block / 2} = `, { blank: part }],
            } as Step,
          ]
        : []),
      ...(sale
        ? [
            {
              kind: "ask",
              key: "end",
              say: sale === "off" ? `${pct}% off means the price drops by ${show(part)}. What do you pay?` : `${pct}% more means ${show(part)} gets added on. What is the new amount?`,
              hint: sale === "off" ? `${total} − ${part}.` : `${total} + ${part}.`,
              parts: [sale === "off" ? `${total} − ${part} = ` : `${total} + ${part} = `, { blank: sale === "off" ? total - part : total + part }],
            } as Step,
          ]
        : []),
    ],
    final: () =>
      sale === "off"
        ? `${pct}% off ${show(total)}: save ${show(part)}, pay ${show(total - part)}`
        : sale === "more"
        ? `${show(total)} plus ${pct}% is ${show(total + part)}`
        : `${pct}% of ${show(total)} = ${show(part)}`,
  };
};
