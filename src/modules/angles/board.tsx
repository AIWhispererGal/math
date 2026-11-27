import { useState, type ReactNode } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { playTone } from "../../shared/sound";
import type { AgData, TriMode } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;
const TONES = ["#FF7A59", "#FFC857", "#5EC2B7", "#A78BFA", "#F9A8D4"];
const rad = (d: number) => (d * Math.PI) / 180;
/** A point at `deg` degrees (counted the usual way, anticlockwise from the right) and distance r. */
const at = (cx: number, cy: number, r: number, deg: number) => ({ x: cx + r * Math.cos(rad(deg)), y: cy - r * Math.sin(rad(deg)) });

/** A filled slice of angle between two directions, with its label. */
function Slice({ cx, cy, r = 46, a0, a1, color, label, ghost }: { cx: number; cy: number; r?: number; a0: number; a1: number; color: string; label?: string; ghost?: boolean }) {
  const p0 = at(cx, cy, r, a0);
  const p1 = at(cx, cy, r, a1);
  const span = a1 - a0;
  const mid = at(cx, cy, r + (span < 40 ? 30 : 22), (a0 + a1) / 2);
  const d = span >= 359.9 ? `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z` : `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 0 ${p1.x} ${p1.y} Z`;
  return (
    <g>
      <path d={d} fill={color} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" opacity={ghost ? 0.45 : 1} />
      {label && (
        <g>
          <rect x={mid.x - 24} y={mid.y - 14} width={48} height={26} rx={9} fill="#fff" stroke={INK} strokeWidth="2" />
          <text x={mid.x} y={mid.y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={label === "?" ? "#B45309" : INK}>
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

const Ray = ({ cx, cy, deg, len = 150, both }: { cx: number; cy: number; deg: number; len?: number; both?: boolean }) => {
  const p = at(cx, cy, len, deg);
  const q = both ? at(cx, cy, len, deg + 180) : { x: cx, y: cy };
  return <line x1={q.x} y1={q.y} x2={p.x} y2={p.y} stroke={INK} strokeWidth="4" strokeLinecap="round" />;
};

const Frame = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
    {children}
  </svg>
);

/* ---------- a turning arm ---------- */
function Turn({ deg, showDeg }: { deg: number; showDeg: boolean }) {
  const cx = W / 2;
  const cy = 200;
  return (
    <Frame label={`An arm turned ${deg} degrees`}>
      <circle cx={cx} cy={cy} r={150} fill="none" stroke="#cdbcae" strokeWidth="2" strokeDasharray="3 7" />
      {[90, 180, 270].map((q) => {
        const p = at(cx, cy, 150, q);
        const o = at(cx, cy, 170, q);
        return (
          <g key={q}>
            <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#cdbcae" strokeWidth="2" strokeDasharray="5 6" />
            <text x={o.x} y={o.y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#8a7a86">
              {q === 90 ? "¼" : q === 180 ? "½" : "¾"}
            </text>
          </g>
        );
      })}
      {deg > 0 && <Slice cx={cx} cy={cy} r={64} a0={0} a1={deg} color={TONES[1]} label={showDeg ? `${deg}°` : undefined} />}
      {deg === 90 && <rect x={cx} y={cy - 22} width={22} height={22} fill="none" stroke={INK} strokeWidth="2.5" />}
      <Ray cx={cx} cy={cy} deg={0} />
      <g style={{ transform: `rotate(${-deg}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: "transform 250ms ease-out" }}>
        <line x1={cx} y1={cy} x2={cx + 150} y2={cy} stroke="#DB2777" strokeWidth="6" strokeLinecap="round" />
        <circle cx={cx + 150} cy={cy} r={9} fill="#DB2777" stroke={INK} strokeWidth="2.5" />
      </g>
      <circle cx={cx} cy={cy} r={7} fill={INK} />
    </Frame>
  );
}

function TurnSet({ submit }: { submit: (v: number) => void }) {
  const [deg, setDeg] = useState(0);
  const move = (d: number) => {
    playTone("pop");
    setDeg((v) => Math.max(0, Math.min(360, v + d)));
  };
  return (
    <div>
      <Turn deg={deg} showDeg={false} />
      <div className="board-tools">
        <span className="stepper">
          <button onClick={() => move(-15)} disabled={deg <= 0} aria-label="Turn back a bit">
            ↻
          </button>
          turn
          <button onClick={() => move(15)} disabled={deg >= 360} aria-label="Turn a bit more">
            ↺
          </button>
        </span>
        <button className="pill-btn go" onClick={() => submit(deg)}>
          That far ✓
        </button>
      </div>
    </div>
  );
}

/* ---------- rays from one point: on a line, or all the way round ---------- */
function Fan({ parts, total, known }: { parts: number[]; total: number; known: boolean }) {
  const cx = W / 2;
  const cy = total === 180 ? 280 : 196;
  let a = 0;
  const cuts = parts.map((p) => {
    const from = a;
    a += p;
    return { from, to: a };
  });
  return (
    <Frame label={`Angles that add up to ${total} degrees`}>
      {cuts.map((c, i) => (
        <Slice key={i} cx={cx} cy={cy} r={total === 180 ? 70 : 60} a0={c.from} a1={c.to} color={TONES[i % TONES.length]} label={i === parts.length - 1 && !known ? "?" : `${parts[i]}°`} />
      ))}
      {total === 180 ? <Ray cx={cx} cy={cy} deg={0} len={230} both /> : <Ray cx={cx} cy={cy} deg={0} len={160} />}
      {cuts.slice(0, -1).map((c, i) => (
        <Ray key={i} cx={cx} cy={cy} deg={c.to} len={total === 180 ? 190 : 160} />
      ))}
      <circle cx={cx} cy={cy} r={6} fill={INK} />
      <text x={W / 2} y={34} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
        {total === 180 ? "a straight line is a half turn: 180°" : "all the way round is a full turn: 360°"}
      </text>
    </Frame>
  );
}

/* ---------- two crossing lines ---------- */
function Cross({ a, vals, want }: { a: number; vals: Vals; want: "next" | "across" | "both" }) {
  const cx = W / 2;
  const cy = 196;
  const next = vals.n !== undefined ? `${180 - a}°` : want === "across" ? undefined : "?";
  const across = vals.x !== undefined ? `${a}°` : want === "next" ? undefined : "?";
  return (
    <Frame label="Two lines crossing">
      <Slice cx={cx} cy={cy} r={60} a0={0} a1={a} color={TONES[1]} label={`${a}°`} />
      {next && <Slice cx={cx} cy={cy} r={60} a0={a} a1={180} color={TONES[2]} label={next} />}
      {across && <Slice cx={cx} cy={cy} r={60} a0={180} a1={180 + a} color={TONES[1]} label={across} />}
      <Ray cx={cx} cy={cy} deg={0} len={230} both />
      <Ray cx={cx} cy={cy} deg={a} len={180} both />
      <circle cx={cx} cy={cy} r={6} fill={INK} />
    </Frame>
  );
}

/* ---------- a line across two parallel lines ---------- */
function Parallel({ a, given, want, vals }: { a: number; given: number; want: number; vals: Vals }) {
  const y1 = 120;
  const y2 = 268;
  // the crossing line passes through both; shift x so the picture stays centered
  const dx = (y2 - y1) / Math.tan(rad(a));
  const x1 = W / 2 + dx / 2;
  const x2 = W / 2 - dx / 2;
  const v = (spot: number) => (spot % 2 === 0 ? a : 180 - a);
  const edges = [0, a, 180, 180 + a, 360];
  const mark = (cx: number, cy: number, spot: number, label: string, color: string) => <Slice cx={cx} cy={cy} r={48} a0={edges[spot]} a1={edges[spot + 1]} color={color} label={label} />;
  const e1 = at(x1, y1, 120, a);
  const e2 = at(x2, y2, 120, a + 180);
  return (
    <Frame label="A line crossing two parallel lines">
      {mark(x1, y1, given, `${v(given)}°`, TONES[1])}
      {mark(x2, y2, want, vals.x !== undefined ? `${v(want)}°` : "?", v(want) === v(given) ? TONES[1] : TONES[2])}
      {[y1, y2].map((y) => (
        <g key={y}>
          <line x1={40} x2={W - 40} y1={y} y2={y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d={`M ${W - 96} ${y - 8} l 10 8 l -10 8`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <line x1={e1.x} y1={e1.y} x2={e2.x} y2={e2.y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <text x={W / 2} y={H - 20} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74" stroke="#fffdf8" strokeWidth="7" paintOrder="stroke" strokeLinejoin="round">
        the arrows mean the two lines are parallel
      </text>
    </Frame>
  );
}

/* ---------- triangles ---------- */
function Triangle({ angles, mode, hide, vals, index }: { angles: [number, number, number]; mode: TriMode; hide: number; vals: Vals; index: number }) {
  const [A, B, C] = angles;
  // put the base flat, then scale the whole thing to fit
  const raw = { ax: 0, ay: 0, bx: 1, by: 0, cx: 0, cy: 0 };
  const ac = Math.sin(rad(B)) / Math.sin(rad(C));
  raw.cx = ac * Math.cos(rad(A));
  raw.cy = ac * Math.sin(rad(A));
  const minX = Math.min(0, raw.cx);
  const maxX = Math.max(1, raw.cx);
  const tear = mode === "tear" && index >= 1;
  const boxW = 330;
  const boxH = tear ? 150 : mode === "vert" ? 190 : 230;
  const s = Math.min(boxW / (maxX - minX), boxH / raw.cy);
  const ox = (W - (maxX - minX) * s) / 2 - minX * s - (mode === "ext" ? 30 : 0);
  const oy = tear ? 200 : mode === "vert" ? 322 : 316;
  const P = [
    { x: ox, y: oy },
    { x: ox + s, y: oy },
    { x: ox + raw.cx * s, y: oy - raw.cy * s },
  ];
  // the two directions that bound each corner, anticlockwise
  const span: [number, number][] = [
    [0, A],
    [180 - B, 180],
    [180 + A, 360 - B],
  ];
  const done = vals.x !== undefined;
  const label = (i: number): string | undefined => {
    if (mode === "tear") return `${angles[i]}°`;
    if (mode === "iso-apex") return i === 2 ? `${C}°` : done ? `${angles[i]}°` : "?";
    if (mode === "iso-base") return i === 0 ? `${A}°` : i === 1 ? (vals.two !== undefined ? `${B}°` : "?") : done ? `${C}°` : "?";
    if (mode === "right") return i === 1 ? undefined : i === 0 ? `${A}°` : done ? `${C}°` : "?";
    if (mode === "ext") return i === 1 ? (vals.in !== undefined ? `${B}°` : "?") : `${angles[i]}°`;
    if (mode === "vert") return i === 0 ? `${A}°` : i === 2 ? (vals.top !== undefined ? `${C}°` : "?") : done ? `${B}°` : "?";
    return i === hide ? (done ? `${angles[i]}°` : "?") : `${angles[i]}°`;
  };
  const r = Math.min(40, s * 0.22);
  const tick = (p: { x: number; y: number }, q: { x: number; y: number }) => {
    const mx = (p.x + q.x) / 2;
    const my = (p.y + q.y) / 2;
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const nx = ((q.y - p.y) / len) * 9;
    const ny = (-(q.x - p.x) / len) * 9;
    return <line x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />;
  };
  return (
    <Frame label="A triangle with its corner angles">
      {/* extra lines for the chase problems */}
      {mode === "ext" && (
        <>
          <line x1={P[1].x} y1={P[1].y} x2={P[1].x + 120} y2={P[1].y} stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <Slice cx={P[1].x} cy={P[1].y} r={r} a0={0} a1={180 - B} color={TONES[3]} label={done ? `${180 - B}°` : "?"} />
        </>
      )}
      {mode === "vert" && (
        <>
          <Slice cx={P[2].x} cy={P[2].y} r={r} a0={A} a1={180 - B} color={TONES[1]} label={`${C}°`} />
          <Ray cx={P[2].x} cy={P[2].y} deg={A} len={80} />
          <Ray cx={P[2].x} cy={P[2].y} deg={180 - B} len={80} />
        </>
      )}
      {P.map((p, i) => {
        const l = label(i);
        return l ? <Slice key={i} cx={p.x} cy={p.y} r={r} a0={span[i][0]} a1={span[i][1]} color={TONES[i === 2 && mode === "vert" ? 1 : i]} label={l} /> : null;
      })}
      {mode === "right" && <rect x={P[1].x - 20} y={P[1].y - 20} width={20} height={20} fill="#fff" stroke={INK} strokeWidth="2.5" />}
      <path d={`M ${P[0].x} ${P[0].y} L ${P[1].x} ${P[1].y} L ${P[2].x} ${P[2].y} Z`} fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      {(mode === "iso-apex" || mode === "iso-base") && (
        <>
          {tick(P[0], P[2])}
          {tick(P[1], P[2])}
        </>
      )}
      {/* the three torn corners, pushed together on a straight line */}
      {tear && (
        <g>
          <line x1={W / 2 - 150} x2={W / 2 + 150} y1={330} y2={330} stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <Slice cx={W / 2} cy={330} r={62} a0={0} a1={A} color={TONES[0]} label={`${A}°`} />
          <Slice cx={W / 2} cy={330} r={62} a0={A} a1={A + C} color={TONES[2]} label={`${C}°`} />
          <Slice cx={W / 2} cy={330} r={62} a0={A + C} a1={180} color={TONES[1]} label={`${B}°`} />
          <circle cx={W / 2} cy={330} r={5} fill={INK} />
        </g>
      )}
    </Frame>
  );
}

export function AgBoard({ data, vals, index, step, submit }: BoardProps<AgData>) {
  if (data.t === "turn") {
    if (data.mode === "set" && step?.kind === "board") return <TurnSet submit={submit} />;
    return <Turn deg={data.deg} showDeg={data.mode === "read" || index >= 2} />;
  }
  if (data.t === "line") return <Fan parts={data.parts} total={180} known={vals.x !== undefined} />;
  if (data.t === "point") return <Fan parts={data.parts} total={360} known={vals.x !== undefined} />;
  if (data.t === "cross") return <Cross a={data.a} vals={vals} want={data.want} />;
  if (data.t === "par") return <Parallel a={data.a} given={data.given} want={data.want} vals={vals} />;
  return <Triangle angles={data.angles} mode={data.mode} hide={data.hide} vals={vals} index={index} />;
}
