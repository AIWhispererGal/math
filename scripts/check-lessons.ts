/**
 * Walks every lesson of every kit module the way a kid who always answers
 * correctly would, down every choice branch, and checks that nothing is
 * broken: no impossible steps, no "undefined" or "NaN" in any text, and
 * every problem ends.
 *
 *   npm run check
 */
import type { ReactNode } from "react";
import type { KitModuleDef } from "../src/kit/KitModule";
import type { AskPart } from "../src/kit/Ask";
import type { Step, StepProblem, Vals } from "../src/kit/StepPlay";

const text = (n: ReactNode): string => {
  if (n === null || n === undefined || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(text).join("");
  const el = n as { props?: { children?: ReactNode; n?: ReactNode; d?: ReactNode } };
  return el.props ? text(el.props.children) + text(el.props.n) + text(el.props.d) : "";
};

function blanks(parts: AskPart[]): number[] {
  const out: number[] = [];
  for (const p of parts) {
    if (typeof p === "string") continue;
    if ("blank" in p) out.push(p.blank);
    else for (const f of p.frac) if (typeof f === "object") out.push(f.blank);
  }
  return out;
}

const partsText = (parts: AskPart[]) =>
  parts.map((p) => (typeof p === "string" ? p : "blank" in p ? "_" : p.frac.map((f) => (typeof f === "object" ? "_" : String(f))).join("/"))).join("");

let problems = 0;
let paths = 0;
const errors: string[] = [];

function bad(where: string, s: string) {
  if (/undefined|NaN|Infinity|\[object/.test(s)) errors.push(`${where}: bad text "${s}"`);
}

function walk(where: string, p: StepProblem<unknown>, vals: Vals, i: number, depth: number) {
  if (depth > 80) return void errors.push(`${where}: never ends`);
  const steps = p.steps(vals);
  if (i >= steps.length) {
    paths++;
    bad(`${where} final`, text(p.final(vals)));
    return;
  }
  const st: Step = steps[i];
  bad(`${where} step ${i} say`, st.say);
  if (st.hint) bad(`${where} step ${i} hint`, st.hint);
  const set = (v: number) => (st.key === undefined ? vals : { ...vals, [st.key]: v });
  if (st.kind === "ask") {
    const ans = blanks(st.parts);
    bad(`${where} step ${i} ask`, partsText(st.parts));
    if (!ans.length) errors.push(`${where} step ${i}: ask with no blank`);
    for (const a of ans) if (!Number.isInteger(a) || a < 0 || a > 9999999) errors.push(`${where} step ${i}: answer ${a} cannot be typed`);
    if (st.accept && !st.accept(ans)) errors.push(`${where} step ${i}: the shown answer ${ans} is not accepted`);
    walk(where, p, set(ans[0]), i + 1, depth + 1);
  } else if (st.kind === "choose") {
    const ok = st.options.filter((o) => !o.wrong);
    if (!ok.length) errors.push(`${where} step ${i}: no right choice`);
    for (const o of st.options) {
      bad(`${where} step ${i} option`, text(o.label) + (o.wrong ?? ""));
    }
    for (const o of ok) walk(where, p, set(o.value), i + 1, depth + 1);
  } else if (st.kind === "tap") {
    walk(where, p, vals, i + 1, depth + 1);
  } else {
    const good: number[] = [];
    for (let v = -30; v <= 400; v++) {
      const r = st.check ? st.check(v) : true;
      if (r === true) good.push(v);
      else bad(`${where} step ${i} board message`, r);
    }
    if (!good.length) return void errors.push(`${where} step ${i}: no board move is accepted`);
    // try a few accepted moves, not all of them
    for (const v of [good[0], good[Math.floor(good.length / 2)], good[good.length - 1]].filter((x, k, a) => a.indexOf(x) === k))
      walk(where, p, set(v), i + 1, depth + 1);
  }
}

const mods = (await Promise.all([
  import("../src/modules/facts/index"),
  import("../src/modules/jumps/index"),
  import("../src/modules/fractions/index"),
  import("../src/modules/factors/index"),
  import("../src/modules/negatives/index"),
  import("../src/modules/decimals/index"),
  import("../src/modules/ratios/index"),
  import("../src/modules/algebra/index"),
  import("../src/modules/angles/index"),
  import("../src/modules/pi/index"),
  import("../src/modules/trig/index"),
  import("../src/modules/letters/index"),
])) as { def: KitModuleDef<StepProblem<unknown>> }[];

for (const { def } of mods) {
  const ids = new Set<string>();
  for (const lesson of def.lessons) {
    if (ids.has(lesson.id)) errors.push(`${def.id}: lesson id "${lesson.id}" is used twice`);
    ids.add(lesson.id);
    for (const s of lesson.intro) bad(`${def.id}/${lesson.id} intro`, s.say);
    for (let run = 0; run < 40; run++) {
      const ps = lesson.make();
      if (ps.length < 3) errors.push(`${def.id}/${lesson.id}: only ${ps.length} problems`);
      const seen = new Set<string>();
      for (const p of ps) {
        if (seen.has(p.id)) errors.push(`${def.id}/${lesson.id}: problem ${p.id} appears twice in one run`);
        seen.add(p.id);
        problems++;
        bad(`${def.id}/${lesson.id}/${p.id} title`, p.title);
        walk(`${def.id}/${lesson.id}/${p.id}`, p, {}, 0, 0);
      }
    }
  }
  for (const n of def.notes) bad(`${def.id} note`, n.title + n.body);
  console.log(`${def.id}: ${def.lessons.length} lessons ok`);
}

const unique = [...new Set(errors)];
if (unique.length) {
  console.error(`\n${unique.length} problem(s):\n` + unique.slice(0, 60).join("\n"));
  process.exit(1);
}
console.log(`\nAll good: ${problems} problems, ${paths} paths walked.`);
