import type { ReactNode } from "react";
import type { Vals } from "../../kit/StepPlay";
import { COVER, type AlData, type Cover } from "./problems";

const INK = "#241b2f";
const SUN = "#FFC857";
const W = 560;
const H = 380;
const SOFT = "#6d5a74";

/* ---------- things that hide a number ---------- */
/** A heap of grain nobody has counted. */
function Heap({ x, y, s, label }: { x: number; y: number; s: number; label: string }) {
  return (
    <g>
      <path d={`M ${x} ${y + s} Q ${x + s * 0.06} ${y + s * 0.5} ${x + s * 0.34} ${y + s * 0.24} Q ${x + s * 0.5} ${y + s * 0.08} ${x + s * 0.66} ${y + s * 0.24} Q ${x + s * 0.94} ${y + s * 0.5} ${x + s} ${y + s} Z`} fill="#E9C46A" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {[
        [0.3, 0.52],
        [0.62, 0.44],
        [0.2, 0.8],
        [0.78, 0.74],
        [0.46, 0.3],
        [0.5, 0.86],
        [0.84, 0.9],
        [0.12, 0.93],
      ].map(([dx, dy], i) => (
        <ellipse key={i} cx={x + s * dx} cy={y + s * dy} rx={s * 0.035} ry={s * 0.022} fill="#B7791F" transform={`rotate(${i * 40} ${x + s * dx} ${y + s * dy})`} />
      ))}
      <Tag x={x + s / 2} y={y + s * 0.68} s={s} label={label} />
    </g>
  );
}

/** A wrapped gift. Red wrapping and blue wrapping hide different numbers. */
function Gift({ x, y, s, label, blue }: { x: number; y: number; s: number; label: string; blue?: boolean }) {
  const paper = blue ? "#60A5FA" : "#F87171";
  const ribbon = blue ? "#fff" : "#FFC857";
  return (
    <g>
      <rect x={x + s * 0.06} y={y + s * 0.36} width={s * 0.88} height={s * 0.64} rx={s * 0.05} fill={paper} stroke={INK} strokeWidth="3" />
      {blue &&
        [
          [0.2, 0.55],
          [0.8, 0.55],
          [0.22, 0.86],
          [0.78, 0.86],
        ].map(([dx, dy], i) => <circle key={i} cx={x + s * dx} cy={y + s * dy} r={s * 0.04} fill="#fff" opacity="0.8" />)}
      <rect x={x + s * 0.42} y={y + s * 0.36} width={s * 0.16} height={s * 0.64} fill={ribbon} stroke={INK} strokeWidth="2" />
      <rect x={x} y={y + s * 0.24} width={s} height={s * 0.18} rx={s * 0.04} fill={paper} stroke={INK} strokeWidth="3" />
      <rect x={x + s * 0.42} y={y + s * 0.24} width={s * 0.16} height={s * 0.18} fill={ribbon} stroke={INK} strokeWidth="2" />
      <path d={`M ${x + s * 0.5} ${y + s * 0.24} C ${x + s * 0.2} ${y - s * 0.02} ${x + s * 0.12} ${y + s * 0.2} ${x + s * 0.5} ${y + s * 0.24} C ${x + s * 0.8} ${y - s * 0.02} ${x + s * 0.88} ${y + s * 0.2} ${x + s * 0.5} ${y + s * 0.24} Z`} fill={ribbon} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Tag x={x + s / 2} y={y + s * 0.76} s={s} label={label} />
    </g>
  );
}

