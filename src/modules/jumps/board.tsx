import { useState } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";
import { PLACES } from "../../shared/places";
import { playTone } from "../../shared/sound";
import { WAYS, roundOf, type JumpsData } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;

type Mark = { v: number; label: string; strong?: boolean; ghost?: boolean };
type Hop = { from: number; to: number; label: string; pending?: boolean; below?: boolean };
type Line = { marks: Mark[]; hops: Hop[]; caption?: string };

/** A hop's color is the place of its size: ones orange, tens green, hundreds blue. */
const hopColor = (size: number) => PLACES[Math.min(3, String(Math.abs(size)).length - 1)].color;

function addLine(a: number, b: number, v: Vals): Line {
  const marks: Mark[] = [{ v: a, label: fmt(a), strong: true }];
  const hops: Hop[] = [];
  let cur = a;
  let rem = b;
  for (let i = 0; rem > 0; i++) {
    const h = v[`h${i}`];
    if (h === undefined) break;
    const landed = v[`l${i}`] !== undefined;
    hops.push({ from: cur, to: cur + h, label: `+${h}`, pending: !landed });
    marks.push({ v: cur + h, label: landed ? fmt(cur + h) : "?" });
    if (!landed) return { marks, hops, caption: `${rem - h} left after this hop` };
    cur += h;
    rem -= h;
  }
  if (rem > 0) marks.push({ v: a + b, label: "?", ghost: true });
  return { marks, hops, caption: rem > 0 ? `${rem} left to add` : "All added" };
}

function upLine(from: number, to: number, v: Vals): Line {
  const marks: Mark[] = [{ v: from, label: fmt(from), strong: true }];
  const hops: Hop[] = [];
  let cur = from;
  for (let i = 0; cur < to; i++) {
    const land = v[`l${i}`];
    if (land === undefined) break;
    const sized = v[`h${i}`] !== undefined;
    hops.push({ from: cur, to: land, label: sized ? `+${land - cur}` : "+?", pending: !sized });
    marks.push({ v: land, label: fmt(land), strong: land === to });
    if (!sized) break;
    cur = land;
  }
  if (!marks.some((m) => m.v === to)) marks.push({ v: to, label: fmt(to), strong: true, ghost: true });
  return { marks, hops };
}

function overLine(a: number, b: number, round: number, op: "+" | "-", index: number): Line {
  const d = round - b;
  const sign = op === "+" ? 1 : -1;
  const far = a + sign * round;
  const end = a + sign * b;
  const marks: Mark[] = [
    { v: a, label: fmt(a), strong: true },
    { v: far, label: index >= 1 ? fmt(far) : "?" },
  ];
  const hops: Hop[] = [{ from: a, to: far, label: `${op === "+" ? "+" : "−"}${round}`, pending: index < 1 }];
  if (index >= 1) {
    marks.push({ v: end, label: index >= 2 ? fmt(end) : "?", strong: index >= 2 });
    hops.push({ from: far, to: end, label: `${op === "+" ? "−" : "+"}${d}`, pending: index < 2, below: true });
  }
  return { marks, hops, caption: `${b} is ${d} less than ${round}` };
}

/** An arrowhead at (x, y), pointing the way the curve arrives from its control point. */
function tip(cx: number, cy: number, x: number, y: number) {
  const len = Math.hypot(x - cx, y - cy) || 1;
  const ux = (x - cx) / len;
  const uy = (y - cy) / len;
  const bx = x - ux * 13;
  const by = y - uy * 13;
  return `M ${x} ${y} L ${bx - uy * 7} ${by + ux * 7} L ${bx + uy * 7} ${by - ux * 7} Z`;
}

