import type { Step, StepProblem, Vals } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";

/**
 * Adding and subtracting on an open number line.
 *   add   : add in friendly chunks (the kid picks the chunks)
 *   up    : subtract by counting up from the small number to the big one
 *   over  : hop a round number, then fix the little bit you were off by
 *   same  : slide both numbers the same way; the gap between them stays put
 */
export type JumpsData =
  | { t: "add"; a: number; b: number; style: "bridge" | "tens" }
  | { t: "up"; from: number; to: number }
  | { t: "over"; a: number; b: number; round: number; op: "+" | "-" }
  | { t: "same"; a: number; b: number; goal: "ten" | "hundred" | "nines" }
  | { t: "pick"; a: number; b: number; ways: Way[] };

export type Way = "up" | "over" | "same" | "nines";
export const WAYS: Way[] = ["up", "over", "same", "nines"];
export type JumpsProblem = StepProblem<JumpsData>;

const nextTen = (n: number) => (Math.floor(n / 10) + 1) * 10;
const nextHundred = (n: number) => (Math.floor(n / 100) + 1) * 100;
const hopWord = (n: number) => (n === 1 ? "hop" : "hops");

/* ---------- adding in chunks ---------- */
export function addSteps(a: number, b: number, style: "bridge" | "tens", v: Vals): Step[] {
  const s: Step[] = [];
  let cur = a;
  let rem = b;
  for (let i = 0; rem > 0; i++) {
    const toTen = (10 - (cur % 10)) % 10;
    const tens = Math.floor(rem / 10) * 10;
    const friendly = style === "tens" && i === 0 && tens > 0 ? tens : toTen > 0 && toTen <= rem ? toTen : tens > 0 ? tens : rem;
    const left = rem;
    const at = cur;
    s.push({
      kind: "ask",
      key: `h${i}`,
      say:
        friendly === tens && tens > 0
          ? `You are on ${at}. ${left} left to add. Tens are easy to hop. How many will you hop?`
          : friendly === toTen
          ? `You are on ${at}. ${left} left to add. The next ten is ${at + toTen}. How far will you hop?`
          : `You are on ${at}. Only ${left} left. How far will you hop?`,
      hint: `Pick a hop from 1 to ${left}. A friendly one is ${friendly}.`,
      parts: ["hop +", { blank: friendly }],
      accept: (g) => g[0] >= 1 && g[0] <= left,
    });
    const h = v[`h${i}`];
    if (h === undefined) break;
    s.push({
      kind: "ask",
      key: `l${i}`,
      say: `Hop ${h}. Where do you land?`,
      hint: h % 10 === 0 ? `${h} is ${h / 10} ${h === 10 ? "ten" : "tens"}. Only the tens change.` : `Count on ${h} from ${at}.`,
      parts: [`${fmt(at)} + ${h} = `, { blank: at + h }],
    });
    if (v[`l${i}`] === undefined) break;
    cur += h;
    rem -= h;
  }
  return s;
}

