import type { Step, StepProblem, Vals } from "../../kit/StepPlay";
import { digitsOf, gcd } from "../../shared/places";
import { fmt } from "../../kit/util";

/**
 * Factors and what divides what.
 *   rect   : a factor pair is a rectangle of dots with none left over
 *   prime  : a prime only makes the 1-row rectangle
 *   rule   : quick checks for 2, 5, 10 (last digit), 4 (last two), 3, 9 (add digits), 6 (2 and 3)
 *   split  : mark every number that divides n
 *   tree   : keep splitting until every branch ends in a prime
 *   ladder : divide two numbers by shared factors (biggest shared factor, smallest shared multiple)
 */
export type FaData =
  | { t: "rect"; n: number }
  | { t: "prime"; n: number }
  | { t: "rule"; n: number; by: number }
  | { t: "split"; n: number; set: number[] }
  | { t: "tree"; n: number }
  | { t: "ladder"; a: number; b: number; goal: "gcf" | "shrink" | "lcm" };

export type FaProblem = StepProblem<FaData>;

export const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
export const smallestFactor = (n: number) => {
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return i;
  return n;
};
export const factorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((f) => n % f === 0);
export const digitSum = (n: number) => digitsOf(n).reduce((s, d) => s + d, 0);

/** Why d does or does not divide n, in the words of the quick rule. */
export function why(n: number, d: number): string {
  const yes = n % d === 0;
  const last = n % 10;
  const sum = digitSum(n);
  if (d === 2) return `${fmt(n)} ends in ${last}. ${yes ? "That is even, so 2 splits it." : "That is odd, so 2 does not split it."}`;
  if (d === 5) return `${fmt(n)} ends in ${last}. ${yes ? "It ends in 0 or 5, so 5 splits it." : "It does not end in 0 or 5, so 5 does not split it."}`;
  if (d === 10) return `${fmt(n)} ends in ${last}. ${yes ? "It ends in 0, so 10 splits it." : "It does not end in 0, so 10 does not split it."}`;
  if (d === 4) return `The last two digits make ${n % 100}. ${n % 100} is ${yes ? "" : "not "}in the 4 times table.`;
  if (d === 3 || d === 9) return `The digits of ${fmt(n)} add up to ${sum}. ${sum} is ${yes ? "" : "not "}in the ${d} times table.`;
  if (d === 6) return `6 needs both 2 and 3. ${fmt(n)} is ${n % 2 === 0 ? "even" : "odd"}, and its digits add up to ${sum}${sum % 3 === 0 ? ", which is in the 3 times table" : ", which is not in the 3 times table"}.`;
  return `${fmt(n)} ÷ ${d} ${yes ? "works" : "leaves some over"}.`;
}

/* ---------- rectangles ---------- */
export const rectP = (n: number): FaProblem => {
  const pairs = factorsOf(n).filter((f) => f * f <= n);
  const all = factorsOf(n);
  return {
    id: `rect-${n}`,
    title: `Rectangles of ${n}`,
    data: { t: "rect", n },
    steps: (v) => {
      const out: Step[] = [];
      const found: number[] = [];
      for (let i = 0; i < pairs.length; i++) {
        const have = [...found];
        out.push({
          kind: "board",
          key: `r${i}`,
          say:
            i === 0
              ? `Line up ${n} dots in equal rows, with no dots left over. Change the rows, then tap Keep it. There ${pairs.length === 1 ? "is 1 rectangle" : `are ${pairs.length} different rectangles`} to find.`
              : `${pairs.length - i} more to find. A rectangle turned on its side does not count as new.`,
          tip: "Tap + or − to change the rows. Then tap Keep it.",
          check: (r) => {
            if (r < 1 || n % r !== 0) return `${r} rows leaves dots left over. So ${r} is not a factor of ${n}.`;
            const small = Math.min(r, n / r);
            if (have.includes(small)) return `You already have ${small} × ${n / small}. Turned on its side it is the same rectangle.`;
            return true;
          },
        });
        const r = v[`r${i}`];
        if (r === undefined) return out;
        found.push(Math.min(r, n / r));
      }
      out.push({
        kind: "ask",
        say: `That is every rectangle. The side lengths are the factors of ${n}. Count the different numbers.`,
        hint: `The factors are ${all.join(", ")}.`,
        parts: [`${n} has `, { blank: all.length }, " factors"],
      });
      return out;
    },
    final: () => `Factors of ${n}: ${all.join(", ")}`,
  };
};

