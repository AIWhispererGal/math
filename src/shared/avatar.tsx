import { useId, type ReactNode } from "react";
import type { Look } from "./store";

/**
 * The player's avatar: a small face built from parts. Plain parts are free.
 * Fancy parts cost stars, and stars only come from doing lessons.
 */
export type Slot = keyof Look;
export type Item = { id: string; slot: Slot; name: string; cost: number; /** a color, for parts that are only a color */ color?: string };

const INK = "#241b2f";

const colors = (slot: Slot, prefix: string, list: [string, string, number][]): Item[] =>
  list.map(([name, color, cost]) => ({ id: `${prefix}-${name.toLowerCase().replace(/\s+/g, "-")}`, slot, name, cost, color }));
const parts = (slot: Slot, prefix: string, list: [string, number][]): Item[] =>
  list.map(([name, cost]) => ({ id: `${prefix}-${name.toLowerCase().replace(/\s+/g, "-")}`, slot, name, cost }));

export const SLOTS: { slot: Slot; title: string }[] = [
  { slot: "hair", title: "Hair" },
  { slot: "hairColor", title: "Hair color" },
  { slot: "eyes", title: "Eyes" },
  { slot: "mouth", title: "Mouth" },
  { slot: "top", title: "Top" },
  { slot: "extra", title: "Extras" },
  { slot: "back", title: "Background" },
  { slot: "skin", title: "Skin" },
];

export const ITEMS: Item[] = [
  ...colors("skin", "skin", [
    ["1", "#FBE3D0", 0],
    ["2", "#F3CBA5", 0],
    ["3", "#E0AC7E", 0],
    ["4", "#C68A5C", 0],
    ["5", "#9A623C", 0],
    ["6", "#6B4226", 0],
  ]),
  ...parts("hair", "hair", [
    ["Short", 0],
    ["Long", 0],
    ["Curly", 0],
    ["None", 0],
    ["Spiky", 40],
    ["Ponytail", 40],
    ["Buns", 60],
    ["Braids", 60],
    ["Afro", 60],
    ["Mohawk", 80],
  ]),
  ...colors("hairColor", "hc", [
    ["Black", "#2A2230", 0],
    ["Brown", "#6B4226", 0],
    ["Blond", "#E9C46A", 0],
    ["Red", "#C2542D", 0],
    ["Blue", "#2563EB", 60],
    ["Pink", "#EC4899", 60],
    ["Green", "#10B981", 60],
    ["Purple", "#7C3AED", 60],
    ["Silver", "#CBD5E1", 60],
  ]),
  ...parts("eyes", "eyes", [
    ["Dot", 0],
    ["Big", 0],
    ["Sleepy", 30],
    ["Lashes", 30],
    ["Wink", 40],
    ["Star", 80],
  ]),
  ...parts("mouth", "mouth", [
    ["Smile", 0],
    ["Flat", 0],
    ["Grin", 30],
    ["Oh", 30],
    ["Smirk", 40],
    ["Tongue", 50],
  ]),
  ...colors("top", "top", [
    ["Teal", "#0F9B8E", 0],
    ["Coral", "#FF7A59", 0],
    ["Purple", "#7C3AED", 0],
    ["Sun", "#FFC857", 0],
  ]),
  ...parts("top", "top", [
    ["Stripes", 60],
    ["Star tee", 80],
    ["Hoodie", 100],
    ["Rainbow tee", 120],
  ]),
  ...parts("extra", "extra", [
    ["None", 0],
    ["Glasses", 60],
    ["Bow", 60],
    ["Cap", 80],
    ["Flower", 80],
    ["Shades", 120],
    ["Headphones", 150],
    ["Cat ears", 150],
    ["Halo", 200],
    ["Crown", 300],
    ["Wizard hat", 300],
  ]),
  ...colors("back", "back", [
    ["Cream", "#FFF1DC", 0],
    ["Sky", "#CFE8FF", 40],
    ["Mint", "#D7F0EC", 40],
    ["Rose", "#FBD5E5", 40],
  ]),
  ...parts("back", "back", [
    ["Dots", 100],
    ["Sunset", 100],
    ["Night", 150],
    ["Rainbow", 200],
  ]),
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);
const colorOf = (id: string, fallback: string) => itemById(id)?.color ?? fallback;

/* ---------- the parts ---------- */
const CAP = "M34 54 Q32 24 60 23 Q88 24 86 54 Q82 39 60 38 Q38 39 34 54 Z";

