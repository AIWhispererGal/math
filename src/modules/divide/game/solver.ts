import { digitsOf, easiestFactor, placeInfo, pow10 } from "./places";

export type Step =
  | { kind: "fence" }
  | { kind: "trade"; from: number; to: number; count: number }
  | { kind: "connect"; qPlace: number }
  | { kind: "digit"; qPlace: number; digit: number }
  | { kind: "remainder"; value: number }
  | { kind: "fraction"; num: number; den: number }
  | { kind: "simplify"; factor: number; num: number; den: number };

export type SolveOptions = {
  decimalPlaces?: number;
  remainder?: "none" | "r" | "fraction";
};

export type QuotientDigit = { place: number; digit: number };

export type SolveResult = {
  steps: Step[];
  quotient: QuotientDigit[];
  remainder: number;
  divisorDigits: number[];
  fraction?: { num: number; den: number; simplifiedNum: number; simplifiedDen: number };
};

export type Dot = { id: string; place: number; used: boolean };
export type Group = { id: string; qPlace: number; dotIds: string[] };
export type Board = {
  dots: Dot[];
  groups: Group[];
  answers: Record<number, number>;
  fence: boolean;
  nextId: number;
  fraction: { num: number; den: number } | null;
};

function get(counts: Map<number, number>, place: number) {
  return counts.get(place) ?? 0;
}

function availableUnits(counts: Map<number, number>, qPlace: number) {
  let val = 0;
  for (const [p, n] of counts) {
    if (n && p >= qPlace) val += n * pow10(p - qPlace);
  }
  return val;
}

export function solveProblem(dividend: number, divisor: number, opts: SolveOptions = {}): SolveResult {
  if (!Number.isInteger(dividend) || !Number.isInteger(divisor) || dividend < 0 || divisor < 2) {
    throw new Error("bad problem");
  }
  const decimalPlaces = opts.decimalPlaces ?? 0;
  const remainderMode = opts.remainder ?? "none";
  const v = digitsOf(divisor);
  const m = v.length;
  const text = String(dividend);
  const H = text.length - 1;
  const low = -decimalPlaces;
  const firstQ = H - m + 1;
  const counts = new Map<number, number>();
  for (let i = 0; i < text.length; i++) counts.set(H - i, Number(text[i]));
  for (let p = 0; p >= low; p--) if (!counts.has(p)) counts.set(p, 0);

  const steps: Step[] = [];
  const quotient: QuotientDigit[] = [];
  let seenNonZero = false;
  let fencePlaced = false;

  function highestAbove(place: number): number | null {
    let best: number | null = null;
    for (const [p, n] of counts) {
      if (p > place && n > 0 && (best === null || p > best)) best = p;
    }
    return best;
  }

  function bringDownTo(target: number) {
    let guard = 0;
    while (guard++ < 40) {
      const p = highestAbove(target);
      if (p === null) return;
      const n = get(counts, p);
      counts.set(p, 0);
      counts.set(p - 1, get(counts, p - 1) + n * 10);
      steps.push({ kind: "trade", from: p, to: p - 1, count: n });
    }
    throw new Error("bring-down stuck");
  }

  function pushDigit(place: number, digit: number) {
    const leading = digit === 0 && place > 0 && !seenNonZero;
    if (!leading) {
      steps.push({ kind: "digit", qPlace: place, digit });
      quotient.push({ place, digit });
    }
    if (digit > 0) seenNonZero = true;
  }

  function canPlace(qPlace: number) {
    const start = qPlace + m - 1;
    for (let j = 0; j < m; j++) {
      if (get(counts, start - j) < v[j]) return false;
    }
    return true;
  }

  function consume(qPlace: number) {
    const start = qPlace + m - 1;
    for (let j = 0; j < m; j++) {
      const place = start - j;
      counts.set(place, get(counts, place) - v[j]);
    }
  }

  function borrowOne(target: number, depth = 0) {
    if (depth > 10) throw new Error("borrow too deep");
    const src = target + 1;
    if (get(counts, src) < 1) borrowOne(src, depth + 1);
    if (get(counts, src) < 1) throw new Error("nothing to borrow");
    counts.set(src, get(counts, src) - 1);
    counts.set(target, get(counts, target) + 10);
    steps.push({ kind: "trade", from: src, to: target, count: 1 });
  }

  function ensureFence(qPlace: number) {
    if (qPlace < 0 && decimalPlaces > 0 && !fencePlaced) {
      steps.push({ kind: "fence" });
      fencePlaced = true;
    }
  }

  function processPlace(qPlace: number) {
    ensureFence(qPlace);
    const q = Math.floor(availableUnits(counts, qPlace) / divisor);
    if (q > 9) throw new Error(`digit ${q} too big at place ${qPlace}`);
    if (q === 0 && qPlace < 0) {
      bringDownTo(qPlace);
      pushDigit(qPlace, 0);
      return;
    }
    if (q === 0) {
      pushDigit(qPlace, 0);
      return;
    }
    const start = qPlace + m - 1;
    bringDownTo(start);
    let placed = 0;
    let guard = 0;
    while (placed < q) {
      if (++guard > 500) throw new Error(`stuck placing ${dividend}/${divisor} at ${qPlace}`);
      if (canPlace(qPlace)) {
        consume(qPlace);
        steps.push({ kind: "connect", qPlace });
        placed++;
        continue;
      }
      let short: number | null = null;
      for (let j = m - 1; j >= 0; j--) {
        const place = start - j;
        if (v[j] > 0 && get(counts, place) < v[j]) {
          short = place;
          break;
        }
      }
      if (short === null) throw new Error("cannot place or borrow");
      borrowOne(short);
    }
    pushDigit(qPlace, q);
  }

  if (decimalPlaces === 0 && firstQ < 0) {
    pushDigit(0, 0);
  } else {
    if (firstQ < 0) pushDigit(0, 0);
    const loopFrom = firstQ < 0 ? firstQ : firstQ;
    for (let qPlace = loopFrom; qPlace >= low; qPlace--) processPlace(qPlace);
  }

  let rem = 0;
  for (const [p, n] of counts) {
    if (n && p >= 0) rem += n * pow10(p);
    if (n && p < 0 && decimalPlaces === 0) throw new Error("negative dots in integer problem");
  }
  if (decimalPlaces === 0 && rem !== dividend % divisor) {
    throw new Error(`remainder mismatch ${rem} vs ${dividend % divisor}`);
  }

  const scale = pow10(decimalPlaces);
  let qScaled = 0;
  for (const d of quotient) qScaled += d.digit * pow10(d.place + decimalPlaces);
  let remScaled = 0;
  for (const [p, n] of counts) if (n) remScaled += n * pow10(p - low);
  if (qScaled * divisor + remScaled !== dividend * scale) {
    throw new Error(`check failed ${dividend}/${divisor} => ${qScaled}/${scale} rem ${remScaled}`);
  }

  const result: SolveResult = { steps, quotient, remainder: rem, divisorDigits: v };
  if (decimalPlaces === 0 && rem > 0 && remainderMode === "r") {
    steps.push({ kind: "remainder", value: rem });
  }
  if (decimalPlaces === 0 && rem > 0 && remainderMode === "fraction") {
    steps.push({ kind: "fraction", num: rem, den: divisor });
    let n = rem;
    let d = divisor;
    while (true) {
      const f = easiestFactor(n, d);
      if (!f) break;
      steps.push({ kind: "simplify", factor: f, num: n, den: d });
      n /= f;
      d /= f;
    }
    result.fraction = { num: rem, den: divisor, simplifiedNum: n, simplifiedDen: d };
  }
  return result;
}

