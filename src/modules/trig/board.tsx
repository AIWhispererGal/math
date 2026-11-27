import type { ReactNode } from "react";
import type { BoardProps } from "../../kit/StepPlay";
import { CARD, PAIR, type Fn, type Side, type TgData } from "./problems";

const INK = "#241b2f";
const W = 560;
const H = 380;
const SUN = "#FFC857";
const rad = (d: number) => (d * Math.PI) / 180;

type Labels = Partial<Record<Side, string>>;

/** A right triangle: marked corner bottom-left (A), square corner bottom-right, B on top. */
function Tri({
  x,
  y,
  w,
  h,
  angle,
  labels,
  glow,
  corner = "A",
  cornerText,
  fill = "#fff",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  /** the angle at the bottom-left corner, in degrees */
  angle: number;
  labels: Labels;
  glow?: Side[];
  corner?: "A" | "B";
  cornerText?: string;
  fill?: string;
}) {
  const L = Math.min(w / Math.cos(rad(angle)), h / Math.sin(rad(angle)));
  const adj = L * Math.cos(rad(angle));
  const opp = L * Math.sin(rad(angle));
  const A = { x: x + (w - adj) / 2, y: y + h };
  const C = { x: A.x + adj, y: A.y };
  const B = { x: C.x, y: C.y - opp };
  const seg: Record<Side, [typeof A, typeof A]> = { adj: [A, C], opp: [C, B], hyp: [A, B] };
  // seen from corner B, the opposite and adjacent sides swap places
  const name = (s: Side): Side => (corner === "B" && s !== "hyp" ? (s === "opp" ? "adj" : "opp") : s);
  const text: Record<Side, { x: number; y: number; anchor: "middle" | "start" | "end" }> = {
    adj: { x: (A.x + C.x) / 2, y: A.y + 28, anchor: "middle" },
    opp: { x: C.x + 14, y: (C.y + B.y) / 2 + 7, anchor: "start" },
    hyp: { x: (A.x + B.x) / 2 - 14, y: (A.y + B.y) / 2 - 10, anchor: "end" },
  };
  const r = 36;
  const arc =
    corner === "A"
      ? `M ${A.x} ${A.y} L ${A.x + r} ${A.y} A ${r} ${r} 0 0 0 ${A.x + r * Math.cos(rad(angle))} ${A.y - r * Math.sin(rad(angle))} Z`
      : `M ${B.x} ${B.y} L ${B.x} ${B.y + r} A ${r} ${r} 0 0 1 ${B.x - r * Math.cos(rad(angle))} ${B.y + r * Math.sin(rad(angle))} Z`;
  return (
    <g>
      <path d={`M ${A.x} ${A.y} L ${C.x} ${C.y} L ${B.x} ${B.y} Z`} fill={fill} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={arc} fill={SUN} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x={C.x - 18} y={C.y - 18} width={18} height={18} fill="#fff" stroke={INK} strokeWidth="2.5" />
      {(["adj", "opp", "hyp"] as Side[]).map((s) =>
        glow?.includes(name(s)) ? <line key={s} x1={seg[s][0].x} y1={seg[s][0].y} x2={seg[s][1].x} y2={seg[s][1].y} stroke="#DB2777" strokeWidth="9" strokeLinecap="round" /> : null
      )}
      {cornerText && (
        <text x={corner === "A" ? A.x + 46 : B.x - 12} y={corner === "A" ? A.y - 10 : B.y + 62} textAnchor={corner === "A" ? "start" : "end"} fontSize="17" fontWeight="800" fill={INK} stroke="#fff" strokeWidth="6" paintOrder="stroke" strokeLinejoin="round">
          {cornerText}
        </text>
      )}
      {(["adj", "opp", "hyp"] as Side[]).map((s) => {
        const t = labels[name(s)];
        return t ? (
          <text key={s} x={text[s].x} y={text[s].y} textAnchor={text[s].anchor} fontSize="20" fontWeight="800" fill={t === "?" ? "#B45309" : INK}>
            {t}
          </text>
        ) : null;
      })}
    </g>
  );
}

const Frame = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
    {children}
  </svg>
);