function hairBack(id: string, c: string): ReactNode {
  const p = { fill: c, stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  switch (id) {
    case "hair-long":
      return <path d="M31 56 Q29 21 60 21 Q91 21 89 56 L91 92 Q83 97 76 92 L76 58 L44 58 L44 92 Q37 97 29 92 Z" {...p} />;
    case "hair-afro":
      return <circle cx="60" cy="44" r="35" {...p} />;
    case "hair-buns":
      return (
        <>
          <circle cx="37" cy="27" r="10" {...p} />
          <circle cx="83" cy="27" r="10" {...p} />
        </>
      );
    case "hair-ponytail":
      return <path d="M80 34 Q104 36 102 68 Q100 82 92 79 Q95 58 78 48 Z" {...p} />;
    default:
      return null;
  }
}

function hairFront(id: string, c: string): ReactNode {
  const p = { fill: c, stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const };
  switch (id) {
    case "hair-none":
      return null;
    case "hair-spiky":
      return <path d="M34 52 L36 30 L44 38 L49 21 L57 34 L64 18 L71 34 L80 23 L81 38 L88 32 L86 52 Q74 39 60 39 Q46 39 34 52 Z" {...p} />;
    case "hair-curly":
      return (
        <g {...p}>
          {[
            [36, 46, 8],
            [39, 35, 9],
            [48, 27, 9],
            [60, 24, 9],
            [72, 27, 9],
            [81, 35, 9],
            [84, 46, 8],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
          <path d="M40 44 Q60 28 80 44 Q60 36 40 44 Z" stroke="none" />
        </g>
      );
    case "hair-afro":
      return <path d="M37 46 Q60 27 83 46 Q60 36 37 46 Z" fill={c} />;
    case "hair-mohawk":
      return <path d="M53 40 Q50 12 60 9 Q70 12 67 40 Q60 36 53 40 Z" {...p} />;
    case "hair-braids":
      return (
        <>
          {[31, 89].map((x) => (
            <g key={x} {...p}>
              <ellipse cx={x} cy="62" rx="6" ry="7" />
              <ellipse cx={x} cy="74" rx="6" ry="7" />
              <ellipse cx={x} cy="86" rx="5.5" ry="7" />
              <circle cx={x} cy="95" r="3.5" fill="#FF7A59" />
            </g>
          ))}
          <path d={CAP} {...p} />
        </>
      );
    default:
      return <path d={CAP} {...p} />;
  }
}

function eyes(id: string): ReactNode {
  const L = 50;
  const R = 70;
  const y = 55;
  const dot = (x: number) => <circle key={x} cx={x} cy={y} r="3.2" fill={INK} />;
  const arc = (x: number) => <path key={`a${x}`} d={`M${x - 5} ${y} q5 5 10 0`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />;
  switch (id) {
    case "eyes-big":
      return [L, R].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r="6.5" fill="#fff" stroke={INK} strokeWidth="2" />
          <circle cx={x + 1} cy={y + 0.5} r="3.2" fill={INK} />
          <circle cx={x + 2.2} cy={y - 1} r="1.1" fill="#fff" />
        </g>
      ));
    case "eyes-sleepy":
      return [L, R].map(arc);
    case "eyes-wink":
      return [dot(L), <path key="w" d={`M${R - 5} ${y + 1} q5 -5 10 0`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />];
    case "eyes-lashes":
      return [L, R].map((x) => (
        <g key={x}>
          {dot(x)}
          <path d={`M${x - 4} ${y - 5} l-2 -3 M${x} ${y - 6} v-3.5 M${x + 4} ${y - 5} l2 -3`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ));
    case "eyes-star":
      return [L, R].map((x) => (
        <path
          key={x}
          d={`M${x} ${y - 7} l2 4.6 5 .5 -3.8 3.3 1.2 4.9 -4.4 -2.7 -4.4 2.7 1.2 -4.9 -3.8 -3.3 5 -.5 Z`}
          fill="#FFC857"
          stroke={INK}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ));
    default:
      return [dot(L), dot(R)];
  }
}

function mouth(id: string): ReactNode {
  const s = { fill: "none", stroke: INK, strokeWidth: 2.5, strokeLinecap: "round" as const };
  switch (id) {
    case "mouth-flat":
      return <path d="M53 68 h14" {...s} />;
    case "mouth-grin":
      return (
        <>
          <path d="M50 65 h20 q-1 10 -10 10 q-9 0 -10 -10 Z" fill="#7A1F2B" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M52.5 66.2 h15 v2.6 h-15 Z" fill="#fff" />
        </>
      );
    case "mouth-oh":
      return <ellipse cx="60" cy="69" rx="4" ry="5" fill="#7A1F2B" stroke={INK} strokeWidth="2.2" />;
    case "mouth-smirk":
      return <path d="M53 69 q8 3 14 -4" {...s} />;
    case "mouth-tongue":
      return (
        <>
          <path d="M52 66 q8 8 16 0" {...s} />
          <path d="M57 69.5 q3 8 6 0 Z" fill="#F472B6" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        </>
      );
    default:
      return <path d="M52 66 q8 8 16 0" {...s} />;
  }
}

const SHOULDERS = "M18 122 Q18 90 44 88 L52 86 Q60 92 68 86 L76 88 Q102 90 102 122 Z";

function top(id: string, clip: string): ReactNode {
  const base = (fill: string) => <path d={SHOULDERS} fill={fill} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />;
  switch (id) {
    case "top-stripes":
      return (
        <>
          {base("#fff")}
          <g clipPath={`url(#${clip})`}>
            {[92, 102, 112].map((y) => (
              <rect key={y} x="10" y={y} width="100" height="5" fill="#2563EB" />
            ))}
          </g>
        </>
      );
    case "top-rainbow-tee":
      return (
        <>
          {base("#fff")}
          <g clipPath={`url(#${clip})`}>
            {["#EF4444", "#F59E0B", "#FACC15", "#10B981", "#2563EB", "#7C3AED"].map((c, i) => (
              <rect key={c} x="10" y={88 + i * 6} width="100" height="6" fill={c} />
            ))}
          </g>
          <path d={SHOULDERS} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
    case "top-star-tee":
      return (
        <>
          {base("#1E3A8A")}
          <path d="M60 96 l3 6.6 7.2 .8 -5.4 4.8 1.6 7 -6.4 -3.8 -6.4 3.8 1.6 -7 -5.4 -4.8 7.2 -.8 Z" fill="#FFC857" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        </>
      );
    case "top-hoodie":
      return (
        <>
          {base("#F59E0B")}
          <path d="M44 88 Q60 104 76 88" fill="none" stroke={INK} strokeWidth="2.5" />
          <path d="M55 96 v12 M65 96 v12" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    default:
      return base(colorOf(id, "#0F9B8E"));
  }
}

function extra(id: string): ReactNode {
  const s = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  switch (id) {
    case "extra-glasses":
      return (
        <g fill="rgba(255,255,255,0.35)" {...s}>
          <circle cx="50" cy="55" r="8.5" />
          <circle cx="70" cy="55" r="8.5" />
          <path d="M58.5 55 h3 M41.5 54 l-6 -3 M78.5 54 l6 -3" fill="none" />
        </g>
      );
    case "extra-shades":
      return (
        <g {...s}>
          <path d="M40 50 h17 v7 q0 5 -8.5 5 q-8.5 0 -8.5 -5 Z M63 50 h17 v7 q0 5 -8.5 5 q-8.5 0 -8.5 -5 Z" fill={INK} />
          <path d="M57 52 h6 M40 51 l-5 -2 M80 51 l5 -2" fill="none" />
          <path d="M44 53 l4 0 M67 53 l4 0" stroke="#fff" strokeWidth="1.6" />
        </g>
      );
    case "extra-bow":
      return (
        <g fill="#EC4899" {...s}>
          <path d="M78 26 L66 18 V34 Z M78 26 L90 18 V34 Z" />
          <circle cx="78" cy="26" r="3.6" fill="#F9A8D4" />
        </g>
      );
    case "extra-cap":
      return (
        <g {...s}>
          <path d="M33 42 Q34 19 60 19 Q86 19 87 42 Z" fill="#EF4444" />
          <path d="M33 42 Q16 40 10 48 Q28 50 50 43 Z" fill="#B91C1C" />
          <circle cx="60" cy="19" r="3" fill="#fff" />
        </g>
      );
    case "extra-flower":
      return (
        <g {...s} strokeWidth="1.8">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="84" cy="27" rx="4.5" ry="6.5" fill="#F9A8D4" transform={`rotate(${a} 84 34)`} />
          ))}
          <circle cx="84" cy="34" r="4" fill="#FFC857" />
        </g>
      );
    case "extra-headphones":
      return (
        <g {...s}>
          <path d="M32 56 Q30 17 60 17 Q90 17 88 56" fill="none" strokeWidth="6" />
          <path d="M32 56 Q30 17 60 17 Q90 17 88 56" fill="none" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="25" y="46" width="12" height="20" rx="5" fill="#2563EB" />
          <rect x="83" y="46" width="12" height="20" rx="5" fill="#2563EB" />
        </g>
      );
    case "extra-cat-ears":
      return (
        <g {...s}>
          <path d="M35 34 L38 9 L55 24 Z M85 34 L82 9 L65 24 Z" fill="#475569" />
          <path d="M40 28 L41 17 L49 24 Z M80 28 L79 17 L71 24 Z" fill="#F9A8D4" strokeWidth="0" />
        </g>
      );
    case "extra-halo":
      return <ellipse cx="60" cy="13" rx="21" ry="5.5" fill="none" stroke="#FACC15" strokeWidth="5" />;
    case "extra-crown":
      return (
        <g {...s}>
          <path d="M37 33 L39 11 L50 23 L60 7 L70 23 L81 11 L83 33 Z" fill="#FACC15" />
          <circle cx="60" cy="26" r="3" fill="#EF4444" strokeWidth="1.5" />
          <circle cx="46" cy="27" r="2.3" fill="#2563EB" strokeWidth="1.5" />
          <circle cx="74" cy="27" r="2.3" fill="#10B981" strokeWidth="1.5" />
        </g>
      );
    case "extra-wizard-hat":
      return (
        <g {...s}>
          <path d="M37 33 Q52 12 66 2 Q72 16 84 33 Z" fill="#4C1D95" />
          <ellipse cx="60" cy="33" rx="36" ry="6.5" fill="#5B21B6" />
          <path d="M60 14 l1.6 3.5 3.8 .4 -2.9 2.5 .9 3.7 -3.4 -2 -3.4 2 .9 -3.7 -2.9 -2.5 3.8 -.4 Z" fill="#FACC15" strokeWidth="0" />
          <circle cx="70" cy="25" r="1.6" fill="#FACC15" strokeWidth="0" />
          <circle cx="49" cy="26" r="1.3" fill="#FACC15" strokeWidth="0" />
        </g>
      );
    default:
      return null;
  }
}

function back(id: string, grad: string): ReactNode {
  switch (id) {
    case "back-dots":
      return (
        <>
          <rect width="120" height="120" fill="#FFE8A3" />
          {Array.from({ length: 36 }, (_, i) => (
            <circle key={i} cx={10 + (i % 6) * 20 + (Math.floor(i / 6) % 2) * 10} cy={10 + Math.floor(i / 6) * 20} r="4" fill="#FF7A59" opacity="0.55" />
          ))}
        </>
      );
    case "back-sunset":
      return <rect width="120" height="120" fill={`url(#${grad})`} />;
    case "back-night":
      return (
        <>
          <rect width="120" height="120" fill="#1E1B4B" />
          {[
            [14, 16, 1.6],
            [34, 34, 1],
            [100, 14, 1.8],
            [88, 40, 1.1],
            [20, 62, 1.2],
            [106, 70, 1.4],
            [10, 96, 1],
            [72, 10, 1],
          ].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#FDE68A" />
          ))}
          <path d="M98 22 a9 9 0 1 0 8 13 a7 7 0 1 1 -8 -13 Z" fill="#FDE68A" />
        </>
      );
    case "back-rainbow":
      return (
        <>
          <rect width="120" height="120" fill="#E0F2FE" />
          {["#EF4444", "#F59E0B", "#FACC15", "#10B981", "#2563EB", "#7C3AED"].map((c, i) => (
            <circle key={c} cx="60" cy="96" r={80 - i * 8} fill="none" stroke={c} strokeWidth="8" />
          ))}
        </>
      );
    default:
      return <rect width="120" height="120" fill={colorOf(id, "#FFF1DC")} />;
  }
}

export function Avatar({ look, label = "Your avatar" }: { look: Look; label?: string }) {
  const uid = useId().replace(/:/g, "");
  const skin = colorOf(look.skin, "#E0AC7E");
  const hair = colorOf(look.hairColor, "#6B4226");
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={label} className="avatar">
      <defs>
        <clipPath id={`${uid}c`}>
          <path d={SHOULDERS} />
        </clipPath>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#FB7185" />
          <stop offset="1" stopColor="#FDBA74" />
        </linearGradient>
      </defs>
      {back(look.back, `${uid}g`)}
      {hairBack(look.hair, hair)}
      <rect x="52" y="74" width="16" height="16" fill={skin} stroke={INK} strokeWidth="2.5" />
      {top(look.top, `${uid}c`)}
      <circle cx="35" cy="57" r="5" fill={skin} stroke={INK} strokeWidth="2.5" />
      <circle cx="85" cy="57" r="5" fill={skin} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="60" cy="54" rx="25" ry="27" fill={skin} stroke={INK} strokeWidth="2.5" />
      <circle cx="44" cy="64" r="4" fill="#FB7185" opacity="0.35" />
      <circle cx="76" cy="64" r="4" fill="#FB7185" opacity="0.35" />
      {eyes(look.eyes)}
      {mouth(look.mouth)}
      {hairFront(look.hair, hair)}
      {extra(look.extra)}
    </svg>
  );
}