function LineBoard({ line }: { line: Line }) {
  const marks = [...line.marks].sort((p, q) => p.v - q.v).filter((m, i, arr) => i === 0 || arr[i - 1].v !== m.v);
  const L = 44;
  const span = W - 2 * L;
  const gaps = marks.slice(1).map((m, i) => Math.sqrt(m.v - marks[i].v));
  const base = marks.length > 1 ? Math.min(54, (span * 0.5) / (marks.length - 1)) : 0;
  const rest = span - base * gaps.length;
  const total = gaps.reduce((s, g) => s + g, 0) || 1;
  const xs = new Map<number, number>();
  let x = marks.length === 1 ? W / 2 : L;
  marks.forEach((m, i) => {
    xs.set(m.v, x);
    if (i < gaps.length) x += base + (rest * gaps[i]) / total;
  });
  const y = 220;
  const X = (v: number) => xs.get(v) ?? L;
  const lows = new Set<number>();

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A number line with hops">
      <line x1={18} x2={W - 18} y1={y} y2={y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {line.hops.map((h, i) => {
        const x1 = X(h.from);
        const x2 = X(h.to);
        const dx = Math.abs(x2 - x1);
        const rise = Math.min(120, 34 + dx * 0.42) * (h.below ? -1 : 1);
        const size = Math.abs(h.to - h.from);
        const color = h.pending && h.label.includes("?") ? INK : hopColor(size);
        const ya = h.below ? y + 10 : y - 10;
        const mx = (x1 + x2) / 2;
        const my = ya - rise;
        const ty = ya - rise * 0.5 + (h.below ? 20 : -12);
        const tw = Math.max(46, h.label.length * 13 + 16);
        return (
          <g key={i}>
            <path
              d={`M ${x1} ${ya} Q ${mx} ${my} ${x2} ${ya}`}
              fill="none"
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={h.pending ? "9 8" : undefined}
            />
            <path d={tip(mx, my, x2, ya)} fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
            <rect x={mx - tw / 2} y={ty - 20} width={tw} height={28} rx={14} fill="#fff" stroke={color} strokeWidth="2.5" />
            <text x={mx} y={ty} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
              {h.label}
            </text>
          </g>
        );
      })}
      {marks.map((m, i) => {
        const mx = X(m.v);
        // a hop drawn under the line needs its two end labels moved out of its way
        const under = line.hops.find((h) => h.below && (h.from === m.v || h.to === m.v));
        const side = under ? (m.v === Math.min(under.from, under.to) ? -1 : 1) : 0;
        // if two labels sit close together, drop the second one a line lower
        const tight = !side && i > 0 && mx - X(marks[i - 1].v) < 62 && !lows.has(i - 1);
        if (tight) lows.add(i);
        return (
          <g key={m.v} opacity={m.ghost ? 0.55 : 1}>
            <line x1={mx} x2={mx} y1={y - 12} y2={y + 12} stroke={INK} strokeWidth="4" strokeLinecap="round" />
            {m.strong && <circle cx={mx} cy={y} r={8} fill="#FFC857" stroke={INK} strokeWidth="3" />}
            <text x={mx + side * 12} y={y + (tight ? 66 : 42)} textAnchor={side < 0 ? "end" : side > 0 ? "start" : "middle"} fontSize={m.strong ? 24 : 21} fontWeight="800" fill={INK}>
              {m.label}
            </text>
          </g>
        );
      })}
      {line.caption && (
        <text x={W / 2} y={H - 22} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
          {line.caption}
        </text>
      )}
    </svg>
  );
}