export const primeP = (n: number): FaProblem => {
  const prime = isPrime(n);
  const sf = smallestFactor(n);
  return {
    id: `prime-${n}`,
    title: `Is ${n} prime?`,
    data: { t: "prime", n },
    steps: (v) => {
      const first: Step = {
        kind: "board",
        key: "r",
        say: `1 row of ${n} always works. Can you make a rectangle with MORE than 1 row and more than 1 dot in each row? If you find one, tap Keep it. If nothing works, tap None works.`,
        tip: "Try 2 rows, 3 rows… then tap Keep it or None works.",
        check: (r) => {
          if (r === 0) return prime ? true : `There is one. Try ${sf} rows.`;
          if (r === 1 || r === n) return `1 × ${n} always works. Look for more than 1 row AND more than 1 dot in each row.`;
          if (r < 1 || n % r !== 0) return `${r} rows leaves dots left over.`;
          return true;
        },
      };
      if (v.r === undefined) return [first];
      return [
        first,
        {
          kind: "choose",
          say: v.r === 0 ? `Nothing worked except 1 × ${n}. What kind of number is ${n}?` : `You made ${v.r} × ${n / v.r}. What kind of number is ${n}?`,
          options: [
            { label: `Prime. Only 1 × ${n} works.`, value: 1, wrong: prime ? undefined : `You just made ${v.r} × ${n / v.r}. So ${n} has more factors than 1 and itself.` },
            { label: "Not prime. It has other factors.", value: 0, wrong: prime ? `No rectangle worked except 1 × ${n}. Its only factors are 1 and ${n}.` : undefined },
          ],
        },
      ];
    },
    final: (v) => (prime ? `${n} is prime: only 1 × ${n}` : `${n} = ${v.r} × ${n / v.r}, so it is not prime`),
  };
};

/* ---------- quick rules ---------- */
const yesNo = (n: number, d: number, say: string): Step => ({
  kind: "choose",
  say,
  options: [
    { label: `Yes. ${d} splits ${fmt(n)} with nothing left over.`, value: 1, wrong: n % d === 0 ? undefined : why(n, d) },
    { label: `No. ${d} leaves some left over.`, value: 0, wrong: n % d === 0 ? why(n, d) : undefined },
  ],
});

export const ruleP = (n: number, by: number): FaProblem => {
  const ds = digitsOf(n);
  const sum = digitSum(n);
  let steps: Step[];
  if (by === 2 || by === 5 || by === 10) {
    const ends = by === 2 ? "0, 2, 4, 6 or 8" : by === 5 ? "0 or 5" : "0";
    steps = [
      {
        kind: "ask",
        say: `Every ten splits into ${by}s, because 10 = ${by} × ${10 / by}. So tens and hundreds never cause trouble. Only the ones can. What is the last digit of ${fmt(n)}?`,
        hint: "The last digit is the ones digit. The orange one.",
        parts: ["last digit: ", { blank: n % 10 }],
      },
      yesNo(n, by, `${by} splits a number when its last digit is ${ends}. Does ${by} split ${fmt(n)}?`),
    ];
  } else if (by === 4) {
    steps = [
      {
        kind: "ask",
        say: `Every hundred splits into 4s, because 100 = 4 × 25. So only the last two digits matter. What number do the last two digits of ${fmt(n)} make?`,
        hint: "Look at the tens and ones only.",
        parts: ["last two digits: ", { blank: n % 100 }],
      },
      yesNo(n, 4, `Is ${n % 100} in the 4 times table? Then 4 splits ${fmt(n)} too.`),
    ];
  } else if (by === 6) {
    steps = [
      {
        kind: "choose",
        say: `6 is 2 × 3. So 6 splits a number only when 2 AND 3 both do. First: is ${fmt(n)} even?`,
        options: [
          { label: "Even", value: 1, wrong: n % 2 === 0 ? undefined : why(n, 2) },
          { label: "Odd", value: 0, wrong: n % 2 === 0 ? why(n, 2) : undefined },
        ],
      },
      {
        kind: "ask",
        say: "Now the 3 check. Add the digits.",
        hint: "Add them one at a time.",
        parts: [`${ds.join(" + ")} = `, { blank: sum }],
      },
      yesNo(n, 6, `${fmt(n)} is ${n % 2 === 0 ? "even" : "odd"}. Its digits add to ${sum}. It needs BOTH checks. Does 6 split ${fmt(n)}?`),
    ];
  } else {
    steps = [
      {
        kind: "ask",
        say: `10 is 9 + 1. 100 is 99 + 1. The 9s and 99s split into ${by}s. So each ten and each hundred leaves just 1 over. Count those leftovers: add the digits of ${fmt(n)}.`,
        hint: "Add them one at a time.",
        parts: [`${ds.join(" + ")} = `, { blank: sum }],
      },
      yesNo(n, by, `Is ${sum} in the ${by} times table? Then ${by} splits ${fmt(n)} too.`),
    ];
  }
  return {
    id: `rule-${n}-${by}`,
    title: `Does ${by} split ${fmt(n)}?`,
    data: { t: "rule", n, by },
    steps: () => steps,
    final: () => (n % by === 0 ? `${fmt(n)} ÷ ${by} = ${fmt(n / by)}. Nothing left over.` : `${by} does not split ${fmt(n)}. ${n % by} left over.`),
  };
};

