import { useState, type ReactNode } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";
import { playTone } from "../../shared/sound";
import { f4, inner, outer, times314, type PiData } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;
const TEAL = "#0F9B8E";
const CORAL = "#FF7A59";
const SUN = "#FFC857";
const rad = (d: number) => (d * Math.PI) / 180;
const at = (cx: number, cy: number, r: number, deg: number) => ({ x: cx + r * Math.cos(rad(deg)), y: cy - r * Math.sin(rad(deg)) });
const poly = (cx: number, cy: number, r: number, n: number, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const p = at(cx, cy, r, turn + (360 * i) / n);
    return `${p.x},${p.y}`;
  }).join(" ");

const Frame = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
    {children}
  </svg>
);

/* ---------- lay strings as long as the circle is wide around its edge ---------- */
function Wrap({ d, laid, done }: { d: number; laid: number; done: boolean }) {
  const cx = 200;
  const cy = 196;
  const R = d <= 4 ? 70 : d <= 10 ? 100 : 128;
  const each = 360 / Math.PI; // the angle one "across" covers on the edge: about 114.6°
  const arc = (k: number) => {
    const a0 = k * each + 1.5;
    const a1 = (k + 1) * each - 1.5;
    const p0 = at(cx, cy, R, a0);
    const p1 = at(cx, cy, R, a1);
    return `M ${p0.x} ${p0.y} A ${R} ${R} 0 0 0 ${p1.x} ${p1.y}`;
  };
  const g0 = at(cx, cy, R, 3 * each);
  const g1 = at(cx, cy, R, 360);
  return (
    <Frame label={`A circle with ${laid} strings laid around its edge`}>
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#cdbcae" strokeWidth="5" />
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <text x={cx} y={cy - 12} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        {fmt(d)} across
      </text>
      {Array.from({ length: laid }, (_, k) => (
        <path key={k} d={arc(k)} fill="none" stroke={[CORAL, TEAL, "#7C3AED"][k]} strokeWidth="11" strokeLinecap="round" />
      ))}
      {laid >= 3 && <path d={`M ${g0.x} ${g0.y} A ${R} ${R} 0 0 0 ${g1.x} ${g1.y}`} fill="none" stroke="#B45309" strokeWidth="5" strokeDasharray="3 6" />}
      {[0, 1, 2].map((k) => (
        <g key={k} opacity={k < laid ? 1 : 0.25}>
          <line x1={390} x2={520} y1={110 + k * 46} y2={110 + k * 46} stroke={[CORAL, TEAL, "#7C3AED"][k]} strokeWidth="11" strokeLinecap="round" />
          <text x={455} y={98 + k * 46} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
            string {k + 1}: {fmt(d)} long
          </text>
        </g>
      ))}
      <text x={455} y={270} textAnchor="middle" fontSize="16" fontWeight="800" fill={laid >= 3 ? "#B45309" : "#6d5a74"}>
        {laid >= 3 ? "a little gap is left" : `${laid} laid so far`}
      </text>
      {done && (
        <text x={455} y={300} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
          3 and a bit, every time
        </text>
      )}
    </Frame>
  );
}

function WrapPlay({ d, submit }: { d: number; submit: (v: number) => void }) {
  const [laid, setLaid] = useState(0);
  return (
    <div>
      <Wrap d={d} laid={laid} done={false} />
      <div className="board-tools">
        <button
          className="pill-btn"
          disabled={laid >= 3}
          onClick={() => {
            playTone("trade");
            setLaid(laid + 1);
          }}
        >
          Lay one along the edge
        </button>
        <button className="pill-btn go" onClick={() => submit(laid)}>
          Done ✓
        </button>
      </div>
    </div>
  );
}

