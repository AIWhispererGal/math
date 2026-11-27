import { useState, type ReactNode } from "react";
import type { BoardProps, Vals } from "../../kit/StepPlay";
import { playTone } from "../../shared/sound";
import { num, pairsNeeded, words, type NgData } from "./problems";

const INK = "#241b2f";
const GREY = "#9a94a0";
const W = 560;
const H = 380;

/** A number as a chip: white for light, ink for dark, grey for zero. */
function Chip({ x, y, r, n, dash, faded, label }: { x: number; y: number; r: number; n: number; dash?: boolean; faded?: boolean; label?: string | null }) {
  const fill = n === 0 ? GREY : n < 0 ? INK : "#fff";
  const text = label === undefined ? (dash ? num(n) : String(Math.abs(n))) : label;
  return (
    <g opacity={faded ? 0.28 : 1}>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth={r > 14 ? 3 : 2} />
      {text && (
        <text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r * (text.length > 2 ? 0.8 : 1.02)} fontWeight="800" fill={n > 0 ? INK : "#fff"}>
          {text}
        </text>
      )}
    </g>
  );
}

/** The slider: dark on the left, light on the right, grey zero in the middle. */
function Slider({
  range,
  dash,
  markers,
  hop,
  title,
}: {
  range: number;
  dash?: boolean;
  markers: { n: number; label: string; hot?: boolean }[];
  hop?: { from: number; to: number; label: string; pending?: boolean };
  title?: string;
}) {
  const x0 = 34;
  const x1 = W - 34;
  const y = 214;
  const step = (x1 - x0) / (2 * range);
  const X = (n: number) => W / 2 + n * step;
  const r = Math.min(15, step * 0.43);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A slider from dark ${range} through grey zero to light ${range}`}>
      <defs>
        <linearGradient id="ngFade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={INK} />
          <stop offset="0.5" stopColor={GREY} />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      {title && (
        <text x={W / 2} y={38} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
          {title}
        </text>
      )}
      <text x={x0 - 12} y={68} fontSize="15" fontWeight="800" fill="#6d5a74">
        ← darker · less
      </text>
      <text x={x1 + 12} y={68} textAnchor="end" fontSize="15" fontWeight="800" fill="#6d5a74">
        more · lighter →
      </text>
      <rect x={x0 - 14} y={y - 16} width={x1 - x0 + 28} height={32} rx={16} fill="url(#ngFade)" stroke={INK} strokeWidth="3" />
      {hop && (
        <g>
          <path
            d={`M ${X(hop.from)} ${y - 22} Q ${(X(hop.from) + X(hop.to)) / 2} ${y - 22 - Math.min(110, 40 + Math.abs(X(hop.to) - X(hop.from)) * 0.4)} ${X(hop.to)} ${y - 22}`}
            fill="none"
            stroke="#DB2777"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={hop.pending ? "9 8" : undefined}
          />
          <path
            d={`M ${X(hop.to)} ${y - 18} l ${hop.to > hop.from ? -13 : 13} -6 l ${hop.to > hop.from ? 4 : -4} -11 Z`}
            fill="#DB2777"
            stroke="#DB2777"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x={(X(hop.from) + X(hop.to)) / 2 - 62} y={y - 122} width={124} height={30} rx={15} fill="#fff" stroke="#DB2777" strokeWidth="2.5" />
          <text x={(X(hop.from) + X(hop.to)) / 2} y={y - 101} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
            {hop.label}
          </text>
        </g>
      )}
      {Array.from({ length: 2 * range + 1 }, (_, i) => {
        const n = i - range;
        return (
          <g key={n}>
            <line x1={X(n)} x2={X(n)} y1={y + 16} y2={y + 26} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
            <Chip x={X(n)} y={y + 30 + r} r={r} n={n} dash={dash} />
          </g>
        );
      })}
      {markers.map((m, i) => (
        <g key={i} style={{ transform: `translate(${X(m.n)}px, 0px)`, transition: "transform 220ms ease-out" }}>
          <path d={`M 0 ${y - 14} l -11 -16 h 22 Z`} fill={m.hot ? "#34d399" : "#FFC857"} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <circle cx={0} cy={y} r={9} fill={m.hot ? "#34d399" : "#FFC857"} stroke={INK} strokeWidth="3" />
          {m.label && (
            <>
              <rect x={-44} y={y + 78 + (i % 2) * 34} width={88} height={30} rx={10} fill="#fff" stroke={INK} strokeWidth="2.5" />
              <text x={0} y={y + 99 + (i % 2) * 34} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
                {m.label}
              </text>
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

function SetSpot({ target, submit }: { target: number; submit: (v: number) => void }) {
  const [at, setAt] = useState(0);
  const range = Math.max(6, Math.abs(target) + 2);
  const move = (d: number) => {
    playTone("pop");
    setAt((v) => Math.max(-range, Math.min(range, v + d)));
  };
  return (
    <div>
      <Slider range={range} markers={[{ n: at, label: words(at) }]} />
      <div className="board-tools">
        <span className="stepper">
          <button onClick={() => move(-1)} aria-label="One step darker">
            ◀
          </button>
          slide
          <button onClick={() => move(1)} aria-label="One step lighter">
            ▶
          </button>
        </span>
        <button className="pill-btn go" onClick={() => submit(at)}>
          Here ✓
        </button>
      </div>
    </div>
  );
}

/** Light chips on top, dark chips underneath. Pairs cancel to grey. */
function ChipRows({
  light,
  dark,
  cancelled = 0,
  gone = { light: 0, dark: 0 },
  caption,
  children,
}: {
  light: number;
  dark: number;
  /** pairs already cancelled (shown grey) */
  cancelled?: number;
  /** chips taken away from the right-hand end of a row */
  gone?: { light: number; dark: number };
  caption?: string;
  children?: ReactNode;
}) {
  const most = Math.max(light, dark, 1);
  const s = Math.min(54, (W - 150) / most);
  const r = s * 0.4;
  const x0 = 120 + s / 2;
  const row = (count: number, y: number, n: 1 | -1, removed: number) =>
    Array.from({ length: count }, (_, i) => {
      const paired = i < cancelled;
      const taken = i >= count - removed;
      const cx = x0 + i * s;
      return (
        <g key={i}>
          <Chip x={cx} y={y} r={r} n={paired ? 0 : n} label={null} faded={paired || taken} />
          {taken && <path d={`M ${cx - r * 0.7} ${y - r * 0.7} L ${cx + r * 0.7} ${y + r * 0.7} M ${cx + r * 0.7} ${y - r * 0.7} L ${cx - r * 0.7} ${y + r * 0.7}`} stroke="#B91C1C" strokeWidth="3" strokeLinecap="round" />}
        </g>
      );
    });
  const yL = 120;
  const yD = 120 + Math.max(s, 62);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${light} light chips and ${dark} dark chips`}>
      {caption && (
        <text x={W / 2} y={40} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
          {caption}
        </text>
      )}
      <text x={104} y={yL + 6} textAnchor="end" fontSize="17" fontWeight="800" fill={INK}>
        light
      </text>
      <text x={104} y={yD + 6} textAnchor="end" fontSize="17" fontWeight="800" fill={INK}>
        dark
      </text>
      {/* links between chips that cancel */}
      {Array.from({ length: Math.min(light, dark) }, (_, i) => {
        return i < cancelled ? <line key={i} x1={x0 + i * s} x2={x0 + i * s} y1={yL + r} y2={yD - r} stroke={GREY} strokeWidth="4" strokeDasharray="3 5" strokeLinecap="round" /> : null;
      })}
      {row(light, yL, 1, gone.light)}
      {row(dark, yD, -1, gone.dark)}
      {children}
    </svg>
  );
}

