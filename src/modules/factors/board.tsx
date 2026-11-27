import { useState } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";
import { PLACES, digitsOf, gcd } from "../../shared/places";
import { playTone } from "../../shared/sound";
import { buildTree, digitSum, factorsOf, isPrime, ladderRows, type FaData, type TreeNode } from "./problems";

const INK = "#241b2f";
const SUN = "#FFC857";
const VIOLET = "#A78BFA";
const W = 560;
const H = 380;

/* ---------- dots in rows: a rectangle with none left over is a factor pair ---------- */
function RectBoard({ n, vals, active, prime, submit }: { n: number; vals: Vals; active: boolean; prime: boolean; submit: (v: number) => void }) {
  const [live, setLive] = useState(prime ? 2 : 1);
  const found: number[] = [];
  for (let i = 0; vals[`r${i}`] !== undefined; i++) found.push(Math.min(vals[`r${i}`], n / vals[`r${i}`]));
  const kept = prime ? vals.r : undefined;
  const rows = active ? live : kept && kept > 0 ? kept : prime ? 1 : found.length ? found[found.length - 1] : 1;
  const cols = Math.ceil(n / rows);
  const over = n % rows; // dots in the last, short column
  const s = Math.min(34, (W - 60) / cols, 250 / rows);
  const x0 = (W - cols * s) / 2 + s / 2;
  const y0 = 44 + (250 - rows * s) / 2 + s / 2;
  const maxRows = Math.min(n, 12);
  const move = (d: number) => {
    playTone("pop");
    setLive((v) => Math.max(1, Math.min(maxRows, v + d)));
  };
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n} dots in ${rows} rows${over ? `, with ${over} in a short last column` : ""}`}>
        <text x={W / 2} y={28} textAnchor="middle" fontSize="18" fontWeight="800" fill={over ? "#B91C1C" : "#047857"}>
          {over ? `${rows} rows: ${over} ${over === 1 ? "dot does" : "dots do"} not fit` : `${rows} × ${cols} = ${n}. No dots left over.`}
        </text>
        {Array.from({ length: n }, (_, i) => {
          const c = Math.floor(i / rows);
          const r = i % rows;
          const loose = over > 0 && c === cols - 1;
          return (
            <g key={i} style={{ transform: `translate(${x0 + c * s}px, ${y0 + r * s}px)`, transition: "transform 350ms cubic-bezier(.3,.9,.3,1)" }}>
              <circle r={s * 0.36} fill={loose ? "#FCA5A5" : VIOLET} stroke={INK} strokeWidth={s > 20 ? 2.2 : 1.5} />
            </g>
          );
        })}
        {!prime && (
          <g>
            <text x={24} y={H - 44} fontSize="15" fontWeight="800" fill="#6d5a74">
              Kept:
            </text>
            {found.map((f, i) => (
              <g key={f}>
                <rect x={74 + i * 96} y={H - 64} width={86} height={30} rx={15} fill={SUN} stroke={INK} strokeWidth="2.5" />
                <text x={117 + i * 96} y={H - 43} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
                  {f} × {n / f}
                </text>
              </g>
            ))}
            {!found.length && (
              <text x={74} y={H - 44} fontSize="15" fontWeight="800" fill="#b9a79a">
                nothing yet
              </text>
            )}
            {!active && found.length > 0 && (
              <text x={24} y={H - 12} fontSize="15" fontWeight="800" fill={INK}>
                Factors: {factorsOf(n).filter((f) => found.includes(Math.min(f, n / f))).join(", ")}
              </text>
            )}
          </g>
        )}
      </svg>
      {active && (
        <div className="board-tools">
          <span className="stepper">
            <button onClick={() => move(-1)} disabled={live <= 1} aria-label="One row fewer">
              −
            </button>
            rows: {live}
            <button onClick={() => move(1)} disabled={live >= maxRows} aria-label="One row more">
              +
            </button>
          </span>
          <button className="pill-btn go" onClick={() => submit(live)}>
            Keep it ✓
          </button>
          {prime && (
            <button className="pill-btn" onClick={() => submit(0)}>
              None works
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- the number as place-colored digit tiles, with the reason the rule works ---------- */
function RuleBoard({ n, by, index }: { n: number; by: number; index: number }) {
  const ds = digitsOf(n);
  const tw = 78;
  const x0 = (W - ds.length * tw) / 2;
  const lastOnly = by === 2 || by === 5 || by === 10;
  const sumRule = by === 3 || by === 9 || by === 6;
  const lit = (i: number) => (lastOnly ? i === ds.length - 1 : by === 4 ? i >= ds.length - 2 : true);
  const sum = digitSum(n);
  const lines = lastOnly
    ? [`10 = ${by} × ${10 / by}, so every ten splits into ${by}s.`, "Only the ones digit can leave some over."]
    : by === 4
    ? ["100 = 4 × 25, so every hundred splits into 4s.", "Only the last two digits can leave some over."]
    : by === 6
    ? ["6 = 2 × 3. It needs the 2 check AND the 3 check.", "Even? And do the digits add to a 3s number?"]
    : ["10 = 9 + 1 and 100 = 99 + 1.", `The 9s split into ${by}s. Each ten or hundred leaves 1 over.`];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The number ${n}, digit by digit`}>
      {ds.map((d, i) => {
        const P = PLACES[ds.length - 1 - i];
        const x = x0 + i * tw;
        const on = lit(i);
        return (
          <g key={i} opacity={on ? 1 : 0.35}>
            <rect x={x + 5} y={40} width={tw - 10} height={96} rx={16} fill={P.soft} stroke={INK} strokeWidth={on ? 3.5 : 2} />
            <text x={x + tw / 2} y={60} textAnchor="middle" fontSize="12" fontWeight="800" fill={P.ink}>
              {P.short}
            </text>
            <text x={x + tw / 2} y={118} textAnchor="middle" fontSize="54" fontWeight="800" fill={P.ink}>
              {d}
            </text>
            {sumRule && (
              <>
                <line x1={x + tw / 2} x2={x + tw / 2} y1={142} y2={160} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                <circle cx={x + tw / 2} cy={180} r={19} fill="#fff" stroke={P.color} strokeWidth="3.5" />
                <text x={x + tw / 2} y={187} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
                  {d}
                </text>
              </>
            )}
          </g>
        );
      })}
      {sumRule && (
        <text x={W / 2} y={236} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
          left over: {ds.join(" + ")} = {index >= (by === 6 ? 2 : 1) ? sum : "?"}
        </text>
      )}
      {lines.map((t, i) => (
        <text key={i} x={W / 2} y={(sumRule ? 284 : 200) + i * 30} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
          {t}
        </text>
      ))}
    </svg>
  );
}