/* ---------- the trap: one shape inside, one outside ---------- */
function Trap({ n, note }: { n: number; note?: string }) {
  const cx = 150;
  const cy = 170;
  const R = 100;
  const lo = inner(n);
  const hi = outer(n);
  const X = (v: number) => 40 + ((v - 3) / 0.5) * 480;
  const y = 334;
  return (
    <Frame label={`A circle trapped between two shapes with ${n} sides`}>
      <polygon points={poly(cx, cy, R / Math.cos(Math.PI / n), n, 90)} fill="#FFE5DC" stroke={CORAL} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke={INK} strokeWidth="3" />
      <polygon points={poly(cx, cy, R, n, 90)} fill="#D7F0EC" stroke={TEAL} strokeWidth="3.5" strokeLinejoin="round" />
      <text x={cx} y={cy + 6} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {n} sides
      </text>
      {[
        { t: "outside shape", v: hi, c: CORAL, y: 70 },
        { t: "the circle", v: null, c: INK, y: 140 },
        { t: "inside shape", v: lo, c: TEAL, y: 210 },
      ].map((row) => (
        <g key={row.t}>
          <rect x={300} y={row.y - 30} width={236} height={56} rx={14} fill="#fff" stroke={row.c} strokeWidth="3" />
          <text x={314} y={row.y - 8} fontSize="13" fontWeight="800" fill="#6d5a74">
            {row.t}: around ÷ across
          </text>
          <text x={314} y={row.y + 17} fontSize={row.v === null ? 19 : 24} fontWeight="800" fill={INK}>
            {row.v === null ? "somewhere in between" : f4(row.v)}
          </text>
        </g>
      ))}
      {/* a ruler from 3.0 to 3.5 with the two numbers closing in */}
      <line x1={40} x2={520} y1={y} y2={y} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {[3, 3.1, 3.2, 3.3, 3.4, 3.5].map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={y - 7} y2={y + 7} stroke={INK} strokeWidth="2.5" />
          <text x={X(v)} y={y + 26} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
            {v.toFixed(1)}
          </text>
        </g>
      ))}
      <rect x={X(lo)} y={y - 9} width={Math.max(2, X(Math.min(hi, 3.5)) - X(lo))} height={18} fill={SUN} opacity="0.7" />
      <path d={`M ${X(lo)} ${y - 12} l -8 -14 h 16 Z`} fill={TEAL} stroke={INK} strokeWidth="2" strokeLinejoin="round" style={{ transition: "all 500ms" }} />
      <path d={`M ${X(Math.min(hi, 3.5))} ${y - 12} l -8 -14 h 16 Z`} fill={CORAL} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <text x={W / 2} y={y - 36} textAnchor="middle" fontSize="15" fontWeight="800" fill="#6d5a74">
        {note ?? `gap between them: ${f4(hi - lo)}`}
      </text>
    </Frame>
  );
}

function TrapPlay({ submit }: { submit: (v: number) => void }) {
  const [n, setN] = useState(6);
  return (
    <div>
      <Trap n={n} />
      <div className="board-tools">
        <button
          className="pill-btn"
          disabled={n >= 768}
          onClick={() => {
            playTone("trade");
            setN(n * 2);
          }}
        >
          Double the sides
        </button>
        <button className="pill-btn go" onClick={() => submit(n)}>
          Trapped ✓
        </button>
      </div>
    </div>
  );
}

/* ---------- six triangles inside, and a box outside ---------- */
function Hex({ r, vals }: { r: number; vals: Vals }) {
  const cx = 200;
  const cy = 196;
  const R = 130;
  const a = at(cx, cy, R, 0);
  const b = at(cx, cy, R, 60);
  return (
    <Frame label="A circle with a six-sided shape inside, cut into six triangles">
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke={INK} strokeWidth="3.5" />
      <polygon points={poly(cx, cy, R, 6)} fill="#D7F0EC" stroke={TEAL} strokeWidth="4" strokeLinejoin="round" />
      {[0, 60, 120, 180, 240, 300].map((d) => {
        const p = at(cx, cy, R, d);
        return <line key={d} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={INK} strokeWidth="2" strokeDasharray="5 5" />;
      })}
      <polygon points={`${cx},${cy} ${a.x},${a.y} ${b.x},${b.y}`} fill={SUN} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <text x={cx + 62} y={cy + 20} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        {r}
      </text>
      <text x={cx + 20} y={cy - 58} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        {r}
      </text>
      <text x={cx + 122} y={cy - 56} textAnchor="middle" fontSize="20" fontWeight="800" fill="#B45309">
        {vals.side !== undefined ? r : "?"}
      </text>
      <text x={cx + 22} y={cy - 8} fontSize="13" fontWeight="800" fill={INK}>
        60°
      </text>
      <text x={455} y={130} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        around the shape
      </text>
      <text x={455} y={166} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>
        {vals.around !== undefined ? 6 * r : "?"}
      </text>
      <text x={455} y={220} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        circle is {2 * r} across
      </text>
      <text x={455} y={256} textAnchor="middle" fontSize="22" fontWeight="800" fill={TEAL}>
        {vals.times !== undefined ? "= 3 acrosses" : ""}
      </text>
    </Frame>
  );
}

function Square({ d, vals }: { d: number; vals: Vals }) {
  const cx = 200;
  const cy = 196;
  const R = 120;
  return (
    <Frame label="A circle inside a square that just touches it">
      <rect x={cx - R} y={cy - R} width={2 * R} height={2 * R} fill="#FFE5DC" stroke={CORAL} strokeWidth="4" />
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke={INK} strokeWidth="3.5" />
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={INK} strokeWidth="3" strokeDasharray="6 5" />
      <text x={cx} y={cy - 10} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        {d} across
      </text>
      <text x={cx} y={cy + R + 26} textAnchor="middle" fontSize="20" fontWeight="800" fill="#B45309">
        {vals.side !== undefined ? d : "?"}
      </text>
      <text x={455} y={130} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        around the box
      </text>
      <text x={455} y={166} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>
        {vals.around !== undefined ? 4 * d : "?"}
      </text>
      <text x={455} y={256} textAnchor="middle" fontSize="22" fontWeight="800" fill={CORAL}>
        {vals.times !== undefined ? "= 4 acrosses" : ""}
      </text>
    </Frame>
  );
}