export const splitP = (n: number, set: number[] = [2, 3, 5, 6, 9, 10]): FaProblem => ({
  id: `split-${n}`,
  title: `What splits ${fmt(n)}?`,
  data: { t: "split", n, set },
  steps: () => [
    {
      kind: "board",
      say: `Use the quick checks. Tap every number that splits ${fmt(n)} with nothing left over. Leave the others alone. Then tap Check.`,
      tip: "Tap the numbers that work. Then tap Check.",
      check: (mask) => {
        for (let i = 0; i < set.length; i++) {
          const on = (mask & (1 << i)) !== 0;
          if (on !== (n % set[i] === 0)) return `Look at ${set[i]} again. ${why(n, set[i])}`;
        }
        return true;
      },
    },
  ],
  final: () => {
    const yes = set.filter((d) => n % d === 0);
    return yes.length ? `${fmt(n)} splits by ${yes.join(", ")}` : `None of them split ${fmt(n)}`;
  },
});

/* ---------- prime trees ---------- */
export type TreeNode = { v: number; kids?: [TreeNode, TreeNode]; open?: boolean };

/** Rebuild the tree from the answers so far. Returns the tree and how many splits are finished. */
export function buildTree(n: number, v: Vals): { root: TreeNode; done: number; active: TreeNode | null; half: number | null } {
  const root: TreeNode = { v: n };
  const queue: TreeNode[] = [root];
  let i = 0;
  while (queue.length) {
    const node = queue.shift()!;
    if (isPrime(node.v)) continue;
    const f = v[`f${i}`];
    const q = v[`q${i}`];
    if (f === undefined || q === undefined) {
      node.open = true;
      return { root, done: i, active: node, half: f ?? null };
    }
    node.kids = [{ v: f }, { v: q }];
    queue.push(node.kids[0], node.kids[1]);
    i++;
  }
  return { root, done: i, active: null, half: null };
}

export function primesOf(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let p = 2; m > 1; p++) while (m % p === 0) (out.push(p), (m /= p));
  return out;
}

export const treeP = (n: number): FaProblem => ({
  id: `tree-${n}`,
  title: `Prime tree of ${n}`,
  data: { t: "tree", n },
  steps: (v) => {
    const out: Step[] = [];
    const root: TreeNode = { v: n };
    const queue: TreeNode[] = [root];
    for (let i = 0; queue.length; ) {
      const node = queue.shift()!;
      if (isPrime(node.v)) continue;
      const m = node.v;
      const sf = smallestFactor(m);
      out.push({
        kind: "ask",
        key: `f${i}`,
        say:
          i === 0
            ? `Split ${m} into two smaller numbers that multiply to make it. Any pair works. Type one of them.`
            : `${m} is not prime yet. Split it again. Type a number that goes into ${m}.`,
        hint: `Not 1 and not ${m} itself. ${m % 2 === 0 ? `${m} is even, so 2 works.` : `Try ${sf}.`}`,
        parts: [`${m} = `, { blank: sf }, " × ?"],
        accept: (g) => g[0] > 1 && g[0] < m && m % g[0] === 0,
      });
      const f = v[`f${i}`];
      if (f === undefined) return out;
      out.push({
        kind: "ask",
        key: `q${i}`,
        say: `Good. ${f} times what makes ${m}?`,
        hint: `${m} ÷ ${f}.`,
        parts: [`${m} = ${f} × `, { blank: m / f }],
      });
      if (v[`q${i}`] === undefined) return out;
      queue.push({ v: f }, { v: m / f });
      i++;
    }
    return out;
  },
  final: () => `${n} = ${primesOf(n).join(" × ")}`,
});