/** Two markers that slide together. The gap between them never changes. */
function SameBoard({
  a,
  b,
  goal,
  fixed,
  active,
  submit,
}: {
  a: number;
  b: number;
  goal: "ten" | "hundred" | "nines";
  /** The shift once it has been handed in. */
  fixed: number | undefined;
  active: boolean;
  submit: (v: number) => void;
}) {
  const [live, setLive] = useState(0);
  const s = fixed ?? live;
  const A = a + s;
  const B = b + s;
  const friendly = goal === "nines" ? s === -1 : B % (goal === "hundred" ? 100 : 10) === 0;
  const y = 200;
  const px = Math.max(-90, Math.min(90, s * 16));
  const xb = 150 + px;
  const xa = 400 + px;
  const move = (d: number) => {
    playTone("pop");
    setLive((v) => Math.max(-9, Math.min(9, v + d)));
  };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${fmt(A)} and ${fmt(B)} on a number line`}>
        <text x={W / 2} y={46} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>
          {fmt(A)} − {fmt(B)}
        </text>
        <text x={W / 2} y={76} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
          {s === 0 ? "nothing slid yet" : `both slid ${s > 0 ? "up" : "down"} ${Math.abs(s)}`}
        </text>
        <line x1={18} x2={W - 18} y1={y} y2={y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <g style={{ transform: `translate(${px}px, 0px)`, transition: "transform 250ms ease-out" }}>
          <path d={`M 150 ${y - 26} v -22 H 400 v 22`} fill="none" stroke="#DB2777" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={180} y={y - 82} width={190} height={30} rx={15} fill="#fff" stroke="#DB2777" strokeWidth="2.5" />
          <text x={275} y={y - 61} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
            gap stays the same
          </text>
        </g>
        {[
          { x: xb, v: B, hot: friendly },
          { x: xa, v: A, hot: goal === "nines" && friendly },
        ].map((m, i) => (
          <g key={i} style={{ transform: `translate(${m.x}px, 0px)`, transition: "transform 250ms ease-out" }}>
            <line x1={0} x2={0} y1={y - 14} y2={y + 14} stroke={INK} strokeWidth="4" strokeLinecap="round" />
            <circle cx={0} cy={y} r={9} fill={m.hot ? "#34d399" : "#FFC857"} stroke={INK} strokeWidth="3" />
            <rect x={-46} y={y + 24} width={92} height={40} rx={12} fill={m.hot ? "#d1fae5" : "#fff"} stroke={INK} strokeWidth="3" />
            <text x={0} y={y + 52} textAnchor="middle" fontSize="23" fontWeight="800" fill={INK}>
              {fmt(m.v)}
            </text>
          </g>
        ))}
        <text x={W / 2} y={H - 28} textAnchor="middle" fontSize="17" fontWeight="800" fill={friendly ? "#047857" : "#6d5a74"}>
          {friendly ? (goal === "nines" ? `${fmt(A)} is all nines. Nothing to borrow.` : `${fmt(B)} is friendly. Easy to take away.`) : `${fmt(B)} is not friendly yet`}
        </text>
      </svg>
      {active && (
        <div className="board-tools">
          <span className="stepper">
            <button onClick={() => move(-1)} aria-label="Slide both down 1">
              −1
            </button>
            slide both
            <button onClick={() => move(1)} aria-label="Slide both up 1">
              +1
            </button>
          </span>
          <button className="pill-btn go" onClick={() => submit(live)}>
            Done sliding ✓
          </button>
        </div>
      )}
    </div>
  );
}

/** Column subtraction with no borrowing. Each column wears its place color. */
function ColumnsBoard({ a, b, vals }: { a: number; b: number; vals: Vals }) {
  const top = String(a - 1).split("").map(Number);
  const bot = String(b - 1).padStart(top.length, "0").split("").map(Number);
  const cw = 78;
  const x0 = W / 2 - (top.length * cw) / 2 + 20;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${fmt(a - 1)} take away ${fmt(b - 1)} in columns`}>
      <text x={W / 2} y={40} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
        {fmt(a)} − {fmt(b)} is the same gap as
      </text>
      <text x={x0 - 34} y={196} textAnchor="middle" fontSize="40" fontWeight="800" fill={INK}>
        −
      </text>
      {top.map((td, i) => {
        const place = top.length - 1 - i;
        const P = PLACES[place];
        const x = x0 + i * cw;
        const got = vals[`d${place}`];
        const hideZero = i === 0 && bot[i] === 0;
        return (
          <g key={place}>
            <rect x={x} y={64} width={cw - 10} height={258} rx={16} fill={P.soft} stroke={INK} strokeWidth="2.5" />
            <text x={x + (cw - 10) / 2} y={86} textAnchor="middle" fontSize="13" fontWeight="800" fill={P.ink}>
              {P.short}
            </text>
            <text x={x + (cw - 10) / 2} y={140} textAnchor="middle" fontSize="44" fontWeight="800" fill={P.ink}>
              {td}
            </text>
            <text x={x + (cw - 10) / 2} y={200} textAnchor="middle" fontSize="44" fontWeight="800" fill={P.ink} opacity={hideZero ? 0.3 : 1}>
              {bot[i]}
            </text>
            <rect x={x + 8} y={246} width={cw - 26} height={60} rx={12} fill="#fff" stroke={INK} strokeWidth="2.5" />
            <text x={x + (cw - 10) / 2} y={291} textAnchor="middle" fontSize="40" fontWeight="800" fill={got === undefined ? "#c9b8a6" : INK}>
              {got === undefined ? "?" : got}
            </text>
          </g>
        );
      })}
      <line x1={x0 - 54} x2={x0 + top.length * cw} y1={226} y2={226} stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function JumpsBoard({ data, vals, index, step, submit }: BoardProps<JumpsData>) {
  const active = step?.kind === "board";
  if (data.t === "add") return <LineBoard line={addLine(data.a, data.b, vals)} />;
  if (data.t === "up") return <LineBoard line={upLine(data.from, data.to, vals)} />;
  if (data.t === "over") return <LineBoard line={overLine(data.a, data.b, data.round, data.op, index)} />;
  if (data.t === "same") {
    if (data.goal === "nines" && vals.s !== undefined) return <ColumnsBoard a={data.a} b={data.b} vals={vals} />;
    return <SameBoard a={data.a} b={data.b} goal={data.goal} fixed={vals.s} active={active} submit={submit} />;
  }
  // "pick your way": show the two numbers until a way is chosen, then that way's picture
  const way = vals.way === undefined ? null : WAYS[vals.way];
  if (way === "up" || way === null) {
    const line = upLine(data.b, data.a, way ? vals : {});
    return <LineBoard line={way ? line : { ...line, caption: "How far apart are they?" }} />;
  }
  if (way === "over") return <LineBoard line={overLine(data.a, data.b, roundOf(data.b), "-", index - 1)} />;
  if (way === "nines") {
    if (vals.s !== undefined) return <ColumnsBoard a={data.a} b={data.b} vals={vals} />;
    return <SameBoard a={data.a} b={data.b} goal="nines" fixed={vals.s} active={active} submit={submit} />;
  }
  const goal = data.b >= 90 && roundOf(data.b) % 100 === 0 ? "hundred" : "ten";
  return <SameBoard a={data.a} b={data.b} goal={goal} fixed={vals.s} active={active} submit={submit} />;
}
