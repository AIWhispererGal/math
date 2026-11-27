import { useState, type ReactNode } from "react";
import type { BoardProps } from "../../kit/StepPlay";
import { gcd } from "../../shared/places";
import { playTone } from "../../shared/sound";
import type { FrData } from "./problems";

const INK = "#241b2f";
const PINK = "#F9A8D4";
const BLUE = "#7DD3FC";
const BOTH = "#A78BFA";
const W = 560;
const H = 380;

/** A unit square cut into cols × rows. `fill` colors a cell or leaves it empty. */
function Sq({
  x,
  y,
  size,
  cols,
  rows,
  fill,
  solid = "cols",
  faintCols,
  children,
}: {
  x: number;
  y: number;
  size: number;
  cols: number;
  rows: number;
  fill: (c: number, r: number) => string | null;
  /** Which cuts are the fraction's own (solid). The other way is the extra slicing (dashed). */
  solid?: "cols" | "rows";
  /** Old cut lines to keep as faint marks after gluing. */
  faintCols?: number;
  children?: ReactNode;
}) {
  const cw = size / cols;
  const ch = size / rows;
  const cells: ReactNode[] = [];
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++) {
      const color = fill(c, r);
      if (color) cells.push(<rect key={`${c}-${r}`} x={x + c * cw} y={y + r * ch} width={cw} height={ch} fill={color} />);
    }
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} fill="#fff" />
      {cells}
      {faintCols &&
        Array.from({ length: faintCols - 1 }, (_, i) => (
          <line key={`f${i}`} x1={x + ((i + 1) * size) / faintCols} x2={x + ((i + 1) * size) / faintCols} y1={y} y2={y + size} stroke={INK} strokeWidth="1" strokeDasharray="2 5" opacity="0.45" />
        ))}
      {Array.from({ length: cols - 1 }, (_, i) => (
        <line
          key={`c${i}`}
          x1={x + (i + 1) * cw}
          x2={x + (i + 1) * cw}
          y1={y}
          y2={y + size}
          stroke={INK}
          strokeWidth={solid === "cols" ? 2.5 : 2}
          strokeDasharray={solid === "cols" ? undefined : "6 5"}
        />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <line
          key={`r${i}`}
          x1={x}
          x2={x + size}
          y1={y + (i + 1) * ch}
          y2={y + (i + 1) * ch}
          stroke={INK}
          strokeWidth={solid === "rows" ? 2.5 : 2}
          strokeDasharray={solid === "rows" ? undefined : "6 5"}
        />
      ))}
      {children}
      <rect x={x} y={y} width={size} height={size} fill="none" stroke={INK} strokeWidth="4" rx="3" />
    </g>
  );
}

/** A stacked fraction drawn in SVG, centered on x. */
function Fr({ x, y, n, d, size = 26, color = INK }: { x: number; y: number; n: number | string; d: number | string; size?: number; color?: string }) {
  const w = Math.max(String(n).length, String(d).length) * size * 0.62 + 8;
  return (
    <g fontWeight="800" fontSize={size} fill={color} textAnchor="middle">
      <text x={x} y={y}>
        {n}
      </text>
      <line x1={x - w / 2} x2={x + w / 2} y1={y + 7} y2={y + 7} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <text x={x} y={y + size + 7}>
        {d}
      </text>
    </g>
  );
}

const Op = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <text x={x} y={y} textAnchor="middle" fontSize="34" fontWeight="800" fill={INK}>
    {children}
  </text>
);

function Stepper({ label, value, min, max, onChange, done, onDone }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; done: string; onDone: () => void }) {
  const set = (v: number) => {
    playTone("pop");
    onChange(Math.max(min, Math.min(max, v)));
  };
  return (
    <div className="board-tools">
      <span className="stepper">
        <button onClick={() => set(value - 1)} disabled={value <= min} aria-label="One fewer">
          −
        </button>
        {label}: {value}
        <button onClick={() => set(value + 1)} disabled={value >= max} aria-label="One more">
          +
        </button>
      </span>
      <button className="pill-btn go" onClick={onDone}>
        {done} ✓
      </button>
    </div>
  );
}

