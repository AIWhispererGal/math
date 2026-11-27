import { useState } from "react";
import type { BoardProps } from "../../kit/StepPlay";
import { PLACES } from "../../shared/places";
import { playTone } from "../../shared/sound";
import { WAY, type FactsData } from "./problems";

const INK = "#241b2f";
const A = "#FF7A59"; // first chunk
const B = "#FFC857"; // second chunk
const C = "#5EC2B7"; // third chunk
const W = 520;
const H = 440;

type Tone = "a" | "b" | "c" | "ghost" | "gone";
type Scene = {
  rows: number;
  cols: number;
  tone: (r: number) => Tone;
  /** Solid divider lines drawn after these row counts. */
  bars: number[];
  /** Labels on the left: rows [from, to) and their text. */
  tags: { from: number; to: number; text: string; color: string }[];
  /** When true, the picture is shown turned on its side. */
  turned?: boolean;
};

const FILL: Record<Tone, string> = { a: A, b: B, c: C, ghost: "#fff", gone: "#fff" };

function sceneFor(d: FactsData, way: number | undefined, k: number | undefined, index: number): Scene {
  // "pick your shortcut" becomes one of the other pictures once a way is chosen
  if (d.t === "pick") {
    if (way === WAY.half) return sceneFor({ t: "half", n: d.b }, way, k, index - 1);
    if (way === WAY.dbl) return sceneFor({ t: "dbl", k: d.a as 4 | 8, n: d.b }, way, k, index - 1);
    if (way === WAY.nine) return sceneFor({ t: "nine", n: d.b }, way, k, index - 1);
    if (way === WAY.cut) return sceneFor({ t: "cut", a: d.a, b: d.b }, way, k, index - 1);
    return { rows: d.a, cols: d.b, tone: () => "a", bars: [], tags: [{ from: 0, to: d.a, text: `${d.a} rows`, color: A }] };
  }
  if (d.t === "spin") {
    return {
      rows: d.rows,
      cols: d.cols,
      tone: () => "a",
      bars: [],
      turned: index >= 1,
      tags: [],
    };
  }
  if (d.t === "half") {
    const cut = index >= 1 && !d.whole;
    return {
      rows: 10,
      cols: d.n,
      tone: (r) => (cut && r >= 5 ? "ghost" : "a"),
      bars: cut ? [5] : [],
      tags: cut
        ? [
            { from: 0, to: 5, text: "5 rows", color: A },
            { from: 5, to: 10, text: "other half", color: "#b9a79a" },
          ]
        : [{ from: 0, to: 10, text: "10 rows", color: A }],
    };
  }
  if (d.t === "dbl") {
    const lit = Math.min(d.k, 2 << Math.min(index, 2)); // 2, then 4, then 8 rows lit
    return {
      rows: d.k,
      cols: d.n,
      tone: (r) => (r >= lit ? "ghost" : r < 2 ? "a" : r < 4 ? "b" : "c"),
      bars: [2, 4].filter((x) => x < d.k),
      tags: [
        { from: 0, to: 2, text: "2 rows", color: A },
        ...(d.k >= 4 ? [{ from: 2, to: 4, text: "2 more", color: lit >= 4 ? "#d99a12" : "#b9a79a" }] : []),
        ...(d.k >= 8 ? [{ from: 4, to: 8, text: "4 more", color: lit >= 8 ? "#2f9c90" : "#b9a79a" }] : []),
      ],
    };
  }
  if (d.t === "nine") {
    const gone = index >= 1;
    return {
      rows: 10,
      cols: d.n,
      tone: (r) => (r === 9 ? (gone ? "gone" : "b") : "a"),
      bars: [9],
      tags: [
        { from: 0, to: 9, text: "9 rows", color: A },
        { from: 9, to: 10, text: gone ? "taken away" : "1 extra", color: "#d99a12" },
      ],
    };
  }
  if (d.t === "cut") {
    if (k === undefined) return { rows: d.a, cols: d.b, tone: () => "a", bars: [], tags: [{ from: 0, to: d.a, text: `${d.a} rows`, color: A }] };
    return {
      rows: d.a,
      cols: d.b,
      tone: (r) => (r < k ? "a" : "b"),
      bars: [k],
      tags: [
        { from: 0, to: k, text: `${k} × ${d.b}`, color: A },
        { from: k, to: d.a, text: `${d.a - k} × ${d.b}`, color: "#d99a12" },
      ],
    };
  }
  return { rows: 1, cols: 1, tone: () => "a", bars: [], tags: [] };
}

