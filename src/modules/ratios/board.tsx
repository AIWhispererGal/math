import type { BoardProps, Vals } from "../../kit/StepPlay";
import type { Col, RtData } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;
const TOPC = "#FFC857";
const BOTC = "#7DD3FC";
const PINK = "#F9A8D4";
/** If a row is named after a color, paint it that color. */
const NAMED: Record<string, string> = { red: "#EF6A5B", white: "#ffffff", blue: "#60A5FA", yellow: "#FFC857", juice: "#FB923C", water: "#7DD3FC" };
const tone = (name: string, fallback: string) => NAMED[name] ?? fallback;

/** Two rows that always grow together. Arrows say what was done to both rows. */
function Table({ top, bot, cols, vals }: { top: string; bot: string; cols: Col[]; vals: Vals }) {
  const left = 150;
  const cw = Math.min(110, (W - left - 20) / cols.length);
  const yT = 150;
  const rh = 74;
  const cell = (c: Col, i: number, row: "x" | "y") => {
    const hidden = c.ask === row && vals[`c${i}`] === undefined;
    return hidden ? "?" : String(row === "x" ? c.x : c.y);
  };
  // a column is only drawn once the one before it is finished
  const shown = cols.filter((_, i) => i === 0 || !cols[i - 1].ask || vals[`c${i - 1}`] !== undefined);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A table of ${top} and ${bot}`}>
      <rect x={14} y={yT} width={left - 22} height={rh} rx={14} fill={tone(top, TOPC)} stroke={INK} strokeWidth="3" />
      <rect x={14} y={yT + rh + 8} width={left - 22} height={rh} rx={14} fill={tone(bot, BOTC)} stroke={INK} strokeWidth="3" />
      {[top, bot].map((t, r) => (
        <text key={r} x={14 + (left - 22) / 2} y={yT + r * (rh + 8) + rh / 2 + 6} textAnchor="middle" fontSize={t.length > 9 ? 15 : 18} fontWeight="800" fill={INK}>
          {t}
        </text>
      ))}
      {shown.map((c, i) => {
        const x = left + i * cw;
        return (
          <g key={i}>
            {c.how && (
              <>
                <path d={`M ${x - cw / 2 + 8} ${yT - 14} Q ${x} ${yT - 62} ${x + cw / 2 - 8} ${yT - 14}`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
                <path d={`M ${x + cw / 2 - 4} ${yT - 8} l -13 -3 l 8 -10 Z`} fill={INK} />
                <rect x={x - 28} y={yT - 78} width={56} height={28} rx={14} fill="#fff" stroke={INK} strokeWidth="2.5" />
                <text x={x} y={yT - 58} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
                  {c.how}
                </text>
                <path d={`M ${x - cw / 2 + 8} ${yT + 2 * rh + 22} Q ${x} ${yT + 2 * rh + 66} ${x + cw / 2 - 8} ${yT + 2 * rh + 22}`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
                <path d={`M ${x + cw / 2 - 4} ${yT + 2 * rh + 16} l -13 3 l 8 10 Z`} fill={INK} />
                <text x={x} y={yT + 2 * rh + 76} textAnchor="middle" fontSize="15" fontWeight="800" fill="#6d5a74">
                  {c.how}
                </text>
              </>
            )}
            {(["x", "y"] as const).map((row, r) => {
              const t = cell(c, i, row);
              return (
                <g key={row}>
                  <rect x={x + 5} y={yT + r * (rh + 8)} width={cw - 10} height={rh} rx={14} fill="#fff" stroke={INK} strokeWidth="3" />
                  <text x={x + cw / 2} y={yT + r * (rh + 8) + rh / 2 + 12} textAnchor="middle" fontSize="32" fontWeight="800" fill={t === "?" ? "#c9b8a6" : INK}>
                    {t}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      <text x={W / 2} y={34} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
        whatever you do to one row, do to the other
      </text>
    </svg>
  );
}

/** Two mixes drawn as rows of chips, so "same top row" is easy to see. */
function Mixes({ top, bot, a, b, k, scaled }: { top: string; bot: string; a: [number, number]; b: [number, number]; k: number; scaled: boolean }) {
  const A: [number, number] = scaled ? [a[0] * k, a[1] * k] : a;
  const rows: { name: string; mix: [number, number]; y: number }[] = [
    { name: scaled ? `Mix A × ${k}` : "Mix A", mix: A, y: 70 },
    { name: "Mix B", mix: b, y: 220 },
  ];
  const most = Math.max(A[0], A[1], b[0], b[1]);
  const s = Math.min(36, 380 / most);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mix A: ${A[0]} ${top} and ${A[1]} ${bot}. Mix B: ${b[0]} ${top} and ${b[1]} ${bot}.`}>
      {rows.map((r) => (
        <g key={r.name}>
          <text x={20} y={r.y - 12} fontSize="18" fontWeight="800" fill={INK}>
            {r.name}: {r.mix[0]} {top} to {r.mix[1]} {bot}
          </text>
          {[0, 1].map((row) =>
            Array.from({ length: r.mix[row] }, (_, i) => (
              <circle key={`${row}-${i}`} cx={150 + i * s + s / 2} cy={r.y + 22 + row * 42} r={Math.min(15, s * 0.42)} fill={row === 0 ? tone(top, TOPC) : tone(bot, BOTC)} stroke={INK} strokeWidth="2.2" />
            ))
          )}
          <text x={136} y={r.y + 28} textAnchor="end" fontSize="15" fontWeight="800" fill={INK}>
            {top}
          </text>
          <text x={136} y={r.y + 70} textAnchor="end" fontSize="15" fontWeight="800" fill={INK}>
            {bot}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Grid({ n, vals }: { n: number; vals: Vals }) {
  const x = 40;
  const y = 40;
  const s = 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A square of 100 little squares, some shaded">
      {Array.from({ length: 100 }, (_, i) => {
        const c = Math.floor(i / 10);
        const r = i % 10;
        return <rect key={i} x={x + c * s} y={y + r * s} width={s} height={s} fill={i < n ? PINK : "#fff"} stroke={INK} strokeWidth="1" />;
      })}
      <rect x={x} y={y} width={300} height={300} fill="none" stroke={INK} strokeWidth="4" rx="3" />
      {[
        { t: vals.p !== undefined ? `${n}%` : "?%", label: "shaded", fill: PINK },
        { t: vals.rest !== undefined ? `${100 - n}%` : "?%", label: "not shaded", fill: "#fff" },
      ].map((b, i) => (
        <g key={i}>
          <rect x={376} y={70 + i * 110} width={150} height={60} rx={14} fill={b.fill} stroke={INK} strokeWidth="3" />
          <text x={451} y={110 + i * 110} textAnchor="middle" fontSize="28" fontWeight="800" fill={b.t.includes("?") ? "#8a7a86" : INK}>
            {b.t}
          </text>
          <text x={451} y={152 + i * 110} textAnchor="middle" fontSize="15" fontWeight="800" fill="#6d5a74">
            {b.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** The total as ten equal blocks. Each block is 10%. */
function Blocks({ total, pct, unit, sale, vals }: { total: number; pct: number; unit: string; sale?: "off" | "more"; vals: Vals }) {
  const x = 30;
  const y = 120;
  const bw = 50;
  const bh = 90;
  const block = total / 10;
  const known = vals.block !== undefined;
  const whole = Math.floor(pct / 10);
  const half = pct % 10 === 5;
  const show = (v: number) => (unit === "$" ? `$${v}` : unit ? `${v} ${unit}` : String(v));
  const part = (total * pct) / 100;
  const partKnown = whole + (half ? 1 : 0) === 1 ? (half ? vals.half !== undefined : known) : half && whole > 0 ? vals.part !== undefined : vals.whole !== undefined;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${total} cut into ten equal blocks, with ${pct} percent marked`}>
      <text x={W / 2} y={40} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
        all of it: {show(total)} = 100%
      </text>
      <path d={`M ${x} ${y - 14} v -10 H ${x + 10 * bw} v 10`} fill="none" stroke={INK} strokeWidth="2.5" />
      {Array.from({ length: 10 }, (_, i) => {
        const full = i < whole;
        const isHalf = half && i === whole;
        return (
          <g key={i}>
            <rect x={x + i * bw} y={y} width={bw} height={bh} fill={full ? PINK : "#fff"} stroke={INK} strokeWidth="2.5" />
            {isHalf && <rect x={x + i * bw + 1} y={y + 1} width={bw / 2 - 1} height={bh - 2} fill={PINK} />}
            <text x={x + i * bw + bw / 2} y={y + 28} textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
              10%
            </text>
            <text x={x + i * bw + bw / 2} y={y + 64} textAnchor="middle" fontSize={String(block).length > 2 ? 15 : 20} fontWeight="800" fill={known ? INK : "#c9b8a6"}>
              {known ? block : "?"}
            </text>
          </g>
        );
      })}
      <rect x={x} y={y} width={10 * bw} height={bh} fill="none" stroke={INK} strokeWidth="4" rx="3" />
      <path d={`M ${x} ${y + bh + 12} v 10 H ${x + (pct / 10) * bw} v -10`} fill="none" stroke="#DB2777" strokeWidth="3.5" strokeLinejoin="round" />
      <text x={x + ((pct / 10) * bw) / 2} y={y + bh + 48} textAnchor="middle" fontSize="20" fontWeight="800" fill="#9D174D">
        {pct}%{partKnown ? ` = ${show(part)}` : ""}
      </text>
      {sale && (
        <text x={W / 2} y={H - 34} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
          {sale === "off" ? `price after ${pct}% off: ` : `after adding ${pct}%: `}
          {vals.end !== undefined ? show(sale === "off" ? total - part : total + part) : "?"}
        </text>
      )}
    </svg>
  );
}

export function RtBoard({ data, vals }: BoardProps<RtData>) {
  if (data.t === "table") return <Table top={data.top} bot={data.bot} cols={data.cols} vals={vals} />;
  if (data.t === "same") return <Mixes top={data.top} bot={data.bot} a={data.a} b={data.b} k={data.k} scaled={vals.s !== undefined} />;
  if (data.t === "grid") return <Grid n={data.n} vals={vals} />;
  return <Blocks total={data.total} pct={data.pct} unit={data.unit} sale={data.sale} vals={vals} />;
}