/** A pile of laundry with a sock poking out. */
function Laundry({ x, y, s, label }: { x: number; y: number; s: number; label: string }) {
  return (
    <g>
      <path d={`M ${x + s * 0.02} ${y + s} Q ${x - s * 0.04} ${y + s * 0.6} ${x + s * 0.22} ${y + s * 0.5} Q ${x + s * 0.2} ${y + s * 0.2} ${x + s * 0.5} ${y + s * 0.22} Q ${x + s * 0.8} ${y + s * 0.14} ${x + s * 0.8} ${y + s * 0.48} Q ${x + s * 1.06} ${y + s * 0.6} ${x + s * 0.98} ${y + s} Z`} fill="#BFDBFE" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d={`M ${x + s * 0.22} ${y + s * 0.5} Q ${x + s * 0.4} ${y + s * 0.62} ${x + s * 0.36} ${y + s * 0.98}`} fill="none" stroke={INK} strokeWidth="2" opacity="0.5" />
      <path d={`M ${x + s * 0.8} ${y + s * 0.48} Q ${x + s * 0.62} ${y + s * 0.6} ${x + s * 0.68} ${y + s * 0.98}`} fill="none" stroke={INK} strokeWidth="2" opacity="0.5" />
      {/* a striped sleeve and a sock */}
      <path d={`M ${x + s * 0.5} ${y + s * 0.22} l ${s * 0.2} ${-s * 0.16} l ${s * 0.1} ${s * 0.1} l ${-s * 0.16} ${s * 0.16} Z`} fill="#FCA5A5" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M ${x + s * 0.1} ${y + s * 0.58} v ${-s * 0.3} h ${s * 0.13} v ${s * 0.2} l ${s * 0.12} ${s * 0.06} q ${s * 0.04} ${s * 0.1} ${-s * 0.08} ${s * 0.08} Z`} fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={`M ${x + s * 0.1} ${y + s * 0.36} h ${s * 0.13}`} stroke="#EF4444" strokeWidth="3" />
      <Tag x={x + s / 2} y={y + s * 0.78} s={s} label={label} />
    </g>
  );
}

const Tag = ({ x, y, s, label }: { x: number; y: number; s: number; label: string }) => (
  <g>
    <circle cx={x} cy={y - s * 0.07} r={s * 0.2} fill="#fff" stroke={INK} strokeWidth="2.5" />
    <text x={x} y={y} textAnchor="middle" fontSize={label.length > 1 ? s * 0.22 : s * 0.27} fontWeight="800" fill={INK} fontStyle={/[xy]/.test(label) ? "italic" : undefined}>
      {label}
    </text>
  </g>
);

export function CoverPic({ kind, x, y, s, label, blue }: { kind: Cover; x: number; y: number; s: number; label: string; blue?: boolean }) {
  if (kind === "gift") return <Gift x={x} y={y} s={s} label={label} blue={blue} />;
  if (kind === "laundry") return <Laundry x={x} y={y} s={s} label={label} />;
  return <Heap x={x} y={y} s={s} label={label} />;
}

/* ---------- the scroll the puzzle is written on ---------- */
function Scroll({ lines }: { lines: string[] }) {
  const x = 18;
  const w = 178;
  const top = 34;
  const bot = 346;
  const lh = 30;
  const y0 = (top + bot) / 2 - ((lines.length - 1) * lh) / 2 + 7;
  return (
    <g>
      <rect x={x + 8} y={top} width={w - 16} height={bot - top} fill="#F5E3B5" stroke={INK} strokeWidth="3" />
      {[70, 130, 190, 250, 310].map((y) => (
        <path key={y} d={`M ${x + 12} ${y} h ${w - 24}`} stroke="#D9BF85" strokeWidth="1.5" opacity="0.7" />
      ))}
      {[top - 8, bot - 8].map((y) => (
        <g key={y}>
          <rect x={x} y={y} width={w} height={18} rx={9} fill="#E2C583" stroke={INK} strokeWidth="3" />
          <circle cx={x + 2} cy={y + 9} r={7} fill="#B7791F" stroke={INK} strokeWidth="2.5" />
          <circle cx={x + w - 2} cy={y + 9} r={7} fill="#B7791F" stroke={INK} strokeWidth="2.5" />
        </g>
      ))}
      {lines.map((t, i) => (
        <text key={i} x={x + w / 2} y={y0 + i * lh} textAnchor="middle" fontSize="20" fontWeight="800" fill="#5B3A12" fontFamily="Georgia, 'Times New Roman', serif">
          {t}
        </text>
      ))}
    </g>
  );
}

/** A tidy block of dots, `per` to a row, centered on cx. Returns the dots and the block's height. */
function dots(n: number, cx: number, y: number, per: number, r: number, fill: (i: number) => string, gapEvery = 0): ReactNode[] {
  const out: ReactNode[] = [];
  const step = r * 2 + 4;
  const rows = Math.ceil(n / per);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / per);
    const inRow = row === rows - 1 ? n - row * per : per;
    const col = i % per;
    const extra = gapEvery ? Math.floor(col / gapEvery) * 8 : 0;
    const rowW = inRow * step + (gapEvery ? Math.floor((inRow - 1) / gapEvery) * 8 : 0);
    out.push(<circle key={i} cx={cx - rowW / 2 + col * step + extra + step / 2} cy={y + row * step + r} r={r} fill={fill(i)} stroke={INK} strokeWidth="2" />);
  }
  return out;
}

export function AhaBoard({ data, vals }: { data: Extract<AlData, { t: "aha" }>; vals: Vals }) {
  const c = COVER[data.cover];
  const cx = 380;
  const solved = vals.x !== undefined;
  const GRAIN = "#E9C46A";
  if (data.kind === "part") {
    const { guess, n, total, x } = data;
    const got = guess + 1;
    const row = (y: number, label: string, heap: number, part: number, sum: string | null, show: boolean) => (
      <g opacity={show ? 1 : 0.18}>
        <text x={222} y={y - 10} fontSize="15" fontWeight="800" fill={SOFT}>
          {label}
        </text>
        {dots(heap + part, cx - 20, y, 10, 8, (i) => (i < heap ? GRAIN : "#F9A8D4"), 0)}
        {sum !== null && (
          <text x={538} y={y + 14} textAnchor="end" fontSize="20" fontWeight="800" fill={INK}>
            = {sum}
          </text>
        )}
      </g>
    );
    return (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A scroll that says: ${data.lines.join(" ")} Next to it, a guess of ${guess} is tried and scaled up.`}>
        <Scroll lines={data.lines} />
        {row(64, `the lazy guess: ${guess}, and its part${vals.q !== undefined ? `: ${vals.q}` : ""}`, guess, vals.q !== undefined ? 1 : 0, vals.s !== undefined ? String(got) : null, true)}
        <g opacity={vals.s !== undefined ? 1 : 0.18}>
          <text x={222} y={150} fontSize="15" fontWeight="800" fill={SOFT}>
            the scroll says {total}
            {vals.k !== undefined ? `: that is ${vals.k} lots of ${got}` : ""}
          </text>
          {dots(total, cx - 20, 160, vals.k !== undefined ? got * Math.min(2, Math.ceil(10 / got)) : 10, 8, () => "#fff", vals.k !== undefined ? got : 0)}
        </g>
        {row(274, solved ? `the real heap: ${x}, and its part: ${x / n}` : "the real heap", solved ? x : 0, vals.chk !== undefined || solved ? (solved ? x / n : 0) : 0, vals.chk !== undefined ? String(total) : null, solved)}
        {!solved && (
          <g>
            <CoverPic kind="heap" x={cx - 60} y={258} s={84} label="?" />
          </g>
        )}
        <text x={cx - 20} y={H - 8} textAnchor="middle" fontSize="14" fontWeight="800" fill={SOFT}>
          yellow: the heap · pink: its part
        </text>
      </svg>
    );
  }
  const many = data.kind === "times" ? data.n : 1;
  const s = many > 3 ? 62 : 84;
  const loose = data.kind === "plus" ? data.n : 0;
  const coversW = many * (s + 10) - 10;
  const looseW = loose ? Math.min(loose, 5) * 24 + 26 : 0;
  const x0 = cx - (coversW + looseW) / 2;
  const top = 46;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A scroll that says: ${data.lines.join(" ")}`}>
      <Scroll lines={data.lines} />
      {Array.from({ length: many }, (_, i) => (
        <CoverPic key={i} kind={data.cover} x={x0 + i * (s + 10)} y={top + (84 - s)} s={s} label={solved ? String(data.x) : "?"} />
      ))}
      {loose > 0 && (
        <>
          <text x={x0 + coversW + 14} y={top + 62} textAnchor="middle" fontSize="26" fontWeight="800" fill={INK}>
            +
          </text>
          {dots(loose, x0 + coversW + 26 + (Math.min(loose, 5) * 24) / 2, top + (loose > 5 ? 30 : 46), 5, 10, () => SUN)}
        </>
      )}
      <text x={cx} y={top + 122} textAnchor="middle" fontSize="17" fontWeight="800" fill={SOFT}>
        {data.kind === "plus" ? `hidden ones and loose ${c.loose} together` : `all ${many} ${c.many} together`}
      </text>
      <path d={`M ${cx} ${top + 130} v 18 m -8 -9 l 8 9 l 8 -9`} fill="none" stroke={SOFT} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={cx - 150} y={top + 158} width={300} height={data.total > 10 ? 86 : 58} rx={16} fill="#fff" stroke={INK} strokeWidth="3" />
      {dots(
        data.total,
        cx,
        top + 168,
        10,
        10,
        (i) => (!solved ? "#fff" : data.kind === "plus" ? (i < data.x ? "#5EC2B7" : SUN) : [GRAIN, "#FDBA74", "#A7F3D0", "#BFDBFE", "#DDD6FE", "#FBCFE8"][Math.floor(i / data.x) % 6]),
        0
      )}
      <text x={cx} y={top + (data.total > 10 ? 272 : 244)} textAnchor="middle" fontSize="20" fontWeight="800" fill={INK}>
        {data.total} altogether
        {solved ? (data.kind === "plus" ? ` · the ${data.x} teal ones were hidden` : ` · ${data.x} in each`) : ""}
      </text>
    </svg>
  );
}

export function GiftsBoard({ a, b, x, y, vals, named }: { a: number; b: number; x: number; y: number; vals: Vals; named?: boolean }) {
  const s = 70;
  const n = a + b;
  const wAll = n * (s + 12) - 12 + 30;
  const x0 = W / 2 - wAll / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${a} red gifts called x and ${b} blue gifts called y`}>
      <text x={W / 2} y={46} textAnchor="middle" fontSize="28" fontWeight="800" fill={INK}>
        {a === 1 ? "x" : `${a}x`} + {b === 1 ? "y" : `${b}y`}
      </text>
      {Array.from({ length: a }, (_, i) => (
        <CoverPic key={`r${i}`} kind="gift" x={x0 + i * (s + 12)} y={96} s={s} label={vals.p !== undefined || named ? String(x) : "x"} />
      ))}
      <text x={x0 + a * (s + 12) + 6} y={150} textAnchor="middle" fontSize="28" fontWeight="800" fill={INK}>
        +
      </text>
      {Array.from({ length: b }, (_, i) => (
        <CoverPic key={`b${i}`} kind="gift" blue x={x0 + a * (s + 12) + 30 + i * (s + 12)} y={96} s={s} label={vals.q !== undefined || named ? String(y) : "y"} />
      ))}
      <text x={W / 2} y={216} textAnchor="middle" fontSize="17" fontWeight="800" fill={SOFT}>
        same wrapping, same number · different wrapping, different number
      </text>
      <g fontSize="20" fontWeight="800" fill={INK}>
        <rect x={110} y={240} width={150} height={52} rx={14} fill="#FEE2E2" stroke={INK} strokeWidth="3" />
        <text x={185} y={273} textAnchor="middle">
          red: x = {x}
        </text>
        <rect x={300} y={240} width={150} height={52} rx={14} fill="#DBEAFE" stroke={INK} strokeWidth="3" />
        <text x={375} y={273} textAnchor="middle">
          blue: y = {y}
        </text>
      </g>
      {vals.t !== undefined && (
        <text x={W / 2} y={336} textAnchor="middle" fontSize="24" fontWeight="800" fill="#047857">
          {a * x} + {b * y} = {vals.t}
        </text>
      )}
    </svg>
  );
}