export function FactsBoard({ data, vals, index, step, submit }: BoardProps<FactsData>) {
  if (data.t === "area") return <AreaBoard a={data.a} b={data.b} index={index} />;
  if (data.t === "halve") return <HalveBoard a={data.a} b={data.b} times={data.times} index={index} />;
  return <DotBoard data={data} vals={vals} index={index} cutting={step?.kind === "board"} submit={submit} />;
}

function DotBoard({
  data,
  vals,
  index,
  cutting,
  submit,
}: {
  data: FactsData;
  vals: Record<string, number>;
  index: number;
  cutting: boolean;
  submit: (v: number) => void;
}) {
  const [sel, setSel] = useState<number | null>(null);
  const sc = sceneFor(data, vals.way, vals.k, index);
  const { rows, cols } = sc;
  // When turned, rows and columns swap places on screen.
  const vr = sc.turned ? cols : rows;
  const vc = sc.turned ? rows : cols;
  const left = 118;
  const s = Math.min(46, (W - left - 24) / Math.max(vc, 4), (H - 70) / Math.max(vr, 4));
  const x0 = left + (W - left - 24 - vc * s) / 2 + s / 2;
  const y0 = 48 + (H - 70 - vr * s) / 2 + s / 2;
  const r = s * 0.36;
  const rowY = (i: number) => y0 + i * s;
  const barY = (after: number) => y0 + after * s - s / 2;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${vr} rows of ${vc} dots`}>
        <text x={x0 - s / 2 + (vc * s) / 2} y={28} textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>
          {vc} in each row
        </text>
        {/* dots */}
        {Array.from({ length: rows * cols }, (_, i) => {
          const rr = Math.floor(i / cols);
          const cc = i % cols;
          const tone = sc.tone(rr);
          const px = sc.turned ? x0 + rr * s : x0 + cc * s;
          const py = sc.turned ? y0 + cc * s : y0 + rr * s;
          return (
            <g key={i} style={{ transform: `translate(${px}px, ${py}px)`, transition: "transform 600ms cubic-bezier(.3,.9,.3,1)" }}>
              <circle
                r={r}
                fill={FILL[tone]}
                stroke={tone === "ghost" || tone === "gone" ? "#cdbcae" : INK}
                strokeWidth={tone === "ghost" || tone === "gone" ? 1.6 : 2.2}
                strokeDasharray={tone === "ghost" || tone === "gone" ? "3 3" : undefined}
                style={{ transition: "fill 300ms" }}
              />
              {tone === "gone" && <path d={`M ${-r * 0.6} ${-r * 0.6} L ${r * 0.6} ${r * 0.6} M ${r * 0.6} ${-r * 0.6} L ${-r * 0.6} ${r * 0.6}`} stroke="#cdbcae" strokeWidth="2" strokeLinecap="round" />}
            </g>
          );
        })}
        {/* chunk dividers */}
        {sc.bars.map((b) => (
          <line key={b} x1={x0 - s / 2 - 6} x2={x0 - s / 2 + vc * s + 6} y1={barY(b)} y2={barY(b)} stroke={INK} strokeWidth="3" strokeDasharray="8 6" strokeLinecap="round" />
        ))}
        {/* row labels with a bracket */}
        {!sc.turned &&
          sc.tags.map((t) => {
            const ya = rowY(t.from) - s / 2 + 4;
            const yb = rowY(t.to - 1) + s / 2 - 4;
            const bx = x0 - s / 2 - 12;
            return (
              <g key={`${t.from}-${t.text}`}>
                <path d={`M ${bx} ${ya} h -8 V ${yb} h 8`} fill="none" stroke={t.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <text x={bx - 14} y={(ya + yb) / 2 + 5} textAnchor="end" fontSize="16" fontWeight="800" fill={INK}>
                  {t.text}
                </text>
              </g>
            );
          })}
        {sc.turned && (
          <text x={x0 - s / 2 - 14} y={y0 + ((vr - 1) * s) / 2 + 5} textAnchor="end" fontSize="16" fontWeight="800" fill={INK}>
            {vr} rows
          </text>
        )}
        {/* tap targets for cutting between rows */}
        {cutting &&
          Array.from({ length: rows - 1 }, (_, i) => {
            const after = i + 1;
            const on = sel === after;
            return (
              <g
                key={after}
                role="button"
                tabIndex={0}
                aria-label={`Cut after row ${after}`}
                aria-pressed={on}
                style={{ cursor: "pointer" }}
                onClick={() => {
                  playTone("pop");
                  setSel(after);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSel(after);
                  }
                }}
              >
                <rect x={x0 - s / 2 - 8} y={barY(after) - s / 2 + 2} width={vc * s + 62} height={s - 4} fill="transparent" />
                <line
                  x1={x0 - s / 2 - 6}
                  x2={x0 - s / 2 + vc * s + 6}
                  y1={barY(after)}
                  y2={barY(after)}
                  stroke={on ? INK : "#cdbcae"}
                  strokeWidth={on ? 3.5 : 1.6}
                  strokeDasharray={on ? "8 6" : "2 6"}
                  strokeLinecap="round"
                />
                <circle cx={x0 - s / 2 + vc * s + 28} cy={barY(after)} r={Math.min(13, s * 0.32)} fill={on ? "#FFC857" : "#fff"} stroke={INK} strokeWidth="2" />
                <text x={x0 - s / 2 + vc * s + 28} y={barY(after) + 4.5} textAnchor="middle" fontSize={Math.min(13, s * 0.34)} fontWeight="800" fill={INK}>
                  ✂
                </text>
              </g>
            );
          })}
      </svg>
      {cutting && (
        <div className="board-tools">
          <span>{sel ? `Cut: ${sel} ${sel === 1 ? "row" : "rows"} and ${rows - sel} ${rows - sel === 1 ? "row" : "rows"}` : "No cut yet"}</span>
          <button className="pill-btn go" disabled={!sel} onClick={() => sel && submit(sel)}>
            Cut here ✓
          </button>
        </div>
      )}
    </div>
  );
}

/** a × (tens + ones) as a rectangle. Green is the tens part, orange the ones part. */
function AreaBoard({ a, b, index }: { a: number; b: number; index: number }) {
  const tens = Math.floor(b / 10) * 10;
  const ones = b % 10;
  const T = PLACES[1];
  const O = PLACES[0];
  const x = 96;
  const y = 90;
  const h = 230;
  const wT = 250;
  const wO = 110;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A block ${a} tall and ${b} wide, split into ${tens} and ${ones}`}>
      <text x={x + (wT + wO) / 2} y={36} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {b} wide
      </text>
      <path d={`M ${x} 52 v -8 H ${x + wT + wO} v 8`} fill="none" stroke={INK} strokeWidth="2.5" />
      <text x={x + wT / 2} y={78} textAnchor="middle" fontSize="20" fontWeight="800" fill={T.ink}>
        {tens}
      </text>
      <text x={x + wT + wO / 2} y={78} textAnchor="middle" fontSize="20" fontWeight="800" fill={O.ink}>
        {ones}
      </text>
      <text x={x - 16} y={y + h / 2 + 8} textAnchor="end" fontSize="24" fontWeight="800" fill={INK}>
        {a}
      </text>
      <rect x={x} y={y} width={wT} height={h} fill={T.soft} stroke={INK} strokeWidth="3" />
      <rect x={x + wT} y={y} width={wO} height={h} fill={O.soft} stroke={INK} strokeWidth="3" />
      <text x={x + wT / 2} y={y + h / 2 - 8} textAnchor="middle" fontSize="20" fontWeight="800" fill={T.ink}>
        {a} × {tens}
      </text>
      <text x={x + wT / 2} y={y + h / 2 + 28} textAnchor="middle" fontSize="32" fontWeight="800" fill={T.ink}>
        {index >= 1 ? a * tens : "?"}
      </text>
      <text x={x + wT + wO / 2} y={y + h / 2 - 8} textAnchor="middle" fontSize="20" fontWeight="800" fill={O.ink}>
        {a} × {ones}
      </text>
      <text x={x + wT + wO / 2} y={y + h / 2 + 28} textAnchor="middle" fontSize="32" fontWeight="800" fill={O.ink}>
        {index >= 2 ? a * ones : "?"}
      </text>
      <text x={x + (wT + wO) / 2} y={y + h + 50} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
        {index >= 2 ? `${a * tens} + ${a * ones} = ${index >= 3 ? a * b : "?"}` : `${a} × ${b} = ${a} × ${tens} + ${a} × ${ones}`}
      </text>
    </svg>
  );
}