/* ---------- subtracting by counting up ---------- */
export function upSteps(from: number, to: number, v: Vals): Step[] {
  const s: Step[] = [];
  let cur = from;
  const hops: number[] = [];
  for (let i = 0; cur < to; i++) {
    const at = cur;
    const friendly =
      at % 10 !== 0 && nextTen(at) <= to
        ? nextTen(at)
        : at % 100 !== 0 && nextHundred(at) <= to
        ? nextHundred(at)
        : Math.floor(to / 100) * 100 > at
        ? Math.floor(to / 100) * 100
        : Math.floor(to / 10) * 10 > at
        ? Math.floor(to / 10) * 10
        : to;
    s.push({
      kind: "ask",
      key: `l${i}`,
      say:
        i === 0
          ? `Start on ${fmt(at)}. We are hopping up to ${fmt(to)}. Pick a friendly place to land first.`
          : friendly === to
          ? `You are on ${fmt(at)}. You can reach ${fmt(to)} now. Where will you land?`
          : `You are on ${fmt(at)}. Pick the next friendly place to land.`,
      hint: `Land somewhere after ${fmt(at)}, but not past ${fmt(to)}. A friendly spot is ${fmt(friendly)}.`,
      parts: [`${fmt(at)} → `, { blank: friendly }],
      accept: (g) => g[0] > at && g[0] <= to,
    });
    const land = v[`l${i}`];
    if (land === undefined) break;
    s.push({
      kind: "ask",
      key: `h${i}`,
      say: `How big is the hop from ${fmt(at)} to ${fmt(land)}?`,
      hint: `What do you add to ${fmt(at)} to get ${fmt(land)}?`,
      parts: [`${fmt(at)} + `, { blank: land - at }, ` = ${fmt(land)}`],
    });
    if (v[`h${i}`] === undefined) break;
    hops.push(land - at);
    cur = land;
  }
  if (cur === to && hops.length > 1)
    s.push({
      kind: "ask",
      say: `You made it in ${hops.length} ${hopWord(hops.length)}. Add your hops. That is how far apart the two numbers are.`,
      hint: "Add the big hops first, then the small ones.",
      parts: [`${hops.join(" + ")} = `, { blank: to - from }],
    });
  return s;
}

/* ---------- hop too far, then fix ---------- */
export function overSteps(a: number, b: number, round: number, op: "+" | "-"): Step[] {
  const d = round - b;
  if (op === "+")
    return [
      {
        kind: "ask",
        say: `${b} is almost ${round}. Hopping ${round} is easier. Do that first.`,
        hint: round % 100 === 0 ? `Only the hundreds change.` : `Only the tens change.`,
        parts: [`${fmt(a)} + ${round} = `, { blank: a + round }],
      },
      {
        kind: "ask",
        say: `That was ${d} too far. Hop back ${d}.`,
        hint: `Count back ${d} from ${fmt(a + round)}.`,
        parts: [`${fmt(a + round)} − ${d} = `, { blank: a + b }],
      },
    ];
  return [
    {
      kind: "ask",
      say: `${b} is almost ${round}. Taking away ${round} is easier. Do that first.`,
      hint: round % 100 === 0 ? `Only the hundreds change.` : `Only the tens change.`,
      parts: [`${fmt(a)} − ${round} = `, { blank: a - round }],
    },
    {
      kind: "ask",
      say: `You took away ${d} too many. Put ${d} back.`,
      hint: `Count on ${d} from ${fmt(a - round)}.`,
      parts: [`${fmt(a - round)} + ${d} = `, { blank: a - b }],
    },
  ];
}

/* ---------- slide both numbers ---------- */
export function sameSteps(a: number, b: number, goal: "ten" | "hundred" | "nines", v: Vals): Step[] {
  const first: Step = {
    kind: "board",
    key: "s",
    say:
      goal === "nines"
        ? `${fmt(a)} has zeros. Zeros mean borrowing. No thanks. Slide BOTH numbers down by 1. The gap between them does not change.`
        : `Slide BOTH numbers the same way. The gap between them does not change. Stop when the number you take away is friendly.`,
    tip: "Tap +1 or −1 to slide both numbers. Then tap Done sliding.",
    check: (s) => {
      if (goal === "nines") return s === -1 ? true : `Slide both down by exactly 1, so ${fmt(a)} turns into ${fmt(a - 1)}. All nines. Nothing to borrow.`;
      const m = goal === "hundred" ? 100 : 10;
      return (b + s) % m === 0 ? true : `Keep sliding until ${fmt(b)} lands on a friendly number that ends in ${goal === "hundred" ? "two zeros" : "zero"}.`;
    },
  };
  if (v.s === undefined) return [first];
  const A = a + v.s;
  const B = b + v.s;
  if (goal !== "nines")
    return [
      first,
      {
        kind: "ask",
        say: `Now it is ${fmt(A)} − ${fmt(B)}. Same gap. Much easier.`,
        hint: goal === "hundred" ? "Only the hundreds change." : "Take away the tens. The ones stay.",
        parts: [`${fmt(A)} − ${fmt(B)} = `, { blank: A - B }],
      },
    ];
  const top = String(A).split("").map(Number);
  const bot = String(B).padStart(top.length, "0").split("").map(Number);
  const names = ["ones", "tens", "hundreds", "thousands"];
  return [
    first,
    ...top.map((td, i): Step => {
      const place = top.length - 1 - i;
      return {
        kind: "ask",
        key: `d${place}`,
        say: i === 0 ? `Now it is ${fmt(A)} − ${fmt(B)}. No borrowing anywhere. Go one column at a time. Start with the ${names[place]}.` : `Now the ${names[place]}.`,
        hint: `Just ${td} take away ${bot[i]}.`,
        parts: [`${td} − ${bot[i]} = `, { blank: td - bot[i] }],
      };
    }),
  ];
}