/** The memory hook: Oscar Had A Heap Of Apples. */
function Hook({ on }: { on?: Fn }) {
  return (
    <g>
      {(["sin", "cos", "tan"] as Fn[]).map((f, i) => (
        <g key={f} opacity={on && on !== f ? 0.35 : 1}>
          <rect x={352} y={70 + i * 78} width={190} height={64} rx={14} fill={on === f ? SUN : "#fff"} stroke={INK} strokeWidth="3" />
          <text x={366} y={96 + i * 78} fontSize="17" fontWeight="800" fill={INK}>
            {PAIR[f].hook}
          </text>
          <text x={366} y={120 + i * 78} fontSize="15" fontWeight="800" fill="#6d5a74">
            {f} = {PAIR[f].letters}
          </text>
        </g>
      ))}
    </g>
  );
}

/** The ratio card for friendly angles. */
function Card({ angle, fn, hideAngle }: { angle?: number; fn?: Fn; hideAngle?: boolean }) {
  const x = 336;
  const y = 60;
  const cw = 52;
  const rh = 40;
  const fns: Fn[] = ["sin", "cos", "tan"];
  return (
    <g>
      <rect x={x} y={y} width={cw * 4 + 8} height={rh * 6 + 8} rx={14} fill="#fff" stroke={INK} strokeWidth="3" />
      <text x={x + cw / 2 + 4} y={y + 27} textAnchor="middle" fontSize="13" fontWeight="800" fill="#6d5a74">
        angle
      </text>
      {fns.map((f, i) => (
        <text key={f} x={x + cw * (i + 1.5) + 4} y={y + 27} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
          {f}
        </text>
      ))}
      {[30, 37, 45, 53, 60].map((a, r) => (
        <g key={a}>
          {a === angle && !hideAngle && <rect x={x + 4} y={y + 4 + (r + 1) * rh} width={cw * 4} height={rh} rx={8} fill="#FFF3CC" />}
          <text x={x + cw / 2 + 4} y={y + 30 + (r + 1) * rh} textAnchor="middle" fontSize="16" fontWeight="800" fill={INK}>
            {a}°
          </text>
          {fns.map((f, i) => {
            const hot = f === fn && (hideAngle || a === angle);
            return (
              <g key={f}>
                {hot && <rect x={x + cw * (i + 1) + 7} y={y + 9 + (r + 1) * rh} width={cw - 6} height={rh - 10} rx={8} fill={hideAngle && a !== angle ? "#F3E8FF" : SUN} stroke={INK} strokeWidth={hideAngle && a !== angle ? 0 : 2} />}
                <text x={x + cw * (i + 1.5) + 4} y={y + 30 + (r + 1) * rh} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
                  {CARD[a][f]}
                </text>
              </g>
            );
          })}
        </g>
      ))}
      <text x={x + cw * 2 + 4} y={y + rh * 6 + 30} textAnchor="middle" fontSize="13" fontWeight="800" fill="#6d5a74">
        the ratio card
      </text>
    </g>
  );
}