/** The three covers side by side, for the lesson talk. */
export function Covers() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A heap of grain, a wrapped gift and a pile of laundry. Each hides a number.">
      <text x={W / 2} y={52} textAnchor="middle" fontSize="24" fontWeight="800" fill={INK}>
        anything can hide a number
      </text>
      <CoverPic kind="heap" x={50} y={110} s={130} label="?" />
      <CoverPic kind="gift" x={215} y={110} s={130} label="?" />
      <CoverPic kind="laundry" x={380} y={110} s={130} label="?" />
      {["a heap of grain", "a wrapped gift", "a pile of laundry"].map((t, i) => (
        <text key={t} x={115 + i * 165} y={278} textAnchor="middle" fontSize="16" fontWeight="800" fill={SOFT}>
          {t}
        </text>
      ))}
      <text x={W / 2} y={332} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
        Egypt wrote “heap”. We write x.
      </text>
    </svg>
  );
}

/** The word "heap" the way the story tells it: sounds first, then a little heap and a little scroll. */
export function AhaWord() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A papyrus scroll with the word aha, which means heap, ending in a little heap sign and a little scroll sign">
      <rect x={60} y={70} width={440} height={220} fill="#F5E3B5" stroke={INK} strokeWidth="3" />
      {[60, 500].map((x) => (
        <g key={x}>
          <rect x={x - 12} y={56} width={24} height={248} rx={12} fill="#E2C583" stroke={INK} strokeWidth="3" />
          <circle cx={x} cy={56} r={9} fill="#B7791F" stroke={INK} strokeWidth="2.5" />
          <circle cx={x} cy={304} r={9} fill="#B7791F" stroke={INK} strokeWidth="2.5" />
        </g>
      ))}
      <text x={W / 2} y={138} textAnchor="middle" fontSize="62" fontWeight="800" fill="#5B3A12" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic">
        aha
      </text>
      <text x={W / 2} y={170} textAnchor="middle" fontSize="18" fontWeight="800" fill={SOFT}>
        the Egyptian word for “heap”
      </text>
      {/* a little heap sign */}
      <path d="M196 262 Q204 214 232 206 Q260 214 268 262 Z" fill="#5B3A12" />
      {/* a little rolled-up scroll sign, tied in the middle */}
      <g fill="none" stroke="#5B3A12" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <rect x={300} y={228} width={72} height={30} rx={3} />
        <path d="M328 228 q-10 -22 8 -22 q18 0 8 22" />
      </g>
      <text x={232} y={284} textAnchor="middle" fontSize="13" fontWeight="800" fill={SOFT}>
        heap sign
      </text>
      <text x={336} y={284} textAnchor="middle" fontSize="13" fontWeight="800" fill={SOFT}>
        scroll sign
      </text>
      <text x={W / 2} y={340} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
        written on a scroll about 3,500 years ago
      </text>
    </svg>
  );
}
