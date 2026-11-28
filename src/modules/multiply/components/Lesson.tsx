import { useState } from "react";
import LazyLeo from "../../../shared/LazyLeo";
import { DOT, LEVELS, LINE, ORDER, layout, type Art, type Level, type Mark } from "../game";
import { sound } from "../../../shared/sound";

/* Place colors come from the shared palette, never hard-coded here. */
const ONES = LINE.ones.color;
const TENS = LINE.tens.color;
const HUNDREDS = LINE.hundreds.color;
const THOUSANDS = LINE.thousands.color;

function Mini({ top, side, size = 170 }: { top: [number, number]; side: [number, number]; size?: number }) {
  const lay = layout(
    { thousands: 0, hundreds: 0, tens: top[0], ones: top[1] },
    { thousands: 0, hundreds: 0, tens: side[0], ones: side[1] }
  );
  return (
    <svg viewBox="125 125 460 460" width={size} height={size} role="img" aria-label="Lines on a board">
      {lay.vg.map((g, i) => (
        <line key={`vg${i}`} x1={g.x} x2={g.x} y1={140} y2={570} stroke={LINE[g.place].color} strokeWidth={7} strokeDasharray="5 6" opacity={0.45} strokeLinecap="round" />
      ))}
      {lay.hg.map((g, i) => (
        <line key={`hg${i}`} y1={g.y} y2={g.y} x1={140} x2={570} stroke={LINE[g.place].color} strokeWidth={7} strokeDasharray="5 6" opacity={0.45} strokeLinecap="round" />
      ))}
      {lay.v.map((l, i) => (
        <line key={`v${i}`} x1={l.x} x2={l.x} y1={140} y2={570} stroke={LINE[l.place].color} strokeWidth={11} strokeLinecap="round" />
      ))}
      {lay.h.map((l, i) => (
        <line key={`h${i}`} y1={l.y} y2={l.y} x1={140} x2={570} stroke={LINE[l.place].color} strokeWidth={11} strokeLinecap="round" />
      ))}
      {lay.dots.map((d) => (
        <circle key={d.id} cx={d.x} cy={d.y} r={lay.r + 3} fill={DOT[d.color].color} stroke="#fff" strokeWidth={4} />
      ))}
    </svg>
  );
}

const Bars = ({ n, color, h = 46 }: { n: number; color: string; h?: number }) => (
  <div className="flex items-end gap-1.5">
    {Array.from({ length: n }, (_, i) => (
      <span key={i} className="rounded-full" style={{ width: 7, height: h, background: color }} />
    ))}
  </div>
);

const Ball = ({ color, label, size = 30 }: { color: string; label?: string | number; size?: number }) => (
  <span
    className="inline-flex items-center justify-center rounded-full text-[11px] font-extrabold text-white ring-2 ring-white shadow-sm"
    style={{ width: size, height: size, background: color }}
  >
    {label}
  </span>
);