export function FrBoard({ data, vals, index, step, submit }: BoardProps<FrData>) {
  const active = step?.kind === "board";
  const [live, setLive] = useState(data.t === "shrink" ? 2 : 1);

  if (data.t === "read") {
    const { n, d } = data;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A square cut into ${d} equal strips with ${n} shaded`}>
        <Sq x={90} y={50} size={280} cols={d} rows={1} fill={(c) => (c < n ? PINK : null)} />
        {index >= 1 ? <Fr x={465} y={170} n={n} d={d} size={44} /> : <Fr x={465} y={170} n="?" d="?" size={44} color="#c9b8a6" />}
      </svg>
    );
  }

  if (data.t === "equiv") {
    const { n, d, k } = data;
    const h = vals.h ?? live;
    return (
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n} of ${d} strips shaded, sliced across into ${h} rows`}>
          <Sq x={60} y={50} size={280} cols={d} rows={h} fill={(c) => (c < n ? PINK : null)} />
          <Fr x={410} y={140} n={n} d={d} size={36} />
          <Op x={458} y={166}>
            =
          </Op>
          <Fr x={510} y={140} n={index >= 2 ? n * k : "?"} d={d * h} size={36} />
          <text x={460} y={250} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
            {d} × {h} = {d * h} pieces
          </text>
        </svg>
        {active && <Stepper label="rows across" value={live} min={1} max={6} onChange={setLive} done="Done slicing" onDone={() => submit(live)} />}
      </div>
    );
  }

  if (data.t === "shrink") {
    // replay the glue steps that are finished
    let n = data.n;
    let d = data.d;
    let i = 0;
    while (vals[`g${i}`] !== undefined && vals[`a${i}`] !== undefined) {
      n /= vals[`g${i}`];
      d /= vals[`g${i}`];
      i++;
    }
    const pending = vals[`g${i}`]; // glued, but the new name is not written yet
    const g = pending ?? (active ? live : 1);
    const size = 300;
    const x = 50;
    const y = 44;
    const cw = size / d;
    const groups = Math.ceil(d / g);
    const fits = d % g === 0 && n % g === 0;
    const last = gcd(n, d) === 1;
    return (
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n} of ${d} strips shaded`}>
          {pending ? (
            <Sq x={x} y={y} size={size} cols={d / g} rows={1} fill={(c) => (c < n / g ? PINK : null)} faintCols={d} />
          ) : (
            <Sq x={x} y={y} size={size} cols={d} rows={1} fill={(c) => (c < n ? PINK : null)} faintCols={data.d}>
              {active &&
                g > 1 &&
                Array.from({ length: groups }, (_, k) => {
                  const start = k * g;
                  const width = Math.min(g, d - start);
                  const ok = width === g && (start + g <= n || start >= n);
                  return (
                    <rect
                      key={k}
                      x={x + start * cw + 3}
                      y={y + 3}
                      width={width * cw - 6}
                      height={size - 6}
                      rx={8}
                      fill="none"
                      stroke={ok ? "#059669" : "#DC2626"}
                      strokeWidth="5"
                      strokeDasharray={ok ? undefined : "8 6"}
                    />
                  );
                })}
            </Sq>
          )}
          <Fr x={455} y={130} n={pending ? "?" : n} d={pending ? "?" : d} size={44} color={pending ? "#c9b8a6" : INK} />
          <text x={455} y={250} textAnchor="middle" fontSize="17" fontWeight="800" fill={active && g > 1 ? (fits ? "#047857" : "#B91C1C") : "#6d5a74"}>
            {pending
              ? `glued in ${g}s`
              : active
              ? g < 2
                ? "pick a group size"
                : fits
                ? `groups of ${g} fit`
                : `groups of ${g} do not fit`
              : last
              ? "cannot shrink more"
              : ""}
          </text>
        </svg>
        {active && <Stepper label="strips in a group" value={live} min={1} max={Math.min(d, 9)} onChange={setLive} done="Glue" onDone={() => submit(live)} />}
      </div>
    );
  }

  if (data.t === "like") {
    const { n1, n2, d, op } = data;
    const r = op === "+" ? n1 + n2 : n1 - n2;
    const size = 140;
    const y = 80;
    const done = index >= 2;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n1} ${d}ths ${op === "+" ? "plus" : "minus"} ${n2} ${d}ths`}>
        <Sq x={20} y={y} size={size} cols={d} rows={1} fill={(c) => (c < n1 ? PINK : null)} />
        <Op x={185} y={y + size / 2 + 12}>
          {op === "+" ? "+" : "−"}
        </Op>
        <Sq x={210} y={y} size={size} cols={d} rows={1} fill={(c) => (c < n2 ? BLUE : null)} />
        <Op x={375} y={y + size / 2 + 12}>
          =
        </Op>
        <Sq
          x={400}
          y={y}
          size={size}
          cols={d}
          rows={1}
          fill={(c) => (index < 1 ? null : op === "+" ? (c < n1 ? PINK : c < r ? BLUE : null) : c < r ? PINK : c < n1 ? "#f3e8ee" : null)}
        />
        <Fr x={90} y={y + size + 44} n={n1} d={d} />
        <Fr x={280} y={y + size + 44} n={n2} d={d} />
        <Fr x={470} y={y + size + 44} n={done ? r : "?"} d={done ? d : "?"} color={done ? INK : "#c9b8a6"} />
      </svg>
    );
  }

  if (data.t === "cmp" || data.t === "unlike") {
    const { n1, d1, n2, d2 } = data;
    const rowsA = vals.ra ?? 1;
    const colsB = vals.rb ?? 1;
    const D = d1 * d2;
    const add = data.t === "unlike";
    const size = add ? 140 : 200;
    const xa = add ? 20 : 50;
    const xb = add ? 210 : 310;
    const y = add ? 80 : 50;
    const a = n1 * d2;
    const b = n2 * d1;
    const op = add ? data.op : "+";
    const r = op === "+" ? a + b : a - b;
    const summed = add && index >= 5;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n1}/${d1} and ${n2}/${d2} as sliced squares`}>
        <Sq x={xa} y={y} size={size} cols={d1} rows={rowsA} fill={(c) => (c < n1 ? PINK : null)} solid="cols" />
        <Sq x={xb} y={y} size={size} cols={colsB} rows={d2} fill={(_, rr) => (rr < n2 ? BLUE : null)} solid="rows" />
        {add ? (
          <>
            <Op x={185} y={y + size / 2 + 12}>
              {op === "+" ? "+" : "−"}
            </Op>
            <Op x={375} y={y + size / 2 + 12}>
              =
            </Op>
            <Sq
              x={400}
              y={y}
              size={size}
              cols={vals.rb === undefined ? 1 : d1}
              rows={vals.rb === undefined ? 1 : d2}
              solid="cols"
              fill={(c, rr) => {
                if (!summed) return null;
                const k = c * d2 + rr; // fill down each column, left to right
                return op === "+" ? (k < a ? PINK : k < r ? BLUE : null) : k < r ? PINK : k < a ? "#f3e8ee" : null;
              }}
            />
            <Fr x={470} y={y + size + 44} n={summed ? r : "?"} d={summed ? D : "?"} color={summed ? INK : "#c9b8a6"} />
          </>
        ) : (
          <text x={W / 2 + 2} y={y + size / 2 + 10} textAnchor="middle" fontSize="26" fontWeight="800" fill="#6d5a74">
            or
          </text>
        )}
        <Fr x={xa + size / 2 - (vals.ta !== undefined ? 34 : 0)} y={y + size + 44} n={n1} d={d1} />
        {vals.ta !== undefined && (
          <>
            <text x={xa + size / 2} y={y + size + 62} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
              =
            </text>
            <Fr x={xa + size / 2 + 38} y={y + size + 44} n={a} d={D} />
          </>
        )}
        <Fr x={xb + size / 2 - (vals.tb !== undefined ? 34 : 0)} y={y + size + 44} n={n2} d={d2} />
        {vals.tb !== undefined && (
          <>
            <text x={xb + size / 2} y={y + size + 62} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
              =
            </text>
            <Fr x={xb + size / 2 + 38} y={y + size + 44} n={b} d={D} />
          </>
        )}
      </svg>
    );
  }

  if (data.t === "mixed") {
    const { n, d } = data;
    const count = Math.ceil(n / d);
    const size = count > 2 ? 150 : 190;
    const gap = 26;
    const x0 = (W - (count * size + (count - 1) * gap)) / 2;
    const w = Math.floor(n / d);
    const showWholes = data.back ? true : index >= 2;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n} pieces of size one ${d}th, filling ${w} whole squares and ${n % d} more`}>
        {Array.from({ length: count }, (_, k) => (
          <g key={k}>
            <Sq x={x0 + k * (size + gap)} y={70} size={size} cols={d} rows={1} fill={(c) => (k * d + c < n ? PINK : null)} />
            {showWholes && k < w && (
              <text x={x0 + k * (size + gap) + size / 2} y={56} textAnchor="middle" fontSize="18" fontWeight="800" fill="#047857">
                1 whole
              </text>
            )}
          </g>
        ))}
        <text x={W / 2} y={70 + size + 54} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
          {n} shaded pieces · {d} fill one square
        </text>
      </svg>
    );
  }

  // times: n1/d1 OF n2/d2
  const { n1, d1, n2, d2 } = data;
  const rows = vals.rows ?? 1;
  const cut = vals.rows !== undefined;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n2} of ${d2} columns shaded, crossed by ${n1} of ${d1} rows`}>
      <Sq
        x={60}
        y={50}
        size={280}
        cols={d2}
        rows={rows}
        fill={(c, r) => {
          const pink = c < n2;
          const blue = cut && r < n1;
          return pink && blue ? BOTH : pink ? PINK : blue ? BLUE : null;
        }}
      />
      {[
        { color: PINK, text: `pink: ${n2}/${d2}`, show: true },
        { color: BLUE, text: `blue: ${n1}/${d1}`, show: cut },
        { color: BOTH, text: "both colors", show: cut },
      ]
        .filter((l) => l.show)
        .map((l, i) => (
          <g key={l.text}>
            <rect x={376} y={84 + i * 44} width={26} height={26} rx={6} fill={l.color} stroke={INK} strokeWidth="2.5" />
            <text x={412} y={104 + i * 44} fontSize="19" fontWeight="800" fill={INK}>
              {l.text}
            </text>
          </g>
        ))}
      {index >= 3 && <Fr x={455} y={262} n={n1 * n2} d={d1 * d2} size={40} />}
    </svg>
  );
}
