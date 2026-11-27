import type { ReactNode } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { PLACES } from "../../shared/places";
import { dec, digitAt, type DcData } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;
const PINK = "#F9A8D4";
const BLUE = "#7DD3FC";
const BOTH = "#A78BFA";

/** Column x-positions for a list of places (biggest first), with a gap for the fence after the ones. */
function columns(places: number[], cw: number) {
  const fence = places.includes(0) && places.includes(-1) ? 26 : 0;
  const total = places.length * cw + fence;
  const x0 = (W - total) / 2;
  const xs = new Map<number, number>();
  places.forEach((p, i) => xs.set(p, x0 + i * cw + (p < 0 ? fence : 0)));
  return { X: (p: number) => xs.get(p) ?? 0, fenceX: x0 + places.filter((p) => p >= 0).length * cw + fence / 2, hasFence: fence > 0 };
}

/** The decimal fence: a little wooden post. It never moves. */
function Fence({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g>
      <rect x={x - 6} y={y} width={12} height={h} rx={5} fill="#f5b942" stroke="#8a5a0a" strokeWidth="2.5" />
      <circle cx={x} cy={y + h + 16} r={6} fill={INK} />
    </g>
  );
}

function ColumnHeads({ places, cw, y, h, X }: { places: number[]; cw: number; y: number; h: number; X: (p: number) => number }) {
  return (
    <>
      {places.map((p) => (
        <g key={p}>
          <rect x={X(p) + 4} y={y} width={cw - 8} height={h} rx={14} fill={PLACES[p].soft} stroke={INK} strokeWidth="2.5" />
          <text x={X(p) + cw / 2} y={y + 20} textAnchor="middle" fontSize="12" fontWeight="800" fill={PLACES[p].ink}>
            {PLACES[p].short}
          </text>
        </g>
      ))}
    </>
  );
}

/** A digit in its column, in the column's color. */
const Digit = ({ x, y, cw, p, children, size = 44, ghost }: { x: number; y: number; cw: number; p: number; children: ReactNode; size?: number; ghost?: boolean }) => (
  <text x={x + cw / 2} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={ghost ? "#c9b8a6" : PLACES[p].ink}>
    {children}
  </text>
);

function ReadBoard({ h, done }: { h: number; done: boolean }) {
  const places = [0, -1, -2];
  const cw = 110;
  const { X, fenceX } = columns(places, cw);
  const top = 30;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Dots in the ones, tenths and hundredths columns">
      <ColumnHeads places={places} cw={cw} y={top} h={230} X={X} />
      {places.map((p) => {
        const d = digitAt(h, p);
        const r = p === 0 ? 15 : p === -1 ? 12 : 9;
        return (
          <g key={p}>
            {Array.from({ length: d }, (_, i) => (
              <circle key={i} cx={X(p) + cw / 2 + ((i % 3) - 1) * 30} cy={top + 52 + Math.floor(i / 3) * 34} r={r} fill={PLACES[p].color} stroke={INK} strokeWidth="2.2" />
            ))}
            {(p > -2 || digitAt(h, -2) > 0) && (
              <>
                <rect x={X(p) + 22} y={top + 246} width={cw - 44} height={62} rx={12} fill="#fff" stroke={INK} strokeWidth="2.5" />
                <Digit x={X(p)} y={top + 293} cw={cw} p={p} ghost={!done}>
                  {done ? d : "?"}
                </Digit>
              </>
            )}
          </g>
        );
      })}
      <Fence x={fenceX} y={top - 6} h={300} />
    </svg>
  );
}

/** Rows of digits lined up at the fence. */
function Rows({
  places,
  rows,
  hot,
  bar,
  carries,
}: {
  places: number[];
  rows: { label?: string; digits: (number | string | null)[]; ghost?: boolean[] }[];
  /** a column to ring */
  hot?: number;
  /** draw a sum line above this row */
  bar?: number;
  /** little traded 1s above a column */
  carries?: number[];
}) {
  const cw = Math.min(92, 460 / places.length);
  const { X, fenceX, hasFence } = columns(places, cw);
  const top = 40;
  const rh = 78;
  const height = rows.length * rh + 34;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Numbers lined up in place columns at the decimal fence">
      <ColumnHeads places={places} cw={cw} y={top} h={height} X={X} />
      {hot !== undefined && <rect x={X(hot) + 1} y={top - 3} width={cw - 2} height={height + 6} rx={16} fill="none" stroke="#FFC857" strokeWidth="6" />}
      {carries?.map((p) => (
        <text key={p} x={X(p) + cw - 18} y={top + 44} textAnchor="middle" fontSize="18" fontWeight="800" fill="#B45309">
          +1
        </text>
      ))}
      {rows.map((row, r) => (
        <g key={r}>
          {bar === r && <line x1={X(places[0]) - 30} x2={X(places[places.length - 1]) + cw + 6} y1={top + 34 + r * rh} y2={top + 34 + r * rh} stroke={INK} strokeWidth="4" strokeLinecap="round" />}
          {row.label && (
            <text x={X(places[0]) - 14} y={top + 84 + r * rh} textAnchor="end" fontSize="34" fontWeight="800" fill={INK}>
              {row.label}
            </text>
          )}
          {places.map((p, i) =>
            row.digits[i] === null ? null : (
              <Digit key={p} x={X(p)} y={top + 86 + r * rh} cw={cw} p={p} ghost={row.ghost?.[i]}>
                {row.digits[i]}
              </Digit>
            )
          )}
        </g>
      ))}
      {hasFence && <Fence x={fenceX} y={top - 8} h={height + 6} />}
    </svg>
  );
}