function CancelChips({ light, dark, dash, done, submit }: { light: number; dark: number; dash?: boolean; done: number | undefined; submit: (v: number) => void }) {
  const [live, setLive] = useState(0);
  const cancelled = done ?? live;
  const max = Math.min(light, dark);
  return (
    <div>
      <ChipRows light={light} dark={dark} cancelled={cancelled} caption={dash ? `${light} + (−${dark})` : `light ${light} and dark ${dark}`}>
        <text x={W / 2} y={H - 40} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
          {cancelled === 0 ? "a light and a dark make grey zero" : `${cancelled} ${cancelled === 1 ? "pair" : "pairs"} cancelled to grey`}
        </text>
      </ChipRows>
      {done === undefined && (
        <div className="board-tools">
          <button
            className="pill-btn"
            disabled={live >= max}
            onClick={() => {
              playTone("trade");
              setLive(live + 1);
            }}
          >
            Cancel a pair
          </button>
          <button className="pill-btn go" onClick={() => submit(live)}>
            Done ✓
          </button>
        </div>
      )}
    </div>
  );
}

function TakeChips({ a, b, vals, index, active, submit }: { a: number; b: number; vals: Vals; index: number; active: boolean; submit: (v: number) => void }) {
  const [live, setLive] = useState(0);
  const need = pairsNeeded(a, b);
  const added = need > 0 ? vals.added ?? live : 0;
  const taken = index >= (need > 0 ? 2 : 1);
  const light = Math.max(a, 0) + added;
  const dark = Math.max(-a, 0) + added;
  const n = Math.abs(b);
  return (
    <div>
      <ChipRows light={light} dark={dark} gone={taken ? { light: b > 0 ? n : 0, dark: b < 0 ? n : 0 } : undefined} caption={`${num(a)} − ${b < 0 ? `(${num(b)})` : num(b)}`}>
        <text x={W / 2} y={H - 40} textAnchor="middle" fontSize="17" fontWeight="800" fill="#6d5a74">
          {taken ? `${n} ${b < 0 ? "dark" : "light"} taken away` : added > 0 ? `${added} zero ${added === 1 ? "pair" : "pairs"} added. Still worth ${words(a)}.` : `this is ${words(a)}`}
        </text>
      </ChipRows>
      {active && (
        <div className="board-tools">
          <button
            className="pill-btn"
            disabled={live >= 9}
            onClick={() => {
              playTone("trade");
              setLive(live + 1);
            }}
          >
            Add a zero pair
          </button>
          <button className="pill-btn go" onClick={() => submit(live)}>
            Enough ✓
          </button>
        </div>
      )}
    </div>
  );
}

