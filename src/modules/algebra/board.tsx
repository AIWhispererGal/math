import { useState, type ReactNode } from "react";
import type { BoardProps } from "../../kit/StepPlay";
import { playTone } from "../../shared/sound";
import { AhaBoard, GiftsBoard } from "./heap";
import { eq, side, trail, type AlData, type Op, type Sym } from "./problems";

const INK = "#241b2f";
const SUN = "#FFC857";
const CARD = "#E3B981"; // cardboard
const W = 560;
const H = 380;

/** A cardboard box. Closed it shows its name; open it shows what was inside. */
function Box({ x, y, s, label, open }: { x: number; y: number; s: number; label: string; open?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.12} fill={open ? "#fff7e8" : CARD} stroke={INK} strokeWidth="3" />
      {!open && <rect x={x + s * 0.42} y={y} width={s * 0.16} height={s} fill="#C99A5B" opacity="0.7" />}
      {!open && <path d={`M ${x} ${y + s * 0.3} H ${x + s}`} stroke={INK} strokeWidth="2" opacity="0.5" />}
      <text x={x + s / 2} y={y + s * 0.68} textAnchor="middle" fontSize={s * 0.5} fontWeight="800" fill={INK} fontStyle={label === "x" ? "italic" : undefined}>
        {label}
      </text>
    </g>
  );
}

/** One plate: boxes in a row, loose dots (or dark "missing dot" chips) stacked above them. */
function Plate({ cx, y, boxes, dots, sym, open, x }: { cx: number; y: number; boxes: number; dots: number; sym: Sym; open: boolean; x: number }) {
  const bs = Math.min(46, 200 / Math.max(boxes, 1) - 6);
  const bw = boxes * (bs + 6) - 6;
  const n = Math.abs(dots);
  const per = n > 12 ? 7 : n > 5 ? 5 : Math.max(n, 1);
  const rows = Math.ceil(n / per);
  const ds = Math.min(26, 190 / per);
  const dotsTop = y - (boxes ? bs + 12 : 4) - rows * ds;
  const items: ReactNode[] = [];
  for (let i = 0; i < boxes; i++) items.push(<Box key={`b${i}`} x={cx - bw / 2 + i * (bs + 6)} y={y - bs - 4} s={bs} label={open ? String(x) : sym} open={open} />);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / per);
    const inRow = Math.min(per, n - r * per);
    const px = cx - (inRow * ds) / 2 + (i % per) * ds + ds / 2;
    const py = dotsTop + r * ds + ds / 2;
    items.push(
      dots > 0 ? (
        <circle key={`d${i}`} cx={px} cy={py} r={ds * 0.4} fill={SUN} stroke={INK} strokeWidth="2.2" />
      ) : (
        <circle key={`d${i}`} cx={px} cy={py} r={ds * 0.4} fill={INK} stroke={INK} strokeWidth="2.2" />
      )
    );
  }
  return (
    <g>
      {items}
      {boxes === 0 && n === 0 && (
        <text x={cx} y={y - 20} textAnchor="middle" fontSize="18" fontWeight="800" fill="#b9a79a">
          empty
        </text>
      )}
      <path d={`M ${cx - 118} ${y} H ${cx + 118} l -14 14 H ${cx - 104} Z`} fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
}

function Scale({ a, b, c, d, sym, open, x, title, note }: { a: number; b: number; c: number; d: number; sym: Sym; open: boolean; x: number; title: string; note?: string }) {
  const y = 262;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A level scale. Left side: ${side(a, b, sym)}. Right side: ${side(c, d, sym)}.`}>
      <text x={W / 2} y={40} textAnchor="middle" fontSize="28" fontWeight="800" fill={INK}>
        {title}
      </text>
      <Plate cx={150} y={y} boxes={a} dots={b} sym={sym} open={open} x={x} />
      <Plate cx={410} y={y} boxes={c} dots={d} sym={sym} open={open} x={x} />
      {/* beam and stand */}
      <path d={`M 150 ${y + 14} V ${y + 34} H 410 V ${y + 14}`} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${W / 2} ${y + 34} l -22 42 h 44 Z`} fill="#F3E2C8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <text x={W / 2 + 36} y={y + 58} fontSize="15" fontWeight="800" fill="#047857">
        level
      </text>
      {note && (
        <text x={W / 2} y={H - 12} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
          {note}
        </text>
      )}
    </svg>
  );
}