/** The place of the first digit that is not zero: 0 for 3.4, -1 for 0.25 … */
const leadPlace = (h: number) => String(Math.round(h)).length - 3;
/** The smallest place that is not empty, never left of the ones. */
const lastPlace = (h: number) => (h % 10 ? -2 : h % 100 ? -1 : 0);

function SlideBoard({ h, steps, dir, vals, done }: { h: number; steps: 1 | 2; dir: "×" | "÷"; vals: Vals; done: boolean }) {
  const places = [2, 1, 0, -1, -2];
  const cw = 86;
  const { X, fenceX } = columns(places, cw);
  const slid = vals.n !== undefined;
  const shift = slid ? (dir === "×" ? steps : -steps) : 0;
  const out = dir === "×" ? h * 10 ** steps : h / 10 ** steps;
  const now = slid ? out : h;
  const top = 46;
  // the digits that travel: from the first digit that is not zero to the last
  const travelling = places.filter((p) => p <= leadPlace(h) && p >= lastPlace(h));
  const landed = new Set(travelling.map((p) => p + shift));
  // zeros that hold the empty spots between the fence and the digits
  const zeros = places.filter((p) => p <= Math.max(0, leadPlace(now)) && p >= lastPlace(now) && !landed.has(p));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The digits of ${dec(h)} in place columns`}>
      <text x={W / 2} y={30} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {dec(h)} {dir} {10 ** steps}
        {done ? ` = ${dec(out)}` : ""}
      </text>
      <ColumnHeads places={places} cw={cw} y={top} h={170} X={X} />
      {zeros.map((p) => (
        <Digit key={`z${p}`} x={X(p)} y={top + 118} cw={cw} p={p} size={56} ghost>
          0
        </Digit>
      ))}
      {travelling.map((p) => (
        <g key={p} style={{ transform: `translate(${X(p + shift)}px, 0px)`, transition: "transform 900ms cubic-bezier(.3,.9,.3,1)" }}>
          <text x={cw / 2} y={top + 118} textAnchor="middle" fontSize="56" fontWeight="800" fill={PLACES[p + shift].ink} style={{ transition: "fill 900ms" }}>
            {digitAt(h, p)}
          </text>
        </g>
      ))}
      <Fence x={fenceX} y={top - 8} h={180} />
      <text x={W / 2} y={top + 244} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
        {slid ? `every digit slid ${steps} ${steps === 1 ? "column" : "columns"} ${dir === "×" ? "left" : "right"}. The fence stayed.` : "the fence never moves. the digits do."}
      </text>
    </svg>
  );
}

/** A 10 by 10 square. Each little square is one hundredth. */
function Grid({ fill, children }: { fill: (col: number, row: number) => string | null; children?: ReactNode }) {
  const x = 40;
  const y = 40;
  const s = 30;
  const cells: ReactNode[] = [];
  for (let c = 0; c < 10; c++)
    for (let r = 0; r < 10; r++) {
      const color = fill(c, r);
      cells.push(<rect key={`${c}-${r}`} x={x + c * s} y={y + r * s} width={s} height={s} fill={color ?? "#fff"} stroke={INK} strokeWidth="1" opacity={color ? 1 : 0.9} />);
    }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A square cut into 100 little squares">
      {cells}
      <rect x={x} y={y} width={s * 10} height={s * 10} fill="none" stroke={INK} strokeWidth="4" rx="3" />
      {children}
    </svg>
  );
}

const Legend = ({ items }: { items: { color: string; text: string }[] }) => (
  <>
    {items.map((l, i) => (
      <g key={l.text}>
        <rect x={364} y={70 + i * 44} width={26} height={26} rx={6} fill={l.color} stroke={INK} strokeWidth="2.5" />
        <text x={400} y={90 + i * 44} fontSize="18" fontWeight="800" fill={INK}>
          {l.text}
        </text>
      </g>
    ))}
  </>
);

/** k groups of some tenths, then packed into rows of ten so the wholes show. */
function WholeBoard({ k, tenths, packed }: { k: number; tenths: number; packed: boolean }) {
  const s = 40;
  const x0 = 80;
  const y0 = 56;
  const total = k * tenths;
  const blocks: ReactNode[] = [];
  for (let i = 0; i < total; i++) {
    const g = Math.floor(i / tenths);
    const x = packed ? x0 + (i % 10) * s : x0 + (i % tenths) * s;
    const y = packed ? y0 + Math.floor(i / 10) * (s + 14) : y0 + g * (s + 14);
    blocks.push(
      <g key={i} style={{ transform: `translate(${x}px, ${y}px)`, transition: "transform 800ms cubic-bezier(.3,.9,.3,1)" }}>
        <rect width={s - 3} height={s} rx={5} fill={PLACES[-1].color} stroke={INK} strokeWidth="2" opacity={0.55 + 0.45 * ((g % 2) as number)} />
      </g>
    );
  }
  const rows = packed ? Math.ceil(total / 10) : k;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${k} groups of ${tenths} tenths`}>
      <text x={W / 2} y={34} textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>
        {packed ? `${total} tenths, packed in rows of ten` : `${k} groups of ${tenths} tenths`}
      </text>
      {packed &&
        Array.from({ length: rows }, (_, r) => (
          <g key={r}>
            <rect x={x0 - 5} y={y0 + r * (s + 14) - 5} width={10 * s + 7} height={s + 10} rx={9} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 5" />
            <text x={x0 + 10 * s + 14} y={y0 + r * (s + 14) + 27} fontSize="16" fontWeight="800" fill={INK}>
              {(r + 1) * 10 <= total ? "1 whole" : ""}
            </text>
          </g>
        ))}
      {blocks}
    </svg>
  );
}