/** Cut a block in half and slide one half beside the other: half as tall, twice as wide. */
function HalveBoard({ a, b, times, index }: { a: number; b: number; times: 1 | 2; index: number }) {
  // which halving round we are in (each round is two questions)
  const round = Math.min(times - 1, Math.floor(index / 2));
  const x = a / 2 ** round;
  const y = b * 2 ** round;
  const inRound = index - round * 2; // 0: nothing answered, 1: half known, 2+: double known
  const slid = inRound >= 2;
  const finished = index >= times * 2 + 1;
  const bw = 110;
  const bh = 220;
  const ox = 70;
  const oy = 110;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A block ${x} tall and ${y} wide, cut in half and rearranged`}>
      <text x={W / 2} y={40} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {times === 2 && round === 1 ? `Again: ${x} × ${y}` : `${x} × ${y}`}
        {slid ? ` = ${x / 2} × ${y * 2}` : ""}
        {finished ? ` = ${a * b}` : ""}
      </text>
      {/* top half stays */}
      <rect x={ox} y={oy} width={bw} height={bh / 2} fill={A} stroke={INK} strokeWidth="3" />
      {/* bottom half slides to the right of the top half */}
      <g style={{ transform: slid ? `translate(${bw}px, ${-bh / 2}px)` : "translate(0px, 0px)", transition: "transform 700ms cubic-bezier(.3,.9,.3,1)" }}>
        <rect x={ox} y={oy + bh / 2} width={bw} height={bh / 2} fill={B} stroke={INK} strokeWidth="3" />
      </g>
      {!slid && <line x1={ox - 10} x2={ox + bw + 10} y1={oy + bh / 2} y2={oy + bh / 2} stroke={INK} strokeWidth="3" strokeDasharray="8 6" />}
      {/* labels */}
      <text x={ox - 22} y={slid ? oy + bh / 4 + 7 : oy + bh / 2 + 7} textAnchor="end" fontSize="22" fontWeight="800" fill={INK}>
        {slid ? x / 2 : x}
      </text>
      <text x={slid ? ox + bw : ox + bw / 2} y={oy - 14} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
        {slid ? y * 2 : y}
      </text>
      {!slid && inRound >= 1 && (
        <>
          <text x={ox + bw + 16} y={oy + bh / 4 + 6} fontSize="17" fontWeight="800" fill={INK}>
            {x / 2} tall
          </text>
          <text x={ox + bw + 16} y={oy + (bh * 3) / 4 + 6} fontSize="17" fontWeight="800" fill={INK}>
            {x / 2} tall
          </text>
        </>
      )}
      {slid && (
        <>
          <text x={ox + bw / 2} y={oy + bh / 4 + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>
            {y}
          </text>
          <text x={ox + bw * 1.5} y={oy + bh / 4 + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>
            {y}
          </text>
        </>
      )}
      <text x={W - 24} y={H - 24} textAnchor="end" fontSize="16" fontWeight="800" fill="#6d5a74">
        Same block. Same number of squares.
      </text>
    </svg>
  );
}