function ScaleBoard({ data, vals, step, submit }: { data: Extract<AlData, { t: "scale" }>; vals: Record<string, number>; step: BoardProps<AlData>["step"]; submit: (v: number) => void }) {
  const [live, setLive] = useState(0);
  const [liveKey, setLiveKey] = useState<string | undefined>(undefined);
  const key = step?.kind === "board" ? step.key : undefined;
  // each move starts counting from zero
  const count = key === liveKey ? live : 0;
  const bx = vals.bx ?? (key === "bx" ? count : 0);
  const dt = vals.dt ?? (key === "dt" ? count : 0);
  const ad = vals.ad ?? (key === "ad" ? count : 0);
  const a = data.a - bx;
  const c = data.c - bx;
  const b = data.b - dt + ad;
  const d = data.d - dt + ad;
  const solved = vals.x !== undefined;
  const max = key === "bx" ? data.c : key === "dt" ? data.b : key === "ad" ? -data.b + 2 : 0;
  const label = key === "bx" ? "Take a box from each side" : key === "dt" ? "Take a dot from each side" : "Add a dot to each side";
  return (
    <div>
      <Scale
        a={a}
        b={b}
        c={c}
        d={d}
        sym={data.sym}
        open={solved}
        x={data.x}
        title={solved ? `${data.sym} = ${data.x}` : eq(a, b, c, d, data.sym)}
        note={solved ? "every box holds the same number" : b < 0 ? "dark chips are missing dots" : undefined}
      />
      {key && (
        <div className="board-tools">
          <button
            className="pill-btn"
            disabled={count >= max}
            onClick={() => {
              playTone("trade");
              setLiveKey(key);
              setLive(count + 1);
            }}
          >
            {label}
          </button>
          <button className="pill-btn go" onClick={() => submit(count)}>
            Done ✓
          </button>
        </div>
      )}
    </div>
  );
}