export function DcBoard({ data, vals, index }: BoardProps<DcData>) {
  if (data.t === "read") return <ReadBoard h={data.h} done={index >= 1} />;
  if (data.t === "zero") {
    const places = [0, -1, -2];
    const row = (h: number, pad: boolean) => ({ digits: places.map((p) => (p === -2 && !pad && h % 10 === 0 ? null : digitAt(h, p))), ghost: places.map((p) => pad && p === -2) });
    return index >= 1 ? <Rows places={places} rows={[row(data.h, false), row(data.h, true)]} hot={-1} /> : <Rows places={places} rows={[row(data.h, false)]} />;
  }
  if (data.t === "cmp") {
    const places = [0, -1, -2];
    // pad the shorter number with a ghost zero so the columns line up
    const row = (h: number) => ({ digits: places.map((p) => digitAt(h, p)), ghost: places.map((p) => p === -2 && h % 10 === 0) });
    return <Rows places={places} rows={[row(data.a), row(data.b)]} hot={vals.col} />;
  }
  if (data.t === "slide") return <SlideBoard h={data.h} steps={data.steps} dir={data.dir} vals={vals} done={index >= 3} />;
  if (data.t === "add") {
    const res = data.op === "+" ? data.a + data.b : data.a - data.b;
    const big = Math.max(data.a, data.b, res) >= 1000;
    const places = big ? [1, 0, -1, -2] : [0, -1, -2];
    const two = data.a % 10 !== 0 || data.b % 10 !== 0;
    const used = two ? places : places.filter((p) => p !== -2);
    const num = (h: number) => ({ digits: used.map((p) => (p > 0 && h < 1000 ? null : digitAt(h, p))), ghost: used.map((p) => p === -2 && h % 10 === 0) });
    const carries: number[] = [];
    const answer = used.map((p) => {
      const got = vals[`c${p}`];
      if (got === undefined) return "?";
      if (got >= 10 && used.includes(p + 1)) carries.push(p + 1);
      return got % 10;
    });
    return (
      <Rows
        places={used}
        rows={[num(data.a), { ...num(data.b), label: data.op }, { digits: answer, ghost: answer.map((d) => d === "?") }]}
        bar={2}
        carries={carries}
      />
    );
  }
  if (data.t === "grid") {
    return (
      <Grid fill={(c, r) => (c < data.a && r < data.b ? BOTH : c < data.a ? PINK : r < data.b ? BLUE : null)}>
        <Legend
          items={[
            { color: PINK, text: `pink: 0.${data.a}` },
            { color: BLUE, text: `blue: 0.${data.b}` },
            { color: BOTH, text: vals.n !== undefined ? `both: ${data.a * data.b}` : "both colors" },
          ]}
        />
        {index >= 2 && (
          <text x={455} y={262} textAnchor="middle" fontSize="40" fontWeight="800" fill={INK}>
            {dec(data.a * data.b)}
          </text>
        )}
      </Grid>
    );
  }
  if (data.t === "whole") return <WholeBoard k={data.k} tenths={data.tenths} packed={vals.n !== undefined} />;
  // same: decimal = fraction = percent
  const names = [dec(data.h), vals.f !== undefined ? `${data.h}/100` : "?/100", vals.p !== undefined ? `${data.h}%` : "?%"];
  return (
    <Grid fill={(c, r) => (c * 10 + r < data.h ? PINK : null)}>
      {names.map((t, i) => (
        <g key={i}>
          <rect x={372} y={64 + i * 70} width={160} height={52} rx={14} fill="#fff" stroke={INK} strokeWidth="3" />
          <text x={452} y={99 + i * 70} textAnchor="middle" fontSize="26" fontWeight="800" fill={t.includes("?") ? "#c9b8a6" : INK}>
            {t}
          </text>
        </g>
      ))}
      <text x={452} y={300} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
        same amount, three names
      </text>
    </Grid>
  );
}