export function TgBoard({ data, vals, index }: BoardProps<TgData>) {
  if (data.t === "scale") {
    const [o, a, h] = data.sides;
    const angle = (Math.atan(o / a) * 180) / Math.PI;
    const k = data.k;
    return (
      <Frame label="A small right triangle and a bigger copy of it">
        <Tri x={30} y={190} w={120} h={110} angle={angle} labels={{ opp: String(o), adj: String(a), hyp: String(h) }} fill="#D7F0EC" />
        <Tri x={220} y={50} w={270} h={250} angle={angle} labels={{ hyp: String(h * k), opp: vals.o !== undefined ? String(o * k) : "?", adj: vals.a !== undefined ? String(a * k) : "?" }} fill="#FFE5DC" />
        <text x={110} y={150} textAnchor="middle" fontSize="16" fontWeight="800" fill="#6d5a74">
          same angles
        </text>
        <text x={W / 2} y={H - 14} textAnchor="middle" fontSize="18" fontWeight="800" fill={INK}>
          {vals.k !== undefined ? `every side × ${k}` : "how many times bigger?"}
        </text>
      </Frame>
    );
  }
  if (data.t === "half") {
    const s = 250;
    const x0 = 90;
    const yB = 318;
    const hgt = (s * Math.sqrt(3)) / 2;
    const top = { x: x0 + s / 2, y: yB - hgt };
    return (
      <Frame label="A triangle with three equal sides, cut down the middle">
        <path d={`M ${x0} ${yB} L ${x0 + s} ${yB} L ${top.x} ${top.y} Z`} fill="#fff" stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeDasharray="6 6" />
        <path d={`M ${top.x} ${yB} L ${x0 + s} ${yB} L ${top.x} ${top.y} Z`} fill="#D7F0EC" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <rect x={top.x} y={yB - 18} width={18} height={18} fill="#fff" stroke={INK} strokeWidth="2.5" />
        <path d={`M ${top.x} ${top.y} L ${top.x} ${top.y + 44} A 44 44 0 0 0 ${top.x + 22} ${top.y + 38} Z`} fill={SUN} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <text x={top.x + 14} y={top.y + 72} fontSize="16" fontWeight="800" fill={INK}>
          30°
        </text>
        <text x={x0 + s - 34} y={yB - 10} textAnchor="middle" fontSize="15" fontWeight="800" fill={INK}>
          60°
        </text>
        <text x={top.x + s / 4 + 34} y={yB - hgt / 2} fontSize="20" fontWeight="800" fill={INK}>
          {data.hyp}
        </text>
        <text x={top.x + s / 4} y={yB + 28} textAnchor="middle" fontSize="20" fontWeight="800" fill={vals.o !== undefined ? INK : "#B45309"}>
          {vals.o !== undefined ? data.hyp / 2 : "?"}
        </text>
        <text x={x0 + s / 4} y={yB + 28} textAnchor="middle" fontSize="16" fontWeight="800" fill="#8a7a86">
          other half
        </text>
        <rect x={392} y={120} width={150} height={96} rx={14} fill={index >= 2 ? SUN : "#fff"} stroke={INK} strokeWidth="3" />
        <text x={467} y={152} textAnchor="middle" fontSize="15" fontWeight="800" fill="#6d5a74">
          across from 30°
        </text>
        <text x={467} y={176} textAnchor="middle" fontSize="15" fontWeight="800" fill="#6d5a74">
          ÷ slanted side
        </text>
        <text x={467} y={204} textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>
          {vals.o !== undefined ? "always 0.5" : "?"}
        </text>
      </Frame>
    );
  }
  if (data.t === "name" || data.t === "ratio") {
    const [o, a, h] = data.sides;
    const angle = (Math.atan(o / a) * 180) / Math.PI;
    const named = data.t === "name";
    const pair = !named ? PAIR[data.fn] : null;
    return (
      <Frame label="A right triangle with one corner marked">
        <Tri
          x={36}
          y={70}
          w={250}
          h={230}
          angle={angle}
          corner={named ? data.corner : "A"}
          glow={named ? [data.target] : index >= 1 && pair ? [pair.top, pair.bot] : undefined}
          cornerText={named ? "my corner" : "θ"}
          labels={named ? (index >= 1 ? { [data.target]: data.target === "hyp" ? "hypotenuse" : data.target === "opp" ? "opposite" : "adjacent" } : {}) : { opp: String(o), adj: String(a), hyp: String(h) }}
        />
        <Hook on={named ? undefined : data.fn} />
      </Frame>
    );
  }
  if (data.t === "side") {
    const pair = PAIR[data.fn];
    const answer = Math.round(data.len * CARD[data.angle][data.fn] * 100) / 100;
    return (
      <Frame label={`A right triangle with a ${data.angle} degree corner`}>
        <Tri
          x={30}
          y={70}
          w={240}
          h={230}
          angle={data.angle}
          cornerText={`${data.angle}°`}
          glow={vals.fn !== undefined ? [pair.top, pair.bot] : undefined}
          labels={{ [pair.bot]: String(data.len), [pair.top]: vals.x !== undefined ? String(answer) : "?" } as Labels}
        />
        <Card angle={data.angle} fn={vals.fn !== undefined ? data.fn : undefined} />
      </Frame>
    );
  }
  const pair = PAIR[data.fn];
  return (
    <Frame label="A right triangle with two sides known and the angle missing">
      <Tri
        x={30}
        y={70}
        w={240}
        h={230}
        angle={data.angle}
        cornerText={vals.a !== undefined ? `${data.angle}°` : "?"}
        glow={vals.fn !== undefined ? [pair.top, pair.bot] : undefined}
        labels={{ [pair.top]: String(data.num), [pair.bot]: String(data.den) } as Labels}
      />
      <Card angle={vals.a !== undefined ? data.angle : undefined} fn={vals.r !== undefined ? data.fn : undefined} hideAngle={vals.r !== undefined && vals.a === undefined} />
    </Frame>
  );
}