/** |a| groups of |b| chips. Each dash in the question flips the color once. */
function TimesBoard({ a, b, vals, index }: { a: number; b: number; vals: Vals; index: number }) {
  const rows = Math.abs(a);
  const cols = Math.abs(b);
  const flips = (a < 0 ? 1 : 0) + (b < 0 ? 1 : 0);
  const shownFlips = vals.kind !== undefined ? flips : 0;
  const sign = shownFlips === 1 ? -1 : 1;
  const s = Math.min(50, 300 / Math.max(cols, 3), 230 / Math.max(rows, 2));
  const x0 = (W - cols * s) / 2 + s / 2;
  const y0 = 70 + (240 - rows * s) / 2 + s / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${rows} groups of ${cols} chips`}>
      <text x={W / 2} y={38} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
        {num(a)} × {b < 0 ? `(${num(b)})` : num(b)}
      </text>
      {Array.from({ length: rows }, (_, r) => (
        <g key={r}>
          <rect x={x0 - s / 2 - 4} y={y0 + r * s - s / 2 + 3} width={cols * s + 8} height={s - 6} rx={(s - 6) / 2} fill="none" stroke="#cdbcae" strokeWidth="2" strokeDasharray="4 4" />
          {Array.from({ length: cols }, (_, c) => (
            <Chip key={c} x={x0 + c * s} y={y0 + r * s} r={s * 0.34} n={sign} label={null} />
          ))}
        </g>
      ))}
      <text x={W / 2} y={H - 26} textAnchor="middle" fontSize="18" fontWeight="800" fill="#6d5a74">
        {index < 2
          ? `${rows} ${rows === 1 ? "group" : "groups"} of ${cols}. Colors come next.`
          : vals.kind === undefined
          ? `${flips} ${flips === 1 ? "dash" : "dashes"}: ${flips === 1 ? "flip once" : flips === 2 ? "flip twice" : "no flips"}`
          : flips === 2
          ? "flipped twice: back to light"
          : flips === 1
          ? "flipped once: dark"
          : "no flips: light"}
      </text>
    </svg>
  );
}

export function NgBoard({ data, vals, index, step, submit }: BoardProps<NgData>) {
  const active = step?.kind === "board";
  if (data.t === "spot") {
    if (data.mode === "set" && active) return <SetSpot target={data.n} submit={submit} />;
    const range = Math.max(6, Math.abs(data.n) + 2);
    const known = data.mode === "set" || vals.rk !== undefined;
    const sized = data.mode === "set" || data.n === 0 || vals.rn !== undefined;
    return <Slider range={range} markers={[{ n: data.n, label: sized ? words(data.n) : known ? `${data.n < 0 ? "dark" : "light"} ?` : "?", hot: sized }]} />;
  }
  if (data.t === "cmp") {
    const range = Math.max(6, Math.abs(data.a) + 1, Math.abs(data.b) + 1);
    const hi = Math.max(data.a, data.b);
    return (
      <Slider
        range={range}
        dash={data.dash}
        markers={[data.a, data.b].sort((p, q) => p - q).map((n) => ({ n, label: data.dash ? num(n) : words(n), hot: index >= 1 && n === hi }))}
      />
    );
  }
  if (data.t === "chips") return <CancelChips light={data.light} dark={data.dark} dash={data.dash} done={vals.pairs} submit={submit} />;
  if (data.t === "dash") {
    return <Slider range={Math.max(6, Math.abs(data.n) + 2)} dash={index >= 1} markers={[{ n: data.n, label: index >= 1 ? num(data.n) : words(data.n), hot: index >= 1 }]} title={index >= 1 ? `${words(data.n)} = ${num(data.n)}` : words(data.n)} />;
  }
  if (data.t === "hop") {
    const off = data.flip ? 1 : 0;
    const end = data.a + data.b;
    const range = Math.max(6, Math.abs(data.a) + 1, Math.abs(end) + 1);
    const chosen = vals.dir !== undefined;
    const landed = index >= off + (end === 0 ? 2 : 3);
    return (
      <Slider
        range={range}
        dash
        title={data.flip && index < 1 ? undefined : `${num(data.a)} + ${data.b < 0 ? `(${num(data.b)})` : num(data.b)}`}
        markers={[{ n: data.a, label: "start" }, ...(landed ? [{ n: end, label: num(end), hot: true }] : [])]}
        hop={chosen ? { from: data.a, to: end, label: `${Math.abs(data.b)} ${Math.abs(data.b) === 1 ? "step" : "steps"} ${data.b < 0 ? "darker" : "lighter"}`, pending: !landed } : undefined}
      />
    );
  }
  if (data.t === "take") return <TakeChips a={data.a} b={data.b} vals={vals} index={index} active={active} submit={submit} />;
  return <TimesBoard a={data.a} b={data.b} vals={vals} index={index} />;
}