export function createBoard(dividend: number): Board {
  const text = String(dividend);
  const H = text.length - 1;
  const dots: Dot[] = [];
  let nextId = 1;
  for (let i = 0; i < text.length; i++) {
    const place = H - i;
    const n = Number(text[i]);
    for (let k = 0; k < n; k++) dots.push({ id: `d${nextId++}`, place, used: false });
  }
  return { dots, groups: [], answers: {}, fence: false, nextId, fraction: null };
}

export function unusedCount(board: Board, place: number) {
  return board.dots.filter((d) => d.place === place && !d.used).length;
}

export function leftoverValue(board: Board) {
  return board.dots.filter((d) => !d.used && d.place >= 0).reduce((sum, d) => sum + pow10(d.place), 0);
}

export function applyStep(board: Board, step: Step, divisor: number): Board {
  const next: Board = {
    dots: board.dots.map((d) => ({ ...d })),
    groups: board.groups.map((g) => ({ ...g, dotIds: [...g.dotIds] })),
    answers: { ...board.answers },
    fence: board.fence,
    nextId: board.nextId,
    fraction: board.fraction ? { ...board.fraction } : null,
  };
  if (step.kind === "fence") {
    next.fence = true;
    return next;
  }
  if (step.kind === "digit") {
    next.answers[step.qPlace] = step.digit;
    return next;
  }
  if (step.kind === "trade") {
    const pool = next.dots.filter((d) => d.place === step.from && !d.used);
    if (pool.length < step.count) throw new Error("not enough dots to trade");
    const remove = new Set(pool.slice(0, step.count).map((d) => d.id));
    next.dots = next.dots.filter((d) => !remove.has(d.id));
    for (let i = 0; i < step.count * 10; i++) {
      next.dots.push({ id: `d${next.nextId++}`, place: step.to, used: false });
    }
    return next;
  }
  if (step.kind === "connect") {
    const v = digitsOf(divisor);
    const start = step.qPlace + v.length - 1;
    const dotIds: string[] = [];
    for (let j = 0; j < v.length; j++) {
      const place = start - j;
      const need = v[j];
      const pool = next.dots.filter((d) => d.place === place && !d.used);
      if (pool.length < need) throw new Error("not enough dots to connect");
      for (let k = 0; k < need; k++) {
        pool[k].used = true;
        dotIds.push(pool[k].id);
      }
    }
    next.groups.push({ id: `g${next.nextId++}`, qPlace: step.qPlace, dotIds });
    return next;
  }
  if (step.kind === "fraction") {
    next.fraction = { num: step.num, den: step.den };
    return next;
  }
  if (step.kind === "simplify") {
    if (!next.fraction) next.fraction = { num: step.num, den: step.den };
    next.fraction = { num: next.fraction.num / step.factor, den: next.fraction.den / step.factor };
    return next;
  }
  return next;
}