/* ---------- problems ---------- */
export const addP = (a: number, b: number, style: "bridge" | "tens" = "bridge"): JumpsProblem => ({
  id: `add-${a}-${b}`,
  title: `${fmt(a)} + ${fmt(b)}`,
  data: { t: "add", a, b, style },
  steps: (v) => addSteps(a, b, style, v),
  final: () => `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`,
});

export const upP = (to: number, from: number): JumpsProblem => ({
  id: `up-${to}-${from}`,
  title: `${fmt(to)} − ${fmt(from)}`,
  data: { t: "up", from, to },
  steps: (v) => upSteps(from, to, v),
  final: () => `${fmt(to)} − ${fmt(from)} = ${fmt(to - from)}`,
});

export const roundOf = (b: number) => (b >= 90 && nextHundred(b) - b <= 10 ? nextHundred(b) : nextTen(b));

export const overP = (a: number, b: number, op: "+" | "-"): JumpsProblem => {
  const round = roundOf(b);
  return {
    id: `over-${a}${op}${b}`,
    title: `${fmt(a)} ${op === "+" ? "+" : "−"} ${fmt(b)}`,
    data: { t: "over", a, b, round, op },
    steps: () => overSteps(a, b, round, op),
    final: () => (op === "+" ? `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}` : `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}`),
  };
};

export const sameP = (a: number, b: number, goal: "ten" | "hundred" | "nines"): JumpsProblem => ({
  id: `same-${a}-${b}`,
  title: `${fmt(a)} − ${fmt(b)}`,
  data: { t: "same", a, b, goal },
  steps: (v) => sameSteps(a, b, goal, v),
  final: (v) => `${fmt(a)} − ${fmt(b)} = ${fmt(a + v.s)} − ${fmt(b + v.s)} = ${fmt(a - b)}`,
});

const WAY_LABEL: Record<Way, string> = {
  up: "Count up from the small number",
  over: "Take away a round number, then fix it",
  same: "Slide both until one is friendly",
  nines: "Slide both down 1 to make nines",
};

/** The kid picks a method. Every way listed works; some are just lazier. */
export const pickP = (a: number, b: number, ways: Way[]): JumpsProblem => ({
  id: `pick-${a}-${b}`,
  title: `${fmt(a)} − ${fmt(b)}`,
  data: { t: "pick", a, b, ways },
  steps: (v) => {
    const first: Step = {
      kind: "choose",
      key: "way",
      say: `${fmt(a)} − ${fmt(b)}. You know more than one easy way now. Every way here gives the same answer. Which one do you like for this?`,
      options: ways.map((w) => ({ label: WAY_LABEL[w], value: WAYS.indexOf(w) })),
    };
    if (v.way === undefined) return [first];
    const w = WAYS[v.way];
    if (w === "up") return [first, ...upSteps(b, a, v)];
    if (w === "over") return [first, ...overSteps(a, b, roundOf(b), "-")];
    if (w === "nines") return [first, ...sameSteps(a, b, "nines", v)];
    return [first, ...sameSteps(a, b, nextHundred(b) - b <= 10 && b >= 90 ? "hundred" : "ten", v)];
  },
  final: () => `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}`,
});
