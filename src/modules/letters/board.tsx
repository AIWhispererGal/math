import { useState, type ReactNode } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { fmt } from "../../kit/util";
import { playTone } from "../../shared/sound";
import { rule, spot, type LtData } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;
const PLUM = "#7C3AED";
const TEAL = "#0F9B8E";
const CORAL = "#FF7A59";
const SUN = "#FFC857";
const SOFT = "#6d5a74";
const num = (v: number) => (v < 0 ? `−${-v}` : String(v));

const Frame = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
    {children}
  </svg>
);

/** The letter itself, big, in the corner of every picture. */
const Glyph = ({ ch, name, x = 64, y = 86 }: { ch: string; name: string; x?: number; y?: number }) => (
  <g>
    <circle cx={x} cy={y - 22} r={46} fill="#fff" stroke={INK} strokeWidth="3.5" />
    <text x={x} y={y} textAnchor="middle" fontSize="62" fontWeight="800" fill={PLUM} fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic">
      {ch}
    </text>
    <text x={x} y={y + 46} textAnchor="middle" fontSize="14" fontWeight="800" fill={SOFT}>
      {name}
    </text>
  </g>
);

/* ---------- n: one box, any number ---------- */
function NBox({ a, b, ns, vals, index }: { a: number; b: number; ns: number[]; vals: Vals; index: number }) {
  const live = Math.min(index, ns.length - 1);
  return (
    <Frame label={`The rule ${rule(a, b)} with a box for n`}>
      <Glyph ch="n" name="any number" />
      {/* the box */}
      <g transform="translate(150 28)">
        <path d="M0 26 L18 6 H102 L84 26 Z" fill="#E7C08A" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <rect x={0} y={26} width={84} height={70} rx={4} fill="#D9A566" stroke={INK} strokeWidth="3" />
        <path d="M84 26 L102 6 V76 L84 96 Z" fill="#B98443" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <text x={42} y={76} textAnchor="middle" fontSize="40" fontWeight="800" fill={INK}>
          {fmt(ns[live])}
        </text>
        <text x={42} y={-4} textAnchor="middle" fontSize="15" fontWeight="800" fill={SOFT}>
          n is holding
        </text>
      </g>
      <rect x={290} y={44} width={240} height={72} rx={18} fill="#fff" stroke={PLUM} strokeWidth="3.5" />
      <text x={410} y={68} textAnchor="middle" fontSize="14" fontWeight="800" fill={SOFT}>
        the rule
      </text>
      <text x={410} y={102} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>
        {rule(a, b)}
      </text>
      {/* the table */}
      {ns.map((n, i) => {
        const y = 168 + i * 62;
        const got = vals[`v${i}`];
        const on = i === live && index < ns.length;
        return (
          <g key={i}>
            <rect x={60} y={y} width={440} height={50} rx={14} fill={on ? "#FFF3D6" : "#fff"} stroke={on ? "#B45309" : "#cdbcae"} strokeWidth={on ? 3.5 : 2.5} />
            <text x={84} y={y + 33} fontSize="22" fontWeight="800" fill={INK}>
              n = {fmt(n)}
            </text>
            <text x={280} y={y + 33} textAnchor="middle" fontSize="20" fontWeight="800" fill={SOFT}>
              {a === 1 ? "" : `${a} × `}
              {fmt(n)}
              {b ? ` + ${b}` : ""}
            </text>
            <text x={476} y={y + 34} textAnchor="end" fontSize="26" fontWeight="800" fill={got === undefined ? "#cdbcae" : TEAL}>
              {got === undefined ? "?" : fmt(got)}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

/* ---------- π: a number with a letter for a name ---------- */
function PiLine({ q, k, index }: { q: "what" | "where" | "use"; k: number; index: number }) {
  const max = q === "use" ? 4 * k : 5;
  const X = (v: number) => 150 + (v / max) * 380;
  const y = 250;
  const stepT = max <= 12 ? 1 : max <= 20 ? 2 : 5;
  const ticks = Array.from({ length: Math.floor(max / stepT) + 1 }, (_, i) => i * stepT);
  const hops = q === "use" ? k : 1;
  return (
    <Frame label={q === "use" ? `${k} hops of π on a number line` : "π on a number line, a little past 3"}>
      <Glyph ch="π" name="pi: about 3.14" />
      {/* a small circle rolled out flat: one across, π around */}
      {q !== "use" && (
        <g>
          <circle cx={200} cy={92} r={38} fill="#D7F0EC" stroke={INK} strokeWidth="3" />
          <line x1={162} x2={238} y1={92} y2={92} stroke={INK} strokeWidth="3" />
          <text x={200} y={84} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
            1 across
          </text>
          <text x={390} y={76} textAnchor="middle" fontSize="15" fontWeight="800" fill={SOFT}>
            unroll the edge and it is π long
          </text>
          <path d="M252 92 h70" stroke={SOFT} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" />
          <path d="M318 84 l12 8 l-12 8" fill="none" stroke={SOFT} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <line x1={X(0)} x2={X(max)} y1={y} y2={y} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={y - 8} y2={y + 8} stroke={INK} strokeWidth="2.5" />
          <text x={X(v)} y={y + 30} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
            {v}
          </text>
        </g>
      ))}
      {Array.from({ length: hops }, (_, i) => {
        const x0 = X(i * Math.PI);
        const x1 = X((i + 1) * Math.PI);
        const h = Math.min(70, (x1 - x0) * 0.7);
        return <path key={i} d={`M ${x0} ${y - 10} Q ${(x0 + x1) / 2} ${y - 10 - h} ${x1} ${y - 10}`} fill="none" stroke={TEAL} strokeWidth="5" strokeLinecap="round" />;
      })}
      {q !== "use" && <line x1={X(0)} x2={X(Math.PI)} y1={y - 4} y2={y - 4} stroke={TEAL} strokeWidth="8" strokeLinecap="round" opacity="0.5" />}
      <g>
        <path d={`M ${X(hops * Math.PI)} ${y + 38} l -9 16 h 18 Z`} fill={PLUM} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <text x={X(hops * Math.PI)} y={y + 78} textAnchor="middle" fontSize="22" fontWeight="800" fill={PLUM} fontFamily="Georgia, serif" fontStyle="italic">
          {hops === 1 ? "π" : `${hops}π`}
        </text>
      </g>
      <text x={340} y={y + 112} textAnchor="middle" fontSize="16" fontWeight="800" fill={SOFT}>
        {q === "use" ? (index >= 2 ? `${k} hops of π land on ${Math.round(314 * k) / 100}` : `${k} hops, each one π long`) : "3.14159265… the digits never end, so it gets a letter"}
      </text>
    </Frame>
  );
}

/* ---------- θ: an x for angles ---------- */
const rad = (d: number) => (d * Math.PI) / 180;
function Theta({ kind, known, vals }: { kind: "tri" | "line"; known: number[]; vals: Vals }) {
  const ans = vals.x;
  const th = ans === undefined ? "θ" : `${ans}°`;
  if (kind === "line") {
    const a = known[0];
    const cx = 330;
    const cy = 280;
    const R = 190;
    const p = { x: cx + R * Math.cos(rad(a)), y: cy - R * Math.sin(rad(a)) };
    const arc = (from: number, to: number, r: number) => {
      const p0 = { x: cx + r * Math.cos(rad(from)), y: cy - r * Math.sin(rad(from)) };
      const p1 = { x: cx + r * Math.cos(rad(to)), y: cy - r * Math.sin(rad(to)) };
      return `M ${cx} ${cy} L ${p0.x} ${p0.y} A ${r} ${r} 0 0 0 ${p1.x} ${p1.y} Z`;
    };
    const lab = (mid: number, r: number) => ({ x: cx + r * Math.cos(rad(mid)), y: cy - r * Math.sin(rad(mid)) + 7 });
    return (
      <Frame label={`A straight line with a ray. One angle is ${a} degrees, the other is theta.`}>
        <Glyph ch="θ" name="theta: an angle" />
        <path d={arc(0, a, 70)} fill="#D7F0EC" stroke={TEAL} strokeWidth="2.5" />
        <path d={arc(a, 180, 70)} fill="#EDE4FF" stroke={PLUM} strokeWidth="2.5" />
        <line x1={cx - 210} x2={cx + 210} y1={cy} y2={cy} stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <text {...lab(a / 2, 104)} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
          {a}°
        </text>
        <text {...lab((a + 180) / 2, 104)} textAnchor="middle" fontSize="26" fontWeight="800" fill={PLUM} fontFamily="Georgia, serif" fontStyle={ans === undefined ? "italic" : "normal"}>
          {th}
        </text>
        <text x={cx} y={cy + 44} textAnchor="middle" fontSize="15" fontWeight="800" fill={SOFT}>
          a straight line is a half turn: 180°
        </text>
      </Frame>
    );
  }
  const [A, B] = known;
  // base from P to Q, corner A at P, corner B at Q, θ on top
  const P = { x: 170, y: 310 };
  const Q = { x: 520, y: 310 };
  const base = Q.x - P.x;
  const C0 = 180 - A - B;
  const lenA = (base * Math.sin(rad(B))) / Math.sin(rad(C0));
  const T = { x: P.x + lenA * Math.cos(rad(A)), y: P.y - lenA * Math.sin(rad(A)) };
  // shrink to fit if the top pokes out of the frame
  const k = Math.min(1, 240 / (P.y - T.y));
  const S = (p: { x: number; y: number }) => ({ x: P.x + (p.x - P.x) * k + (1 - k) * 60, y: P.y + (p.y - P.y) * k });
  const p = S(P);
  const q = S(Q);
  const t = S(T);
  const cen = { x: (p.x + q.x + t.x) / 3, y: (p.y + q.y + t.y) / 3 };
  const toward = (v: { x: number; y: number }, d: number) => {
    const L = Math.hypot(cen.x - v.x, cen.y - v.y);
    return { x: v.x + ((cen.x - v.x) / L) * d, y: v.y + ((cen.y - v.y) / L) * d + 7 };
  };
  return (
    <Frame label={`A triangle with corners ${A} degrees, ${B} degrees and theta`}>
      <Glyph ch="θ" name="theta: an angle" />
      <polygon points={`${p.x},${p.y} ${q.x},${q.y} ${t.x},${t.y}`} fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx={p.x} cy={p.y} r={9} fill={TEAL} stroke={INK} strokeWidth="2.5" />
      <circle cx={q.x} cy={q.y} r={9} fill={CORAL} stroke={INK} strokeWidth="2.5" />
      <circle cx={t.x} cy={t.y} r={9} fill={PLUM} stroke={INK} strokeWidth="2.5" />
      <text {...toward(p, A < 40 ? 78 : 52)} textAnchor="middle" fontSize="21" fontWeight="800" fill={INK}>
        {A}°
      </text>
      <text {...toward(q, B < 40 ? 78 : 52)} textAnchor="middle" fontSize="21" fontWeight="800" fill={INK}>
        {B}°
      </text>
      <text {...toward(t, 58)} textAnchor="middle" fontSize="26" fontWeight="800" fill={PLUM} fontFamily="Georgia, serif" fontStyle={ans === undefined ? "italic" : "normal"}>
        {th}
      </text>
      <text x={(p.x + q.x) / 2} y={p.y + 40} textAnchor="middle" fontSize="15" fontWeight="800" fill={SOFT}>
        three corners always make 180°
      </text>
    </Frame>
  );
}

/* ---------- Δ: the change ---------- */
function Delta({ from, to, what, done }: { from: number; to: number; what: string; done: boolean }) {
  const lo = Math.min(from, to, 0) - 1;
  const hi = Math.max(from, to, 0) + 1;
  const X = (v: number) => 150 + ((v - lo) / (hi - lo)) * 380;
  const y = 250;
  const d = to - from;
  const col = d < 0 ? INK : "#B45309";
  const mid = (X(from) + X(to)) / 2;
  const h = Math.min(110, Math.abs(X(to) - X(from)) * 0.55 + 30);
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return (
    <Frame label={`A slider. The ${what} goes from ${num(from)} to ${num(to)}.`}>
      <defs>
        <linearGradient id="lt-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#2b2233" />
          <stop offset={String((0 - lo) / (hi - lo))} stopColor="#9a939c" />
          <stop offset="1" stopColor="#fdfaf3" />
        </linearGradient>
      </defs>
      <Glyph ch="Δ" name="delta: the change" />
      <text x={340} y={56} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        {what}: from {num(from)} to {num(to)}
      </text>
      <rect x={X(lo)} y={y - 13} width={X(hi) - X(lo)} height={26} rx={13} fill={lo < 0 ? "url(#lt-shade)" : "#fdfaf3"} stroke={INK} strokeWidth="3" />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={y + 15} y2={y + 23} stroke={INK} strokeWidth="2.5" />
          {(ticks.length <= 14 || v % 2 === 0) && (
            <text x={X(v)} y={y + 44} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
              {num(v)}
            </text>
          )}
        </g>
      ))}
      <circle cx={X(from)} cy={y} r={11} fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx={X(to)} cy={y} r={11} fill={SUN} stroke={INK} strokeWidth="3" />
      <text x={X(from)} y={y + 70} textAnchor="middle" fontSize="14" fontWeight="800" fill={SOFT}>
        start
      </text>
      <text x={X(to)} y={y + 70} textAnchor="middle" fontSize="14" fontWeight="800" fill={SOFT}>
        end
      </text>
      <path d={`M ${X(from)} ${y - 20} Q ${mid} ${y - 20 - h} ${X(to)} ${y - 20}`} fill="none" stroke={col} strokeWidth="5" strokeLinecap="round" />
      <path
        d={d < 0 ? `M ${X(to) + 13} ${y - 36} L ${X(to)} ${y - 20} L ${X(to) + 20} ${y - 18}` : `M ${X(to) - 13} ${y - 36} L ${X(to)} ${y - 20} L ${X(to) - 20} ${y - 18}`}
        fill="none"
        stroke={col}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x={mid - 62} y={y - h - 44} width={124} height={40} rx={12} fill="#fff" stroke={col} strokeWidth="3" />
      <text x={mid} y={y - h - 16} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
        Δ = {done ? num(d) : "?"}
      </text>
    </Frame>
  );
}

/* ---------- Σ: add them all ---------- */
function Sigma({ list, gauss, vals, index }: { list: number[]; gauss: boolean; vals: Vals; index: number }) {
  if (gauss) {
    const n = list.length;
    const show = n <= 10 ? list : [1, 2, 3, 4, 0, n - 3, n - 2, n - 1, n];
    const gap = 380 / (show.length - 1);
    const X = (i: number) => 160 + i * gap;
    const y = 250;
    const pairs = Math.floor(show.length / 2);
    return (
      <Frame label={`The numbers 1 to ${n} in a row, paired from the two ends`}>
        <Glyph ch="Σ" name="sigma: add them all" />
        <text x={350} y={48} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
          1 + 2 + 3 + … + {n}
        </text>
        {index >= 0 &&
          Array.from({ length: pairs }, (_, i) => {
            const j = show.length - 1 - i;
            if (show[i] === 0 || show[j] === 0) return null;
            const h = 34 + (pairs - i) * (n <= 10 ? 22 : 26);
            const c = [CORAL, TEAL, PLUM, "#B45309", "#2563EB"][i % 5];
            return (
              <g key={i} opacity={i === 0 || index >= 1 ? 1 : 0.25}>
                <path d={`M ${X(i)} ${y - 24} Q ${(X(i) + X(j)) / 2} ${y - 24 - h * 1.5} ${X(j)} ${y - 24}`} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
              </g>
            );
          })}
        {show.map((v, i) =>
          v === 0 ? (
            <text key={i} x={X(i)} y={y + 8} textAnchor="middle" fontSize="24" fontWeight="800" fill={SOFT}>
              …
            </text>
          ) : (
            <g key={i}>
              <circle cx={X(i)} cy={y} r={n <= 10 ? 18 : 20} fill="#fff" stroke={INK} strokeWidth="3" />
              <text x={X(i)} y={y + 6} textAnchor="middle" fontSize={v >= 100 ? 14 : 17} fontWeight="800" fill={INK}>
                {v}
              </text>
            </g>
          )
        )}
        <text x={350} y={y + 62} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
          {vals.p === undefined ? "first + last = ?" : `every pair makes ${vals.p}`}
          {vals.k !== undefined ? ` · ${vals.k} pairs` : ""}
        </text>
        {vals.s !== undefined && (
          <text x={350} y={y + 96} textAnchor="middle" fontSize="24" fontWeight="800" fill={TEAL}>
            Σ = {fmt(vals.s)}
          </text>
        )}
      </Frame>
    );
  }
  const max = Math.max(...list);
  const u = Math.min(26, 190 / max);
  const bw = Math.min(64, 300 / list.length);
  const x0 = 200;
  const base = 300;
  const cols = [CORAL, TEAL, PLUM, "#B45309", "#2563EB"];
  return (
    <Frame label={`Stacks of ${list.join(", ")} blocks to add up`}>
      <Glyph ch="Σ" name="sigma: add them all" />
      {list.map((v, i) => (
        <g key={i}>
          {Array.from({ length: v }, (_, k) => (
            <rect key={k} x={x0 + i * (bw + 16)} y={base - (k + 1) * u} width={bw} height={u - 2} rx={4} fill={cols[i % 5]} stroke={INK} strokeWidth="2" />
          ))}
          <text x={x0 + i * (bw + 16) + bw / 2} y={base + 28} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
            {v}
          </text>
        </g>
      ))}
      <line x1={x0 - 14} x2={x0 + list.length * (bw + 16)} y1={base + 1} y2={base + 1} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <text x={350} y={base + 64} textAnchor="middle" fontSize="22" fontWeight="800" fill={vals.s === undefined ? SOFT : TEAL}>
        Σ = {list.join(" + ")} = {vals.s === undefined ? "?" : vals.s}
      </text>
    </Frame>
  );
}

/* ---------- √: the side of a square ---------- */
function Root({ n, vals }: { n: number; vals: Vals }) {
  const s = Math.floor(Math.sqrt(n));
  const exact = s * s === n;
  const side = exact ? s : s + 1;
  const u = Math.min(46, 250 / side);
  const x0 = 330 - (side * u) / 2;
  const y0 = 196 - (side * u) / 2;
  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < s; r++) for (let c = 0; c < s; c++) cells.push({ r, c });
  // the extras wrap around the full square: down the right side, then along the bottom
  const extra: { r: number; c: number }[] = [];
  for (let r = 0; r < s; r++) extra.push({ r, c: s });
  for (let c = 0; c <= s; c++) extra.push({ r: s, c });
  const more = exact ? [] : extra.slice(0, n - s * s);
  return (
    <Frame label={exact ? `${n} little squares making a square, ${s} on each side` : `${n} little squares: more than a ${s} by ${s} square, less than a ${s + 1} by ${s + 1} square`}>
      <Glyph ch="√" name="square root" />
      {!exact && <rect x={x0} y={y0} width={side * u} height={side * u} fill="none" stroke={CORAL} strokeWidth="3" strokeDasharray="7 6" />}
      {cells.map(({ r, c }) => (
        <rect key={`${r}-${c}`} x={x0 + c * u + 1.5} y={y0 + r * u + 1.5} width={u - 3} height={u - 3} rx={u > 24 ? 5 : 3} fill="#D7F0EC" stroke={TEAL} strokeWidth="2" />
      ))}
      {more.map(({ r, c }) => (
        <rect key={`x${r}-${c}`} x={x0 + c * u + 1.5} y={y0 + r * u + 1.5} width={u - 3} height={u - 3} rx={u > 24 ? 5 : 3} fill="#FFE5DC" stroke={CORAL} strokeWidth="2" />
      ))}
      {exact ? (
        <>
          <line x1={x0} x2={x0 + side * u} y1={y0 + side * u + 16} y2={y0 + side * u + 16} stroke={PLUM} strokeWidth="5" strokeLinecap="round" />
          <text x={330} y={y0 + side * u + 44} textAnchor="middle" fontSize="20" fontWeight="800" fill={PLUM}>
            side = {vals.s === undefined ? "?" : vals.s}
          </text>
          <text x={330} y={y0 - 12} textAnchor="middle" fontSize="16" fontWeight="800" fill={SOFT}>
            {n} little squares in all
          </text>
        </>
      ) : (
        <>
          <text x={330} y={y0 - 12} textAnchor="middle" fontSize="16" fontWeight="800" fill={SOFT}>
            {n} little squares: {s * s} green and {n - s * s} more
          </text>
          <text x={330} y={y0 + side * u + 28} textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>
            {s} × {s} = {s * s} is too few · {s + 1} × {s + 1} = {(s + 1) * (s + 1)} is too many
          </text>
        </>
      )}
    </Frame>
  );
}

/* ---------- ∞ and ε: half of what is left ---------- */
function Halves({ k, eps, glyph }: { k: number; eps?: number; glyph: "inf" | "eps" }) {
  const S = 256;
  const x0 = 190;
  const y0 = 46;
  // peel halves off: left half, then top half of the rest, then left half of that...
  const parts: { x: number; y: number; w: number; h: number }[] = [];
  let r = { x: x0, y: y0, w: S, h: S };
  for (let i = 0; i < k; i++) {
    if (i % 2 === 0) {
      parts.push({ x: r.x, y: r.y, w: r.w / 2, h: r.h });
      r = { x: r.x + r.w / 2, y: r.y, w: r.w / 2, h: r.h };
    } else {
      parts.push({ x: r.x, y: r.y, w: r.w, h: r.h / 2 });
      r = { x: r.x, y: r.y + r.h / 2, w: r.w, h: r.h / 2 };
    }
  }
  const cols = [PLUM, TEAL, CORAL, "#B45309", "#2563EB", "#DB2777"];
  const names = ["½", "¼", "⅛"];
  const beat = eps !== undefined && 2 ** k > eps;
  return (
    <Frame label={`A square shaded by halves ${k} times. The white part is 1 over ${2 ** k}.`}>
      {glyph === "inf" ? <Glyph ch="∞" name="no last step" /> : <Glyph ch="ε" name="epsilon: tiny" />}
      <rect x={x0} y={y0} width={S} height={S} fill="#fff" />
      {parts.map((p, i) => (
        <g key={i}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={cols[i % 6]} opacity={0.85} stroke={INK} strokeWidth={p.w > 6 ? 2 : 0.6} />
          {i < 3 && (
            <text x={p.x + p.w / 2} y={p.y + p.h / 2 + 9} textAnchor="middle" fontSize={[34, 28, 22][i]} fontWeight="800" fill="#fff">
              {names[i]}
            </text>
          )}
        </g>
      ))}
      <rect x={x0} y={y0} width={S} height={S} fill="none" stroke={INK} strokeWidth="4" />
      <rect x={462} y={y0 + 8} width={86} height={74} rx={14} fill="#fff" stroke={INK} strokeWidth="3" />
      <text x={505} y={y0 + 30} textAnchor="middle" fontSize="13" fontWeight="800" fill={SOFT}>
        white part
      </text>
      <text x={505} y={y0 + 64} textAnchor="middle" fontSize={2 ** k >= 1000 ? 19 : 25} fontWeight="800" fill={INK}>
        {k === 0 ? "1" : `1/${fmt(2 ** k)}`}
      </text>
      {eps !== undefined && (
        <>
          <rect x={462} y={y0 + 96} width={86} height={74} rx={14} fill={beat ? "#D1FAE5" : "#fff"} stroke={PLUM} strokeWidth="3" />
          <text x={505} y={y0 + 118} textAnchor="middle" fontSize="13" fontWeight="800" fill={SOFT}>
            my ε
          </text>
          <text x={505} y={y0 + 152} textAnchor="middle" fontSize={eps >= 1000 ? 19 : 25} fontWeight="800" fill={INK}>
            1/{fmt(eps)}
          </text>
        </>
      )}
      <text x={x0 + S / 2} y={y0 + S + 34} textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>
        {k === 0 ? "nothing shaded yet" : `shaded ${k} ${k === 1 ? "time" : "times"}: ${parts.length <= 4 ? ["½", "½ + ¼", "½ + ¼ + ⅛", "½ + ¼ + ⅛ + 1/16"][k - 1] : "½ + ¼ + ⅛ + … "}`}
      </text>
      <text x={x0 + S / 2} y={y0 + S + 60} textAnchor="middle" fontSize="15" fontWeight="800" fill={SOFT}>
        {eps !== undefined ? (beat ? "the white part is smaller than ε" : "the white part is still bigger than ε") : "there is always a little white left"}
      </text>
    </Frame>
  );
}

function HalvesPlay({ eps, glyph, submit }: { eps?: number; glyph: "inf" | "eps"; submit: (v: number) => void }) {
  const [k, setK] = useState(0);
  return (
    <div>
      <Halves k={k} eps={eps} glyph={glyph} />
      <div className="board-tools">
        <button
          className="pill-btn"
          disabled={k >= 12}
          onClick={() => {
            playTone("trade");
            setK(k + 1);
          }}
        >
          Shade half of what is left
        </button>
        <button className="pill-btn" disabled={k === 0} onClick={() => setK(0)}>
          Start over
        </button>
        <button className="pill-btn go" onClick={() => submit(k)}>
          Done ✓
        </button>
      </div>
    </div>
  );
}

/* ---------- i: a quarter turn ---------- */
function Turn({ start, turns }: { start: number; turns: number }) {
  const cx = 350;
  const cy = 196;
  const R = Math.max(start, 1) + 1;
  const u = 150 / R;
  const pos = (t: number) => ({ x: cx + start * u * Math.cos(rad(90 * t)), y: cy - start * u * Math.sin(rad(90 * t)) });
  const here = pos(turns);
  const ticks = Array.from({ length: 2 * R + 1 }, (_, i) => i - R).filter((v) => v !== 0);
  return (
    <Frame label={`A marker that started on ${start}, after ${turns} quarter turns. It is on ${spot(start, turns)}.`}>
      <Glyph ch="i" name="a quarter turn" />
      <line x1={cx - R * u - 14} x2={cx + R * u + 14} y1={cy} y2={cy} stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <line x1={cx} x2={cx} y1={cy - R * u - 14} y2={cy + R * u + 14} stroke={PLUM} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={turns === 0 ? "2 8" : undefined} opacity={turns === 0 ? 0.45 : 1} />
      {ticks.map((v) => (
        <g key={v}>
          <line x1={cx + v * u} x2={cx + v * u} y1={cy - 6} y2={cy + 6} stroke={INK} strokeWidth="2.5" />
          <text x={cx + v * u} y={cy + 26} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
            {num(v)}
          </text>
          <g opacity={turns === 0 ? 0.3 : 1}>
            <line x1={cx - 6} x2={cx + 6} y1={cy - v * u} y2={cy - v * u} stroke={PLUM} strokeWidth="2.5" />
            <text x={cx - 14} y={cy - v * u + 5} textAnchor="end" fontSize="15" fontWeight="800" fill={PLUM} fontFamily="Georgia, serif" fontStyle="italic">
              {v === 1 ? "i" : v === -1 ? "−i" : `${num(v)}i`}
            </text>
          </g>
        </g>
      ))}
      <text x={cx + 12} y={cy + 24} fontSize="14" fontWeight="800" fill={SOFT}>
        0
      </text>
      {/* the path walked so far */}
      {Array.from({ length: turns }, (_, t) => {
        const a = pos(t);
        const b = pos(t + 1);
        return <path key={t} d={`M ${a.x} ${a.y} A ${start * u} ${start * u} 0 0 0 ${b.x} ${b.y}`} fill="none" stroke={[CORAL, TEAL, "#B45309", "#2563EB"][t % 4]} strokeWidth="5" strokeLinecap="round" strokeDasharray="1 9" />;
      })}
      <circle cx={pos(0).x} cy={pos(0).y} r={9} fill="#fff" stroke={INK} strokeWidth="2.5" />
      <line x1={cx} y1={cy} x2={here.x} y2={here.y} stroke={SUN} strokeWidth="7" strokeLinecap="round" />
      <circle cx={here.x} cy={here.y} r={15} fill={SUN} stroke={INK} strokeWidth="3" />
      <circle cx={cx} cy={cy} r={5} fill={INK} />
      <rect x={20} y={300} width={170} height={56} rx={14} fill="#fff" stroke={INK} strokeWidth="3" />
      <text x={105} y={322} textAnchor="middle" fontSize="13" fontWeight="800" fill={SOFT}>
        {turns === 0 ? "starts on" : `${turns} quarter ${turns === 1 ? "turn" : "turns"}`}
      </text>
      <text x={105} y={347} textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>
        {turns === 0 ? start : `${start} ${Array(turns).fill("× i").join(" ")}`}
      </text>
    </Frame>
  );
}

function TurnPlay({ start, submit }: { start: number; submit: (v: number) => void }) {
  const [t, setT] = useState(0);
  return (
    <div>
      <Turn start={start} turns={t} />
      <div className="board-tools">
        <button
          className="pill-btn"
          disabled={t >= 4}
          onClick={() => {
            playTone("trade");
            setT(t + 1);
          }}
        >
          × i
        </button>
        <button className="pill-btn" disabled={t === 0} onClick={() => setT(0)}>
          Start over
        </button>
        <button className="pill-btn go" onClick={() => submit(t)}>
          Done ✓
        </button>
      </div>
    </div>
  );
}

export function LtBoard({ data, vals, index, step, submit }: BoardProps<LtData>) {
  const active = step?.kind === "board";
  switch (data.t) {
    case "n":
      return <NBox a={data.a} b={data.b} ns={data.ns} vals={vals} index={index} />;
    case "pi":
      return <PiLine q={data.q} k={data.k} index={index} />;
    case "theta":
      return <Theta kind={data.kind} known={data.known} vals={vals} />;
    case "delta":
      return <Delta from={data.from} to={data.to} what={data.what} done={index >= 1} />;
    case "sigma":
      return <Sigma list={data.list} gauss={data.gauss} vals={vals} index={index} />;
    case "root":
      return <Root n={data.n} vals={vals} />;
    case "inf":
      return active ? <HalvesPlay glyph="inf" submit={submit} /> : <Halves k={vals.k ?? 0} glyph="inf" />;
    case "eps":
      return active ? <HalvesPlay glyph="eps" eps={data.den} submit={submit} /> : <Halves k={vals.k ?? 0} eps={data.den} glyph="eps" />;
    case "i":
      return active ? <TurnPlay start={data.start} submit={submit} /> : <Turn start={data.start} turns={vals.t ?? 0} />;
  }
}