function Use({ d, vals, done }: { d: number; vals: Vals; done: boolean }) {
  const cx = 190;
  const cy = 196;
  const R = 118;
  return (
    <Frame label={`A circle ${d} across`}>
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke={TEAL} strokeWidth="9" />
      <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <text x={cx} y={cy - 12} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {fmt(d)} across
      </text>
      <text x={452} y={110} textAnchor="middle" fontSize="60" fontWeight="800" fill={INK}>
        π
      </text>
      <text x={452} y={142} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        about 3.14
      </text>
      <text x={452} y={206} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        around = π × across
      </text>
      <text x={452} y={244} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
        {done ? `≈ ${times314(d)}` : vals.est !== undefined ? `a bit more than ${fmt(3 * d)}` : "?"}
      </text>
    </Frame>
  );
}

/* ---------- pizza slices lined up into a near-rectangle ---------- */
function Pizza({ r, lined, vals }: { r: number; lined: boolean; vals: Vals }) {
  const N = 12;
  const R = 96;
  const cx = 130;
  const cy = 150;
  const T = 80; // how tall a lined-up slice is drawn
  const w = 2 * T * Math.sin(Math.PI / N); // width of a slice at the crust
  const x0 = 240;
  const yTop = 96;
  const slices = Array.from({ length: N }, (_, i) => {
    const a0 = (360 * i) / N;
    const p0 = at(cx, cy, R, a0);
    const p1 = at(cx, cy, R, a0 + 360 / N);
    const up = i % 2 === 0;
    const x = x0 + (i * w) / 2;
    const tri = up ? `${x},${yTop + T} ${x + w},${yTop + T} ${x + w / 2},${yTop}` : `${x},${yTop} ${x + w},${yTop} ${x + w / 2},${yTop + T}`;
    return { wedge: `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${R} ${R} 0 0 0 ${p1.x} ${p1.y} Z`, tri, color: up ? SUN : CORAL };
  });
  const width = (N * w) / 2 + w / 2;
  return (
    <Frame label={lined ? "Pizza slices lined up, pointing up and down, making a near rectangle" : "A pizza cut into twelve slices"}>
      {slices.map((s, i) => (lined ? <polygon key={i} points={s.tri} fill={s.color} stroke={INK} strokeWidth="2" strokeLinejoin="round" /> : <path key={i} d={s.wedge} fill={s.color} stroke={INK} strokeWidth="2" strokeLinejoin="round" />))}
      {lined ? (
        <>
          <circle cx={cx} cy={cy} r={R - 10} fill="none" stroke="#cdbcae" strokeWidth="3" strokeDasharray="5 6" />
          <path d={`M ${x0} ${yTop + T + 14} v 8 H ${x0 + width} v -8`} fill="none" stroke={INK} strokeWidth="2.5" />
          <text x={x0 + width / 2} y={yTop + T + 46} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
            wide: half the way around{vals.wide !== undefined ? ` ≈ ${times314(r)}` : ""}
          </text>
          <path d={`M ${x0 + width + 12} ${yTop} h 8 V ${yTop + T} h -8`} fill="none" stroke={INK} strokeWidth="2.5" />
          <text x={x0 + width + 28} y={yTop + T / 2 + 6} fontSize="16" fontWeight="800" fill={INK}>
            {vals.tall !== undefined ? fmt(r) : "?"}
          </text>
        </>
      ) : (
        <>
          <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <text x={cx + R / 2} y={cy - 8} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
            {fmt(r)}
          </text>
          <text x={400} y={150} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
            how much room is inside?
          </text>
        </>
      )}
      <text x={W / 2} y={H - 30} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {vals.area !== undefined || (r === 1 && vals.wide !== undefined) ? `room inside ≈ ${times314(r)} × ${fmt(r)} = ${times314(r * r)}` : lined ? "same pizza, new shape" : ""}
      </text>
    </Frame>
  );
}

export function PiBoard({ data, vals, index, step, submit }: BoardProps<PiData>) {
  const active = step?.kind === "board";
  if (data.t === "wrap") return active ? <WrapPlay d={data.d} submit={submit} /> : <Wrap d={data.d} laid={vals.k ?? 0} done={index >= 3} />;
  if (data.t === "hex") return <Hex r={data.r} vals={vals} />;
  if (data.t === "square") return <Square d={data.d} vals={vals} />;
  if (data.t === "squeeze") {
    if (active) return <TrapPlay submit={submit} />;
    return <Trap n={vals.n ?? (data.goal === "talk" ? 48 : 6)} note={data.goal === "talk" ? "the two numbers close in on one number" : undefined} />;
  }
  if (data.t === "use") return <Use d={data.d} vals={vals} done={index >= 2} />;
  return <Pizza r={data.r} lined={index >= 1} vals={vals} />;
}