function MarkView({ m }: { m: Mark }) {
  if (m.t === "board") return <Mini top={m.top} side={m.side} size={120} />;
  if (m.t === "text") return <div className="whitespace-pre font-mono text-sm font-bold leading-tight text-slate-600">{m.rows.join("\n")}</div>;
  if (m.t === "dots") {
    const sz = m.n > 200 ? 4 : m.n > 30 ? 7 : 16;
    return (
      <div className="flex max-w-[150px] flex-wrap justify-center gap-[2px]">
        {Array.from({ length: m.n }, (_, i) => (
          <span key={i} className="rounded-full" style={{ width: sz, height: sz, background: m.color }} />
        ))}
      </div>
    );
  }
  if (m.t === "lines") {
    const big = m.n <= 12;
    return (
      <div className="flex max-w-[150px] flex-wrap justify-center gap-[3px]">
        {Array.from({ length: m.n }, (_, i) => (
          <span key={i} className="rounded-full" style={{ width: big ? 6 : 3, height: big ? 40 : 18, background: m.color }} />
        ))}
      </div>
    );
  }
  if (m.t === "diamond") {
    return (
      <div className="flex flex-col items-center gap-1">
        <svg viewBox="0 0 100 100" width={90} height={90}>
          <g transform="rotate(-45 50 50)">
            <line x1="20" y1="35" x2="80" y2="35" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <line x1="20" y1="65" x2="80" y2="65" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <line x1="35" y1="20" x2="35" y2="80" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <line x1="65" y1="20" x2="65" y2="80" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          </g>
          <line x1="30" y1="10" x2="30" y2="90" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="3 3" />
          <line x1="70" y1="10" x2="70" y2="90" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="3 3" />
        </svg>
        <span className="text-[11px] font-extrabold text-amber-700">3 simple columns</span>
      </div>
    );
  }
  if (m.t === "threeByTwo") {
    return (
      <div className="flex flex-col items-center gap-1">
        <svg viewBox="0 0 120 80" width={110} height={70}>
          <line x1="20" y1="25" x2="100" y2="25" stroke={TENS} strokeWidth="3" />
          <line x1="20" y1="55" x2="100" y2="55" stroke={ONES} strokeWidth="3" />
          <line x1="35" y1="10" x2="35" y2="70" stroke={HUNDREDS} strokeWidth="3" />
          <line x1="60" y1="10" x2="60" y2="70" stroke={TENS} strokeWidth="3" />
          <line x1="85" y1="10" x2="85" y2="70" stroke={ONES} strokeWidth="3" />
        </svg>
        <span className="text-[11px] font-extrabold text-slate-700">3 cols × 2 cols = 4 bands</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex gap-1">
        {["100k", "10k", "1k", "100", "10", "1"].map((c, i) => (
          <span key={i} className="rounded bg-amber-400 px-1 py-0.5 text-[9px] font-black text-[#1f2a44]">{c}</span>
        ))}
      </div>
      <span className="text-[11px] font-extrabold text-amber-800">6 diagonal columns!</span>
    </div>
  );
}

/** 11 x 11 square grid: shared by the before/after diamond picture. */
function Square11() {
  return (
    <>
      <line x1="32" y1="16" x2="32" y2="104" stroke={TENS} strokeWidth="5" strokeLinecap="round" />
      <line x1="62" y1="16" x2="62" y2="104" stroke={ONES} strokeWidth="5" strokeLinecap="round" />
      <line x1="17" y1="40" x2="87" y2="40" stroke={TENS} strokeWidth="5" strokeLinecap="round" />
      <line x1="17" y1="70" x2="87" y2="70" stroke={ONES} strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="40" r="6.5" fill={HUNDREDS} stroke="#fff" strokeWidth="2.5" />
      <circle cx="62" cy="40" r="6.5" fill={TENS} stroke="#fff" strokeWidth="2.5" />
      <circle cx="32" cy="70" r="6.5" fill={TENS} stroke="#fff" strokeWidth="2.5" />
      <circle cx="62" cy="70" r="6.5" fill={ONES} stroke="#fff" strokeWidth="2.5" />
    </>
  );
}

function ArtView({ a }: { a: Art }) {
  switch (a.k) {
    case "leo":
      return (
        <div className="flex items-center gap-4">
          <LazyLeo mood="sleepy" size={120} />
          <div className="rounded-2xl bg-white px-4 py-3 font-display text-lg font-bold text-slate-700 shadow-sm">
            “Is there an<br />easier way?”
          </div>
        </div>
      );
    case "board":
      return <Mini top={a.top} side={a.side} />;
    case "count":
      return (
        <div className="flex gap-3">
          {Array.from({ length: a.n }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="font-display text-xl font-extrabold text-slate-700">{i + 1}</span>
              <Ball color={DOT.ones.color} label="✓" size={38} />
              <span className="h-7 text-2xl">{i === a.n - 1 ? "👆" : ""}</span>
            </div>
          ))}
        </div>
      );
    case "trade":
      return (
        <div className="flex items-center gap-4">
          <Bars n={10} color={LINE.ones.color} />
          <span className="font-display text-3xl font-extrabold text-slate-400">=</span>
          <Bars n={1} color={LINE.tens.color} h={64} />
          <span className="rounded-xl bg-white px-3 py-1 font-display text-2xl font-extrabold shadow-sm" style={{ color: LINE.tens.ink }}>10</span>
        </div>
      );
    case "split": {
      const t = Math.floor(a.n / 10),
        o = a.n % 10;
      return (
        <div className="flex gap-6">
          {[
            { d: t, c: LINE.tens.color, w: "tens" },
            { d: o, c: LINE.ones.color, w: "ones" },
          ].map((x) => (
            <div key={x.w} className="flex flex-col items-center gap-2">
              <span className="flex h-16 w-14 items-center justify-center rounded-2xl font-display text-4xl font-extrabold text-white" style={{ background: x.c }}>
                {x.d}
              </span>
              <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: x.c }}>
                {x.d} {x.w}
              </span>
              <Bars n={x.d} color={x.c} h={40} />
            </div>
          ))}
        </div>
      );
    }
    case "worth": {
      const d = DOT[a.color];
      return (
        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-1.5">
            {Array.from({ length: a.n }, (_, i) => (
              <Ball key={i} color={d.color} label={d.mult} size={40} />
            ))}
          </div>
          <div className="font-display text-2xl font-extrabold text-slate-700">
            {a.n} {d.unit} = <span style={{ color: d.color }}>{a.n * d.mult}</span>
          </div>
        </div>
      );
    }
    case "sum": {
      const total = a.parts.reduce((s, [c, n]) => s + n * DOT[c].mult, 0);
      return (
        <div className="flex flex-col items-center gap-2">
          {a.parts.map(([c, n]) => (
            <div key={c} className="flex w-60 items-center gap-2 rounded-xl bg-white px-3 py-1.5 shadow-sm">
              <Ball color={DOT[c].color} size={22} />
              <span className="text-sm font-bold text-slate-600">
                {n} {DOT[c].name} = {n} {DOT[c].unit}
              </span>
              <span className="ml-auto font-display text-xl font-extrabold" style={{ color: DOT[c].color }}>
                {(n * DOT[c].mult).toLocaleString()}
              </span>
            </div>
          ))}
          <div className="font-display text-2xl font-extrabold text-slate-700">
            {a.parts.map(([c, n]) => (n * DOT[c].mult).toLocaleString()).join(" + ")} = {total.toLocaleString()}
          </div>
        </div>
      );
    }
    case "diamond":
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 300 132" width={300} height={132} role="img" aria-label="Square grid tilted into a diamond">
            <defs>
              <marker id="diaArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M 0 0 L 6 3 L 0 6 Z" fill="#f59e0b" />
              </marker>
            </defs>
            <Square11 />
            <text x="52" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748b">square grid</text>
            <path d="M 96 52 Q 112 40 128 52" fill="none" stroke="#f59e0b" strokeWidth="3" markerEnd="url(#diaArrow)" />
            <text x="112" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#b45309">tilt!</text>
            <g transform="translate(218 60) rotate(-45) translate(-52 -60)">
              <Square11 />
            </g>
            <line x1="200.3" y1="8" x2="200.3" y2="112" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="221.5" y1="8" x2="221.5" y2="112" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
            <text x="189.7" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill={HUNDREDS}>100s</text>
            <text x="210.9" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill={TENS}>10s</text>
            <text x="232.1" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill={ONES}>1s</text>
            <text x="272" y="124" textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748b">= 121</text>
          </svg>
        </div>
      );
    case "diamondColumns":
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 300 208" width={290} height={200} role="img" aria-label="Diamond sliced into three columns">
            <g transform="translate(150 100) rotate(-45) translate(-62.5 -70)">
              <line x1="25" y1="10" x2="25" y2="130" stroke={TENS} strokeWidth="5" strokeLinecap="round" />
              <line x1="70" y1="10" x2="70" y2="130" stroke={ONES} strokeWidth="4.5" strokeLinecap="round" />
              <line x1="95" y1="10" x2="95" y2="130" stroke={ONES} strokeWidth="4.5" strokeLinecap="round" />
              <line x1="10" y1="30" x2="115" y2="30" stroke={TENS} strokeWidth="5" strokeLinecap="round" />
              <line x1="10" y1="80" x2="115" y2="80" stroke={ONES} strokeWidth="4.5" strokeLinecap="round" />
              <line x1="10" y1="105" x2="115" y2="105" stroke={ONES} strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="25" cy="30" r="6" fill={HUNDREDS} stroke="#fff" strokeWidth="2.5" />
              <circle cx="25" cy="80" r="6" fill={TENS} stroke="#fff" strokeWidth="2.5" />
              <circle cx="25" cy="105" r="6" fill={TENS} stroke="#fff" strokeWidth="2.5" />
              <circle cx="70" cy="30" r="6" fill={TENS} stroke="#fff" strokeWidth="2.5" />
              <circle cx="95" cy="30" r="6" fill={TENS} stroke="#fff" strokeWidth="2.5" />
              <circle cx="70" cy="80" r="6" fill={ONES} stroke="#fff" strokeWidth="2.5" />
              <circle cx="70" cy="105" r="6" fill={ONES} stroke="#fff" strokeWidth="2.5" />
              <circle cx="95" cy="80" r="6" fill={ONES} stroke="#fff" strokeWidth="2.5" />
              <circle cx="95" cy="105" r="6" fill={ONES} stroke="#fff" strokeWidth="2.5" />
            </g>
            <line x1="111.1" y1="24" x2="111.1" y2="176" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 4" />
            <line x1="155.3" y1="24" x2="155.3" y2="176" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 4" />
            <text x="95.2" y="196" textAnchor="middle" fontSize="11" fontWeight="800" fill={HUNDREDS}>100s ×1</text>
            <text x="137.6" y="196" textAnchor="middle" fontSize="11" fontWeight="800" fill={TENS}>10s ×4</text>
            <text x="180.1" y="196" textAnchor="middle" fontSize="11" fontWeight="800" fill={ONES}>1s ×4</text>
            <text x="258" y="104" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1f2a44">= 144</text>
          </svg>
        </div>
      );
    case "bigDigits":
      return (
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center">
            <span className="font-display text-2xl font-extrabold text-[#1f2a44]">87 × 49</span>
            <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-2 text-center text-xs font-extrabold text-slate-700">
              <span className="rounded p-1" style={{ background: LINE.hundreds.soft, color: LINE.hundreds.ink }}>8×4 = 32</span>
              <span className="rounded p-1" style={{ background: LINE.tens.soft, color: LINE.tens.ink }}>8×9 = 72</span>
              <span className="rounded p-1" style={{ background: LINE.tens.soft, color: LINE.tens.ink }}>7×4 = 28</span>
              <span className="rounded p-1" style={{ background: LINE.ones.soft, color: LINE.ones.ink }}>7×9 = 63!</span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1 rounded-2xl bg-amber-50 p-3">
            <LazyLeo mood="thinking" size={80} />
            <span className="font-display text-xs font-extrabold text-amber-900">“63 dots?! Way too<br />many to count!”</span>
          </div>
        </div>
      );
    case "carryColumns":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex gap-2">
            {[
              { pl: "hundreds" as const, label: "Hundreds", work: "32 + 10", val: "42", carry: "" },
              { pl: "tens" as const, label: "Tens", work: "72+28+6", val: "6", carry: "(carry 10)" },
              { pl: "ones" as const, label: "Ones", work: "63 dots", val: "3", carry: "(carry 6)" },
            ].map((c) => (
              <div key={c.pl} className="flex w-24 flex-col items-center rounded-xl border p-2" style={{ background: LINE[c.pl].soft, borderColor: LINE[c.pl].color }}>
                <span className="text-[10px] font-black uppercase" style={{ color: LINE[c.pl].ink }}>{c.label}</span>
                <span className="text-xs font-bold text-slate-500">{c.work}</span>
                <span className="font-display text-2xl font-black" style={{ color: LINE[c.pl].ink }}>
                  {c.val} {c.carry && <span className="text-xs text-slate-500">{c.carry}</span>}
                </span>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-emerald-100 px-4 py-1.5 font-display text-lg font-extrabold text-emerald-800">
            Answer: 4,263 · Just like normal carrying!
          </div>
        </div>
      );
    case "threeByTwo":
      return (
        <div className="flex flex-col items-center gap-2">
          <svg viewBox="0 0 240 120" width={240} height={120}>
            {/* Top lines: 1 hundreds, 2 tens, 3 ones */}
            <line x1="50" y1="10" x2="50" y2="110" stroke={HUNDREDS} strokeWidth="5" strokeLinecap="round" />
            <line x1="90" y1="10" x2="90" y2="110" stroke={TENS} strokeWidth="4" strokeLinecap="round" />
            <line x1="110" y1="10" x2="110" y2="110" stroke={TENS} strokeWidth="4" strokeLinecap="round" />
            <line x1="150" y1="10" x2="150" y2="110" stroke={ONES} strokeWidth="3" strokeLinecap="round" />
            <line x1="165" y1="10" x2="165" y2="110" stroke={ONES} strokeWidth="3" strokeLinecap="round" />
            <line x1="180" y1="10" x2="180" y2="110" stroke={ONES} strokeWidth="3" strokeLinecap="round" />
            {/* Side lines: 2 tens, 1 ones */}
            <line x1="20" y1="40" x2="210" y2="40" stroke={TENS} strokeWidth="4" strokeLinecap="round" />
            <line x1="20" y1="60" x2="210" y2="60" stroke={TENS} strokeWidth="4" strokeLinecap="round" />
            <line x1="20" y1="90" x2="210" y2="90" stroke={ONES} strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="font-display text-base font-extrabold text-slate-700">123 × 21 = 3 groups crossing 2 groups!</span>
        </div>
      );
    case "threeByTwoColumns":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { col: "Thousands", math: "1 × 2", val: "2", c: THOUSANDS },
              { col: "Hundreds", math: "1×1 + 2×2", val: "5", c: HUNDREDS },
              { col: "Tens", math: "2×1 + 3×2", val: "8", c: TENS },
              { col: "Ones", math: "3 × 1", val: "3", c: ONES },
            ].map((col, i) => (
              <div key={i} className="flex flex-col items-center rounded-xl bg-white p-2 shadow-sm border" style={{ borderColor: col.c }}>
                <span className="text-[10px] font-black uppercase" style={{ color: col.c }}>{col.col}</span>
                <span className="text-[11px] font-bold text-slate-500">{col.math}</span>
                <span className="font-display text-2xl font-black" style={{ color: col.c }}>{col.val}</span>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-emerald-100 px-4 py-1.5 font-display text-lg font-extrabold text-emerald-800">
            Read from left to right: 2, 5, 8, 3 = 2,583!
          </div>
        </div>
      );
    case "threeByFour":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-2xl bg-amber-50 p-3 text-center border-2 border-amber-200">
            <span className="font-display text-xl font-black text-amber-900">213 × 1,214</span>
            <p className="text-xs font-bold text-slate-600 mt-1">3 groups of sticks crossing 4 groups of sticks</p>
            <div className="mt-2 flex justify-center gap-1">
              {["100,000s", "10,000s", "1,000s", "100s", "10s", "1s"].map((c, i) => (
                <span key={i} className="rounded-lg bg-[#1f2a44] px-1.5 py-1 text-[10px] font-black text-amber-300">
                  Col {6 - i}: {c}
                </span>
              ))}
            </div>
          </div>
          <span className="text-xs font-extrabold text-slate-500">3 groups + 4 groups - 1 = 6 diagonal columns!</span>
        </div>
      );
    case "megaColumns":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-2xl bg-sky-50 p-3 text-center border-2 border-sky-300">
            <span className="text-[11px] font-black uppercase tracking-widest text-sky-700">Leo's Universal Column Formula</span>
            <div className="mt-1 font-display text-2xl font-black text-[#1f2a44]">
              (Digits in A) + (Digits in B) − 1 = Columns
            </div>
            <p className="mt-1 text-xs font-bold text-slate-600">3 digits + 4 digits − 1 = 6 columns. It works every single time!</p>
          </div>
          <div className="flex gap-1.5">
            {["100k", "10k", "1k", "100", "10", "1"].map((c, i) => (
              <span key={i} className="flex h-9 w-10 items-center justify-center rounded-xl font-display text-xs font-black text-white" style={{ background: DOT[ORDER[i]].color }}>
                {c}
              </span>
            ))}
          </div>
        </div>
      );
  }
}