export function maxDotsDuring(dividend: number, divisor: number, opts: SolveOptions = {}) {
  const solved = solveProblem(dividend, divisor, opts);
  let board = createBoard(dividend);
  let max = 0;
  const tally = () => {
    const map = new Map<number, number>();
    for (const d of board.dots) map.set(d.place, (map.get(d.place) ?? 0) + 1);
    for (const n of map.values()) max = Math.max(max, n);
  };
  tally();
  for (const step of solved.steps) {
    board = applyStep(board, step, divisor);
    tally();
  }
  return { max, steps: solved.steps.length, text: formatQuotient(solved.quotient), solved, board };
}

export function formatQuotient(q: QuotientDigit[]): string {
  if (!q.length) return "0";
  const hi = Math.max(...q.map((d) => d.place), 0);
  const lo = Math.min(...q.map((d) => d.place), 0);
  const map = new Map(q.map((d) => [d.place, d.digit]));
  let s = "";
  for (let p = hi; p >= lo; p--) {
    if (p === -1) s += ".";
    s += String(map.get(p) ?? 0);
  }
  return s;
}

export function formatFullAnswer(solved: SolveResult): string {
  const q = formatQuotient(solved.quotient);
  if (solved.fraction) return `${q} ${solved.fraction.simplifiedNum}/${solved.fraction.simplifiedDen}`;
  if (solved.steps.some((s) => s.kind === "remainder")) {
    const r = solved.steps.find((s) => s.kind === "remainder");
    if (r && r.kind === "remainder" && r.value) return `${q} R ${r.value}`;
  }
  return q;
}

export function patternAt(divisor: number, qPlace: number) {
  const v = digitsOf(divisor);
  const start = qPlace + v.length - 1;
  return v.map((need, j) => ({ place: start - j, need }));
}