/* ---------- tap every number that divides n ---------- */
function SplitBoard({ n, set, active, submit }: { n: number; set: number[]; active: boolean; submit: (v: number) => void }) {
  const [mask, setMask] = useState(0);
  const ds = digitsOf(n);
  const tw = 70;
  const x0 = (W - ds.length * tw) / 2;
  const shown = active ? mask : set.reduce((m, d, i) => (n % d === 0 ? m | (1 << i) : m), 0);
  return (
    <div>
      <svg viewBox={`0 0 ${W} 250`} role="img" aria-label={`The number ${n}. Its digits add up to ${digitSum(n)}.`}>
        {ds.map((d, i) => {
          const P = PLACES[ds.length - 1 - i];
          return (
            <g key={i}>
              <rect x={x0 + i * tw + 5} y={24} width={tw - 10} height={92} rx={16} fill={P.soft} stroke={INK} strokeWidth="3" />
              <text x={x0 + i * tw + tw / 2} y={42} textAnchor="middle" fontSize="11" fontWeight="800" fill={P.ink}>
                {P.short}
              </text>
              <text x={x0 + i * tw + tw / 2} y={98} textAnchor="middle" fontSize="50" fontWeight="800" fill={P.ink}>
                {d}
              </text>
            </g>
          );
        })}
        <text x={W / 2} y={160} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
          last digit {n % 10} · digits add to {ds.join(" + ")}
        </text>
        <text x={W / 2} y={200} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
          {active ? "Which of these split it?" : "These split it:"}
        </text>
      </svg>
      <div className="board-tools">
        {set.map((d, i) => {
          const on = (shown & (1 << i)) !== 0;
          return (
            <button
              key={d}
              className="pill-btn"
              aria-pressed={on}
              disabled={!active && !on}
              style={{ background: on ? SUN : "#fff", minWidth: 56 }}
              onClick={() => {
                if (!active) return;
                playTone("pop");
                setMask(mask ^ (1 << i));
              }}
            >
              {d}
            </button>
          );
        })}
        {active && (
          <button className="pill-btn go" onClick={() => submit(mask)}>
            Check ✓
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- prime tree ---------- */
function TreeBoard({ n, vals }: { n: number; vals: Vals }) {
  const { root, half } = buildTree(n, vals);
  // lay out by leaf count
  const leaves = (t: TreeNode): number => (t.kids ? leaves(t.kids[0]) + leaves(t.kids[1]) : 1);
  const depth = (t: TreeNode): number => (t.kids ? 1 + Math.max(depth(t.kids[0]), depth(t.kids[1])) : 0);
  const total = leaves(root);
  const levels = depth(root);
  const dy = Math.min(84, 280 / Math.max(levels, 1));
  const unit = Math.min(92, (W - 40) / total);
  const r = Math.min(26, unit * 0.36);
  const nodes: { x: number; y: number; t: TreeNode }[] = [];
  const edges: [number, number, number, number][] = [];
  const place = (t: TreeNode, left: number, level: number): number => {
    const width = leaves(t) * unit;
    const x = left + width / 2;
    const y = 46 + level * dy;
    nodes.push({ x, y, t });
    if (t.kids) {
      const lw = leaves(t.kids[0]) * unit;
      const xl = place(t.kids[0], left, level + 1);
      const xr = place(t.kids[1], left + lw, level + 1);
      edges.push([x, y, xl, y + dy], [x, y, xr, y + dy]);
    }
    return x;
  };
  place(root, (W - total * unit) / 2, 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A factor tree for ${n}`}>
      {edges.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      ))}
      {nodes.map(({ x, y, t }, i) => {
        const prime = isPrime(t.v);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={prime ? SUN : "#fff"} stroke={INK} strokeWidth={t.open ? 4 : 2.8} strokeDasharray={t.open ? "7 5" : undefined} />
            <text x={x} y={y + r * 0.3} textAnchor="middle" fontSize={r * 0.82} fontWeight="800" fill={INK}>
              {t.v}
            </text>
            {t.open && half !== null && (
              <text x={x} y={y + r + 22} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
                {half} × ?
              </text>
            )}
          </g>
        );
      })}
      <g>
        <circle cx={28} cy={H - 24} r={11} fill={SUN} stroke={INK} strokeWidth="2.5" />
        <text x={46} y={H - 18} fontSize="15" fontWeight="800" fill="#6d5a74">
          prime: cannot be split
        </text>
        <circle cx={258} cy={H - 24} r={11} fill="#fff" stroke={INK} strokeWidth="2.5" strokeDasharray="5 4" />
        <text x={276} y={H - 18} fontSize="15" fontWeight="800" fill="#6d5a74">
          split this one next
        </text>
      </g>
    </svg>
  );
}

/* ---------- the ladder (also called the cake method) ---------- */
function LadderBoard({ a, b, goal, vals, finished }: { a: number; b: number; goal: "gcf" | "shrink" | "lcm"; vals: Vals; finished: boolean }) {
  const lad = ladderRows(a, b, vals);
  const pendingF = vals[`f${lad.rows.length}`];
  const all = [...lad.rows, { f: pendingF ?? 0, a: lad.a, b: lad.b }];
  const rh = Math.min(64, 250 / all.length);
  const x = 210;
  const y0 = 46;
  const fs = Math.min(30, rh * 0.5);
  const leftHot = finished && goal !== "shrink";
  const bottomHot = finished && goal !== "gcf";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A division ladder for ${a} and ${b}`}>
      {goal === "shrink" && (
        <text x={W / 2} y={28} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
          top number on the left · bottom number on the right
        </text>
      )}
      {all.map((row, i) => {
        const y = y0 + i * rh;
        const last = i === all.length - 1;
        return (
          <g key={i}>
            {!last || row.f ? (
              <>
                {/* the L-shaped step */}
                <path d={`M ${x} ${y + 4} V ${y + rh - 6} H ${x + 230}`} fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={x - 40} cy={y + rh / 2 - 2} r={Math.min(24, rh * 0.38)} fill={leftHot ? SUN : "#fff"} stroke={INK} strokeWidth="3" />
                <text x={x - 40} y={y + rh / 2 + fs * 0.3} textAnchor="middle" fontSize={fs * 0.85} fontWeight="800" fill={INK}>
                  {row.f}
                </text>
              </>
            ) : null}
            {last && bottomHot && <rect x={x + 12} y={y + 2} width={210} height={rh - 12} rx={12} fill={SUN} opacity="0.55" />}
            <text x={x + 70} y={y + rh / 2 + fs * 0.3} textAnchor="middle" fontSize={fs} fontWeight="800" fill={INK}>
              {fmt(row.a)}
            </text>
            <text x={x + 170} y={y + rh / 2 + fs * 0.3} textAnchor="middle" fontSize={fs} fontWeight="800" fill={INK}>
              {fmt(row.b)}
            </text>
          </g>
        );
      })}
      <text x={W / 2} y={H - 18} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        {finished
          ? goal === "gcf"
            ? "left side = everything they share"
            : goal === "shrink"
            ? "bottom step = the shrunk fraction"
            : "left side × bottom step = smallest shared multiple"
          : "left: a number that splits both · next step down: what is left"}
      </text>
    </svg>
  );
}

export function FaBoard({ data, vals, index, step, submit }: BoardProps<FaData>) {
  const active = step?.kind === "board";
  if (data.t === "rect") return <RectBoard n={data.n} vals={vals} active={active} prime={false} submit={submit} />;
  if (data.t === "prime") return <RectBoard n={data.n} vals={vals} active={active} prime submit={submit} />;
  if (data.t === "rule") return <RuleBoard n={data.n} by={data.by} index={index} />;
  if (data.t === "split") return <SplitBoard n={data.n} set={data.set} active={active} submit={submit} />;
  if (data.t === "tree") return <TreeBoard n={data.n} vals={vals} />;
  // the ladder counts as finished once the "ladder is done" step has been tapped
  const lad = ladderRows(data.a, data.b, vals);
  const doneAt = lad.rows.length * 2 + 1;
  return <LadderBoard a={data.a} b={data.b} goal={data.goal} vals={vals} finished={gcd(lad.a, lad.b) === 1 && index >= doneAt} />;
}