export default function Lesson({ level, seen, onClose }: { level: Level; /** Already read once: it may be closed early. */ seen: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  const s = level.slides[i];
  const last = i === level.slides.length - 1;

  const handleNext = () => {
    sound.next();
    if (last) onClose();
    else setI(i + 1);
  };

  const handleBack = () => {
    sound.next();
    setI(i - 1);
  };

  const handleSkip = () => {
    sound.next();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1f2a44]/70 p-3">
      <div className="pop flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-amber-400 px-5 py-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-amber-900/70">
              Trick {level.id} of {LEVELS.length}
            </div>
            <h2 className="font-display text-2xl font-extrabold leading-none text-[#1f2a44]">
              {level.emoji} {level.title}
            </h2>
          </div>
          {seen && (
            <button onClick={handleSkip} className="rounded-full bg-white/50 px-3 py-1 text-sm font-extrabold text-[#1f2a44] hover:bg-white/80">
              Close
            </button>
          )}
        </div>
        <div className="overflow-y-auto p-5">
          {s.lazy ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="flex min-h-[190px] flex-col items-center justify-between gap-2 rounded-2xl bg-slate-100 p-3">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-500">😩 The long way</span>
                <MarkView m={s.lazy.hard} />
                <span className="text-sm font-extrabold text-slate-500 text-center">{s.lazy.hardLabel}</span>
              </div>
              <div className="flex min-h-[190px] flex-col items-center justify-between gap-2 rounded-2xl bg-amber-100 p-3 ring-2 ring-amber-400">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-700">😎 Leo's lazy way</span>
                <MarkView m={s.lazy.easy} />
                <span className="text-sm font-extrabold text-amber-800 text-center">{s.lazy.easyLabel}</span>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[190px] items-center justify-center rounded-2xl bg-slate-50 p-3">
              {s.art && <ArtView a={s.art} />}
            </div>
          )}
          <p className="mt-4 text-lg font-bold leading-snug text-[#1f2a44]">{s.text}</p>
        </div>
        <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-3">
          <button onClick={handleBack} disabled={i === 0} className="rounded-2xl px-4 py-2 font-extrabold text-slate-500 hover:bg-slate-100 disabled:opacity-0">
            ← Back
          </button>
          <div className="flex flex-1 justify-center gap-2">
            {level.slides.map((_, k) => (
              <span key={k} className={`h-2.5 rounded-full transition-all ${k === i ? "w-6 bg-amber-500" : "w-2.5 bg-slate-200"}`} />
            ))}
          </div>
          <button onClick={handleNext} className="btn bg-emerald-500 border-emerald-700 px-6 py-2 text-white">
            {last ? "Let's play!" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}