export function explainStep(
  step: Step,
  ctx: { divisor: number; dividend: number },
): { short: string; full: string } {
  if (step.kind === "fence") {
    return {
      short: "Put up the decimal fence.",
      full: "Drag the gold fence between ones and tenths. The fence does not move. Ones stay on the left. Tenths and hundredths stay on the right. That is how we keep the decimal place.",
    };
  }
  if (step.kind === "trade") {
    const from = placeInfo(step.from);
    const to = placeInfo(step.to);
    const why =
      step.from === 1 && step.to === 0
        ? "A ten is the same as 10 ones."
        : step.from === 2 && step.to === 1
          ? "A hundred is the same as 10 tens."
          : step.from === 3 && step.to === 2
            ? "A thousand is the same as 10 hundreds."
            : step.from === 0 && step.to === -1
              ? "1 one is the same as 10 tenths. We crossed the fence. The fence stays."
              : step.from === -1 && step.to === -2
                ? "1 tenth is the same as 10 hundredths. The fence still has not moved."
                : "The value stays the same. We only change the size of the dots.";
    if (step.count === 1) {
      return {
        short: `Trade 1 ${from.name} dot to the right.`,
        full: `Drag 1 ${from.name} dot into the ${to.name} column. Pop! It becomes 10 ${to.name} dots. ${why} Trading is fair, not cheating.`,
      };
    }
    return {
      short: `Trade all ${step.count} ${from.name} dots.`,
      full: `These ${step.count} ${from.name} dots are done here. Drag the whole stack into the ${to.name} column. ${step.count} × 10 = ${step.count * 10} ${to.name} dots. ${why}`,
    };
  }
  if (step.kind === "connect") {
    const p = placeInfo(step.qPlace);
    const grabs = patternAt(ctx.divisor, step.qPlace)
      .filter((x) => x.need > 0)
      .map((x) => `${x.need} ${placeInfo(x.place).name}`)
      .join(" and ");
    return {
      short: `Drag a ${p.name} line.`,
      full: `Drag the ${p.name} line onto the ${p.name} column. One line is one group. This line grabs ${grabs}. The line ends in the ${p.name} column, so it counts as 1 ${p.name} in the answer. The color keeps the place honest.`,
    };
  }
  if (step.kind === "digit") {
    const p = placeInfo(step.qPlace);
    if (step.digit === 0) {
      const smaller = ctx.dividend < ctx.divisor && step.qPlace === 0;
      return {
        short: `No ${p.name} line fits. Write 0.`,
        full: smaller
          ? `${ctx.dividend} is smaller than ${ctx.divisor}. Nobody gets a whole group yet. Drag 0 into the ones box. Zero holds the spot. Next we can cross the fence.`
          : step.qPlace < 0
            ? `No ${p.name} line fits. The pile here is still smaller than ${ctx.divisor}. Drag 0 into the ${p.name} box. Zero holds the spot so the next digit does not slide. The fence stays put.`
            : `No new ${p.name} line starts here. Drag 0 into the ${p.name} box. If you skip the zero, the other digits slide. 202 would turn into 22. Zero holds the spot.`,
      };
    }
    return {
      short: `Count the ${p.name} lines. Drag that digit.`,
      full: `Count the ${p.name} lines. There are ${step.digit}. Drag ${step.digit} into the ${p.name} box. That digit means ${step.digit} ${p.name}.`,
    };
  }
  if (step.kind === "remainder") {
    return {
      short: "Find the leftover value.",
      full: `Dots with no line are the remainder. Add their value. A ten-dot is worth 10, not 1. The leftover is ${step.value}. Drag ${step.value} into the R box.`,
    };
  }
  if (step.kind === "fraction") {
    return {
      short: "Leftover on top. Divisor on the bottom.",
      full: `A fraction is a piece. The easy way: leftover on top, divisor on the bottom. Drag ${step.num} to the top. Drag ${step.den} to the bottom. That is ${step.num}/${step.den}.`,
    };
  }
  if (step.kind === "simplify") {
    return {
      short: "Shrink the fraction. Same piece, easier numbers.",
      full: `Both ${step.num} and ${step.den} can be split by ${step.factor}. Drag the ÷${step.factor} chip onto the fraction. The piece stays the same size. The numbers just get easier to read.`,
    };
  }
  return { short: "Next.", full: "Keep going the easy way." };
}

export function successLine(dividend: number, divisor: number, solved: SolveResult, name: string): string {
  const answer = formatFullAnswer(solved);
  const bits = solved.quotient
    .filter((d) => d.digit > 0 || d.place <= 0)
    .map((d) => `${d.digit} ${placeInfo(d.place).name}`);
  const placeTalk = bits.length ? ` Places: ${bits.join(", ")}.` : "";
  return `${name}, ${dividend} ÷ ${divisor} = ${answer}.${placeTalk} You connected the dots. That is the easy way.`;
}

export function multiplyCheck(dividend: number, divisor: number, solved: SolveResult): string {
  const qText = formatQuotient(solved.quotient);
  if (solved.fraction) {
    const qInt = solved.quotient.reduce((sum, d) => sum + d.digit * (d.place >= 0 ? pow10(d.place) : 0), 0);
    return `${qInt} × ${divisor} = ${qInt * divisor}. Add the leftover ${solved.fraction.num}. ${qInt * divisor} + ${solved.fraction.num} = ${dividend}. The fraction ${solved.fraction.simplifiedNum}/${solved.fraction.simplifiedDen} is that leftover, shrunk.`;
  }
  const rStep = solved.steps.find((s) => s.kind === "remainder");
  if (rStep && rStep.kind === "remainder") {
    const qInt = solved.quotient.reduce((sum, d) => sum + d.digit * (d.place >= 0 ? pow10(d.place) : 0), 0);
    return `${qInt} × ${divisor} = ${qInt * divisor}. Add the leftover ${rStep.value}. ${qInt * divisor} + ${rStep.value} = ${dividend}. It matches.`;
  }
  if (solved.quotient.some((d) => d.place < 0)) {
    return `${qText} × ${divisor} = ${dividend}. The fence never moved, so each digit stayed in its place.`;
  }
  const qInt = solved.quotient.reduce((sum, d) => sum + d.digit * pow10(Math.max(0, d.place)), 0);
  return `${qInt} × ${divisor} = ${dividend}. Multiply to check. It matches, so the lines were right.`;
}