/* ---------- the ladder ---------- */
export function ladderRows(a: number, b: number, v: Vals): { rows: { f: number; a: number; b: number }[]; a: number; b: number } {
  const rows: { f: number; a: number; b: number }[] = [];
  let x = a;
  let y = b;
  for (let i = 0; gcd(x, y) > 1; i++) {
    const f = v[`f${i}`];
    if (f === undefined || v[`d${i}`] === undefined) break;
    rows.push({ f, a: x, b: y });
    x /= f;
    y /= f;
  }
  return { rows, a: x, b: y };
}

export const ladderP = (a: number, b: number, goal: "gcf" | "shrink" | "lcm"): FaProblem => {
  const g = gcd(a, b);
  return {
    id: `ladder-${goal}-${a}-${b}`,
    title: goal === "gcf" ? `Biggest shared factor of ${a} and ${b}` : goal === "shrink" ? `Shrink ${a}/${b} in one go` : `Smallest shared multiple of ${a} and ${b}`,
    data: { t: "ladder", a, b, goal },
    steps: (v) => {
      const out: Step[] = [];
      let x = a;
      let y = b;
      const fs: number[] = [];
      for (let i = 0; gcd(x, y) > 1; i++) {
        const cx = x;
        const cy = y;
        const easy = [2, 3, 5, 7].find((p) => cx % p === 0 && cy % p === 0) ?? gcd(cx, cy);
        out.push({
          kind: "ask",
          key: `f${i}`,
          say: i === 0 ? `Find a number that splits BOTH ${cx} and ${cy}. Any one will do. Small ones are easy to spot.` : `${cx} and ${cy} still share something. Find another number that splits both.`,
          hint: `Bigger than 1. ${cx % 2 === 0 && cy % 2 === 0 ? "Both are even, so 2 works." : `Try ${easy}.`}`,
          parts: ["splits both: ", { blank: easy }],
          accept: (gv) => gv[0] > 1 && cx % gv[0] === 0 && cy % gv[0] === 0,
        });
        const f = v[`f${i}`];
        if (f === undefined) return out;
        out.push({
          kind: "ask",
          key: `d${i}`,
          say: `Write ${f} on the left of the ladder. Divide both numbers by ${f} and write the answers on the next step down.`,
          hint: `${cx} ÷ ${f} and ${cy} ÷ ${f}.`,
          parts: [`${cx} ÷ ${f} = `, { blank: cx / f }, `   ${cy} ÷ ${f} = `, { blank: cy / f }],
        });
        if (v[`d${i}`] === undefined) return out;
        fs.push(f);
        x /= f;
        y /= f;
      }
      const left = fs.join(" × ");
      out.push({
        kind: "tap",
        say: `Nothing bigger than 1 splits both ${x} and ${y}. The ladder is done.`,
        label: "The ladder is done",
      });
      if (goal === "gcf")
        out.push({
          kind: "ask",
          say: "The numbers down the left side are everything the two numbers share. Multiply them to get the biggest shared factor.",
          hint: fs.length === 1 ? `There is only one: ${fs[0]}.` : `${left}.`,
          parts: [fs.length === 1 ? "biggest shared factor = " : `${left} = `, { blank: g }],
        });
      else if (goal === "shrink")
        out.push({
          kind: "ask",
          say: `Look at the bottom step. Those two numbers are the fraction, shrunk as far as it goes.`,
          hint: `The bottom step says ${x} and ${y}.`,
          parts: [{ frac: [a, b] }, " = ", { frac: [{ blank: x }, { blank: y }] }],
        });
      else
        out.push({
          kind: "ask",
          say: "For the smallest shared multiple, multiply the whole L shape: the left side AND the bottom step.",
          hint: `Do it in small steps. ${[...fs, x, y].join(" × ")}.`,
          parts: [`${[...fs, x, y].join(" × ")} = `, { blank: (a * b) / g }],
        });
      return out;
    },
    final: () =>
      goal === "gcf"
        ? `Biggest shared factor of ${a} and ${b}: ${g}`
        : goal === "shrink"
        ? `${a}/${b} = ${a / g}/${b / g}  (both ÷ ${g})`
        : `Smallest shared multiple of ${a} and ${b}: ${(a * b) / g}`,
  };
};