function AreaBoard({ k, n, x, solve, vals }: { k: number; n: number; x: number; solve: boolean; vals: Record<string, number> }) {
  const left = 104;
  const top = 96;
  const h = 200;
  const wx = 190;
  const wn = 170;
  const total = k * (x + n);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A block ${k} tall and x plus ${n} wide`}>
      <text x={left + (wx + wn) / 2} y={36} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        x + {n} wide{solve ? ` · ${total} dots in all` : ""}
      </text>
      <path d={`M ${left} 54 v -8 H ${left + wx + wn} v 8`} fill="none" stroke={INK} strokeWidth="2.5" />
      <text x={left + wx / 2} y={82} textAnchor="middle" fontSize="22" fontWeight="800" fontStyle="italic" fill={INK}>
        x
      </text>
      <text x={left + wx + wn / 2} y={82} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
        {n}
      </text>
      <text x={left - 16} y={top + h / 2 + 8} textAnchor="end" fontSize="26" fontWeight="800" fill={INK}>
        {k}
      </text>
      <rect x={left} y={top} width={wx} height={h} fill={CARD} stroke={INK} strokeWidth="3" />
      <rect x={left + wx} y={top} width={wn} height={h} fill="#FFE9B0" stroke={INK} strokeWidth="3" />
      {Array.from({ length: k - 1 }, (_, i) => (
        <line key={i} x1={left} x2={left + wx + wn} y1={top + ((i + 1) * h) / k} y2={top + ((i + 1) * h) / k} stroke={INK} strokeWidth="1.5" strokeDasharray="4 5" opacity="0.6" />
      ))}
      <text x={left + wx / 2} y={top + h / 2 + 10} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>
        {vals.x !== undefined ? `${k} × ${x}` : `${k}x`}
      </text>
      <text x={left + wx + wn / 2} y={top + h / 2 + 10} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>
        {vals.kn !== undefined ? k * n : `${k} × ${n}`}
      </text>
      <text x={left + (wx + wn) / 2} y={top + h + 46} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
        {vals.x !== undefined ? `x = ${x}` : vals.rest !== undefined ? `${k}x = ${total - k * n}` : vals.kn !== undefined ? `${k}x + ${k * n}${solve ? ` = ${total}` : ""}` : `${k}(x + ${n})${solve ? ` = ${total}` : ""}`}
      </text>
    </svg>
  );
}

/** The story as a little machine: forwards along the top, undone along the bottom. */
function BackBoard({ x, ops, vals }: { x: number; ops: Op[]; vals: Record<string, number> }) {
  const values = trail(x, ops);
  const n = values.length;
  const gap = (W - 80) / (n - 1);
  const X = (i: number) => 40 + i * gap;
  const yT = 130;
  const bw = Math.min(84, gap * 0.56);
  const undo: Record<Op["op"], string> = { "+": "−", "−": "+", "×": "÷", "÷": "×" };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A number machine and the same steps undone">
      <text x={W / 2} y={44} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
        forwards →
      </text>
      {values.map((v, i) => {
        // box i is known once the undo step that produces it has been answered
        const known = i === n - 1 || vals[`u${n - 2 - i}`] !== undefined;
        return (
          <g key={i}>
            {i < n - 1 && (
              <>
                <line x1={X(i) + bw / 2 + 4} x2={X(i + 1) - bw / 2 - 12} y1={yT} y2={yT} stroke={INK} strokeWidth="3" />
                <path d={`M ${X(i + 1) - bw / 2 - 4} ${yT} l -12 -7 v 14 Z`} fill={INK} />
                <text x={(X(i) + X(i + 1)) / 2} y={yT - 14} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
                  {ops[i].op} {ops[i].n}
                </text>
                {/* the undo arrow underneath */}
                <path
                  d={`M ${X(i + 1)} ${yT + 40} Q ${(X(i) + X(i + 1)) / 2} ${yT + 110} ${X(i)} ${yT + 40}`}
                  fill="none"
                  stroke="#DB2777"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={vals[`u${n - 2 - i}`] !== undefined ? undefined : "8 7"}
                />
                <path d={`M ${X(i)} ${yT + 36} l 12 4 l -6 11 Z`} fill="#DB2777" stroke="#DB2777" strokeWidth="2" strokeLinejoin="round" />
                <text x={(X(i) + X(i + 1)) / 2} y={yT + 108} textAnchor="middle" fontSize="20" fontWeight="800" fill="#9D174D">
                  {undo[ops[i].op]} {ops[i].n}
                </text>
              </>
            )}
            <rect x={X(i) - bw / 2} y={yT - 30} width={bw} height={60} rx={12} fill={i === 0 ? CARD : "#fff"} stroke={INK} strokeWidth="3" />
            <text x={X(i)} y={yT + 10} textAnchor="middle" fontSize="26" fontWeight="800" fill={known ? INK : "#b9a79a"}>
              {known ? v : "?"}
            </text>
          </g>
        );
      })}
      <text x={W / 2} y={H - 60} textAnchor="middle" fontSize="18" fontWeight="800" fill="#9D174D">
        ← backwards, doing the opposite
      </text>
    </svg>
  );
}

export function AlBoard({ data, vals, index, step, submit }: BoardProps<AlData>) {
  if (data.t === "aha") return <AhaBoard data={data} vals={vals} />;
  if (data.t === "gifts") return <GiftsBoard a={data.a} b={data.b} x={data.x} y={data.y} vals={vals} />;
  if (data.t === "peek") {
    const done = !data.name && index >= (data.boxes > 1 ? 2 : 1);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${data.boxes} boxes and ${data.dots} loose dots on a plate`}>
        <text x={W / 2} y={44} textAnchor="middle" fontSize="28" fontWeight="800" fill={INK}>
          {data.name && index < 1 ? "?" : side(data.boxes, data.dots, data.sym)}
        </text>
        <Plate cx={W / 2} y={270} boxes={data.boxes} dots={data.dots} sym={data.name && index < 1 ? "□" : data.sym} open={done || (data.name === true && index >= 2)} x={data.x} />
        <text x={W / 2} y={H - 40} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
          {data.name && index < 1 ? "every box hides the same number" : `${data.sym === "x" ? "x" : "each box"} holds ${data.x}`}
        </text>
      </svg>
    );
  }
  if (data.t === "scale") return <ScaleBoard data={data} vals={vals} step={step} submit={submit} />;
  if (data.t === "area") return <AreaBoard k={data.k} n={data.n} x={data.x} solve={data.solve} vals={vals} />;
  return <BackBoard x={data.x} ops={data.ops} vals={vals} />;
}
