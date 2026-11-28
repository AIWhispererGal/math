import type { ComponentType, ReactNode } from "react";
import { PLACES } from "../shared/places";

export type ModuleProps = { onHome: () => void };

export type Shelf = { id: string; title: string; note: string };

/** The home screen groups modules into shelves, easiest first. */
export const SHELVES: Shelf[] = [
  { id: "numbers", title: "Number sense", note: "adding, times tables, fractions" },
  { id: "bridge", title: "Bridge to algebra", note: "negatives, decimals, percent, x" },
  { id: "peek", title: "Peek ahead", note: "a first look at what comes later" },
];

export type ModuleInfo = {
  id: string;
  shelf: string;
  /** Name of the method. */
  title: string;
  /** The school topic it helps with. */
  topic: string;
  /** One sentence a kid can read. */
  blurb: string;
  host: "Leo" | "Louie" | "Lāilakh";
  color: string;
  pic: ReactNode;
  load: () => Promise<{ default: ComponentType<ModuleProps> }>;
};

const INK = "#241b2f";
const O = PLACES[0].color;
const G = PLACES[1].color;
const B = PLACES[2].color;

const Pic = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 120 80" aria-hidden className="mod-pic">
    {children}
  </svg>
);

/** In learning order: small numbers first, fractions last. */
export const MODULES: ModuleInfo[] = [
  {
    id: "jumps",
    shelf: "numbers",
    title: "Friendly Jumps",
    topic: "Adding and subtracting",
    blurb: "Hop along a number line. Land on easy numbers. No borrowing needed.",
    host: "Louie",
    color: "#0F9B8E",
    pic: (
      <Pic>
        <line x1="10" y1="56" x2="110" y2="56" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        {[20, 40, 82, 100].map((x) => (
          <line key={x} x1={x} y1="50" x2={x} y2="62" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        ))}
        <path d="M20 50 Q30 30 40 50" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" />
        <path d="M40 50 Q61 8 82 50" fill="none" stroke={G} strokeWidth="4" strokeLinecap="round" />
        <path d="M82 50 Q91 32 100 50" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" />
      </Pic>
    ),
    load: () => import("./jumps"),
  },
  {
    id: "facts",
    shelf: "numbers",
    title: "Break-Apart Facts",
    topic: "Times tables",
    blurb: "Stuck on 7 × 8? Cut it into two facts you already know.",
    host: "Leo",
    color: "#FF7A59",
    pic: (
      <Pic>
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 7 }, (_, c) => (
            <circle key={`${r}-${c}`} cx={18 + c * 13 + (c >= 5 ? 8 : 0)} cy={16 + r * 15} r="5" fill={c >= 5 ? "#FFC857" : "#FF7A59"} stroke={INK} strokeWidth="1.8" />
          ))
        )}
        <line x1="80.5" y1="6" x2="80.5" y2="72" stroke={INK} strokeWidth="2.5" strokeDasharray="5 4" />
      </Pic>
    ),
    load: () => import("./facts"),
  },
  {
    id: "multiply",
    shelf: "numbers",
    title: "Stick Multiplication",
    topic: "Multiplying big numbers",
    blurb: "Cross lines. Count the dots where they meet. That is the answer.",
    host: "Leo",
    color: "#2563EB",
    pic: (
      <Pic>
        <line x1="40" y1="8" x2="40" y2="72" stroke={G} strokeWidth="5" strokeLinecap="round" />
        <line x1="72" y1="8" x2="72" y2="72" stroke={O} strokeWidth="5" strokeLinecap="round" />
        <line x1="86" y1="8" x2="86" y2="72" stroke={O} strokeWidth="5" strokeLinecap="round" />
        <line x1="20" y1="28" x2="104" y2="28" stroke={G} strokeWidth="5" strokeLinecap="round" />
        <line x1="20" y1="56" x2="104" y2="56" stroke={O} strokeWidth="5" strokeLinecap="round" />
        <circle cx="40" cy="28" r="6.5" fill={B} stroke="#fff" strokeWidth="2.5" />
        {[
          [72, 28],
          [86, 28],
          [40, 56],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="6.5" fill={G} stroke="#fff" strokeWidth="2.5" />
        ))}
        {[72, 86].map((x) => (
          <circle key={x} cx={x} cy="56" r="6.5" fill={O} stroke="#fff" strokeWidth="2.5" />
        ))}
      </Pic>
    ),
    load: () => import("./multiply/App"),
  },
  {
    id: "divide",
    shelf: "numbers",
    title: "Connect the Dots Division",
    topic: "Long division",
    blurb: "Each line grabs a group of dots. Count the lines. Done.",
    host: "Louie",
    color: "#059669",
    pic: (
      <Pic>
        <rect x="14" y="8" width="40" height="64" rx="10" fill={PLACES[1].soft} stroke={INK} strokeWidth="2" />
        <rect x="66" y="8" width="40" height="64" rx="10" fill={PLACES[0].soft} stroke={INK} strokeWidth="2" />
        <path d="M34 24 L78 24 L94 24" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" />
        <path d="M34 48 L78 48 L94 48" fill="none" stroke={O} strokeWidth="4" strokeLinecap="round" />
        {[24, 48].map((y) => (
          <g key={y}>
            <circle cx="34" cy={y} r="7" fill={G} stroke={INK} strokeWidth="2" />
            <circle cx="78" cy={y} r="7" fill={O} stroke={INK} strokeWidth="2" />
            <circle cx="94" cy={y} r="7" fill={O} stroke={INK} strokeWidth="2" />
          </g>
        ))}
      </Pic>
    ),
    load: () => import("./divide/App"),
  },
  {
    id: "factors",
    shelf: "numbers",
    title: "Factor Lab",
    topic: "Factors, primes and shared factors",
    blurb: "Build rectangles, split numbers into primes, and spot what divides what.",
    host: "Leo",
    color: "#7C3AED",
    pic: (
      <Pic>
        <line x1="60" y1="18" x2="36" y2="40" stroke={INK} strokeWidth="3" />
        <line x1="60" y1="18" x2="84" y2="40" stroke={INK} strokeWidth="3" />
        <line x1="84" y1="44" x2="68" y2="64" stroke={INK} strokeWidth="3" />
        <line x1="84" y1="44" x2="100" y2="64" stroke={INK} strokeWidth="3" />
        <circle cx="60" cy="16" r="12" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <circle cx="34" cy="42" r="11" fill="#FFC857" stroke={INK} strokeWidth="2.5" />
        <circle cx="84" cy="42" r="11" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <circle cx="68" cy="66" r="10" fill="#FFC857" stroke={INK} strokeWidth="2.5" />
        <circle cx="100" cy="66" r="10" fill="#FFC857" stroke={INK} strokeWidth="2.5" />
        <text x="60" y="20.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>12</text>
        <text x="34" y="46.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>2</text>
        <text x="84" y="46.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>6</text>
        <text x="68" y="70.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>2</text>
        <text x="100" y="70.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>3</text>
      </Pic>
    ),
    load: () => import("./factors"),
  },
  {
    id: "fractions",
    shelf: "numbers",
    title: "Slice It Fractions",
    topic: "Fractions",
    blurb: "Slice a square two ways. Now the pieces match and you can add them.",
    host: "Louie",
    color: "#DB2777",
    pic: (
      <Pic>
        <rect x="30" y="10" width="60" height="60" rx="4" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <rect x="30" y="10" width="20" height="60" fill="#F9A8D4" />
        <rect x="30" y="10" width="60" height="15" fill="#7DD3FC" opacity="0.75" />
        <line x1="50" y1="10" x2="50" y2="70" stroke={INK} strokeWidth="2" />
        <line x1="70" y1="10" x2="70" y2="70" stroke={INK} strokeWidth="2" />
        {[25, 40, 55].map((y) => (
          <line key={y} x1="30" y1={y} x2="90" y2={y} stroke={INK} strokeWidth="2" strokeDasharray="4 3" />
        ))}
        <rect x="30" y="10" width="60" height="60" rx="4" fill="none" stroke={INK} strokeWidth="2.5" />
      </Pic>
    ),
    load: () => import("./fractions"),
  },
  {
    id: "negatives",
    shelf: "bridge",
    title: "Light and Dark Numbers",
    topic: "Negative numbers",
    blurb: "Light numbers, dark numbers, and grey zero in the middle. The minus sign is just a lazy way to write dark.",
    host: "Louie",
    color: "#6B6475",
    pic: (
      <Pic>
        <defs>
          <linearGradient id="regFade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={INK} />
            <stop offset="0.5" stopColor="#9a94a0" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>
        <rect x="10" y="20" width="100" height="16" rx="8" fill="url(#regFade)" stroke={INK} strokeWidth="2.5" />
        <path d="M 78 16 l -6 -9 h 12 Z" fill="#FFC857" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        {[
          [24, INK, "#fff", "3"],
          [42, INK, "#fff", "2"],
          [60, "#9a94a0", "#fff", "0"],
          [78, "#fff", INK, "2"],
          [96, "#fff", INK, "3"],
        ].map(([x, fill, ink, t]) => (
          <g key={x}>
            <circle cx={x} cy="56" r="9" fill={fill as string} stroke={INK} strokeWidth="2" />
            <text x={x} y="60" textAnchor="middle" fontSize="10" fontWeight="800" fill={ink as string}>
              {t}
            </text>
          </g>
        ))}
      </Pic>
    ),
    load: () => import("./negatives"),
  },
  {
    id: "decimals",
    shelf: "bridge",
    title: "The Fence Stays",
    topic: "Decimals",
    blurb: "The dot never moves. The digits slide past it. Times ten is one slide to the left.",
    host: "Louie",
    color: "#DB2777",
    pic: (
      <Pic>
        {[
          [14, PLACES[1], ""],
          [38, PLACES[0], "3"],
          [70, PLACES[-1], "4"],
          [94, PLACES[-2], ""],
        ].map(([x, P, t]) => (
          <g key={x as number}>
            <rect x={x as number} y="14" width="22" height="52" rx="6" fill={(P as typeof PLACES[0]).soft} stroke={INK} strokeWidth="2" />
            <text x={(x as number) + 11} y="49" textAnchor="middle" fontSize="22" fontWeight="800" fill={(P as typeof PLACES[0]).ink}>
              {t as string}
            </text>
          </g>
        ))}
        <rect x="62" y="8" width="6" height="58" rx="3" fill="#f5b942" stroke="#8a5a0a" strokeWidth="1.5" />
        <circle cx="65" cy="72" r="3" fill={INK} />
        <path d="M 30 8 Q 40 0 50 8" fill="none" stroke={INK} strokeWidth="2" />
        <path d="M 28 9 l 7 -1 l -3 -6 Z" fill={INK} />
      </Pic>
    ),
    load: () => import("./decimals"),
  },
  {
    id: "ratios",
    shelf: "bridge",
    title: "Batches and Blocks",
    topic: "Ratios and percent",
    blurb: "Never work out the hard amount. Find one batch, or one ten-percent block, and build from there.",
    host: "Leo",
    color: "#0891B2",
    pic: (
      <Pic>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={10 + i * 10} y="26" width="10" height="28" fill={i < 3 ? "#F9A8D4" : "#fff"} stroke={INK} strokeWidth="1.5" />
        ))}
        <rect x="10" y="26" width="100" height="28" fill="none" stroke={INK} strokeWidth="2.5" rx="2" />
        <path d="M 10 60 v 5 H 40 v -5" fill="none" stroke="#DB2777" strokeWidth="2.5" />
        <text x="25" y="77" textAnchor="middle" fontSize="11" fontWeight="800" fill={INK}>30%</text>
        <text x="60" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill={INK}>10% each</text>
      </Pic>
    ),
    load: () => import("./ratios"),
  },
  {
    id: "algebra",
    shelf: "bridge",
    title: "The Mystery Box",
    topic: "Algebra",
    blurb: "x is a cardboard box with a number hiding inside. Keep the scale level and the box tells you.",
    host: "Leo",
    color: "#C98A3C",
    pic: (
      <Pic>
        <rect x="18" y="22" width="22" height="22" rx="3" fill="#E3B981" stroke={INK} strokeWidth="2.5" />
        <text x="29" y="39" textAnchor="middle" fontSize="14" fontWeight="800" fontStyle="italic" fill={INK}>x</text>
        <circle cx="50" cy="36" r="6" fill="#FFC857" stroke={INK} strokeWidth="2" />
        {[72, 86, 100, 79, 93].map((x, i) => (
          <circle key={x} cx={x} cy={i < 3 ? 38 : 25} r="6" fill="#FFC857" stroke={INK} strokeWidth="2" />
        ))}
        <path d="M 10 46 H 58 M 64 46 H 110" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M 34 46 V 58 H 87 V 46" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M 60 58 l -9 16 h 18 Z" fill="#F3E2C8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      </Pic>
    ),
    load: () => import("./algebra"),
  },
  {
    id: "angles",
    shelf: "peek",
    title: "The Angle Chase",
    topic: "Angles and parallel lines",
    blurb: "An angle is just a turn. Know one corner and you can chase down all the others. No protractor.",
    host: "Lāilakh",
    color: "#7C3AED",
    pic: (
      <Pic>
        <path d="M60 40 L88 22 A33 33 0 0 1 88 58 Z" fill="#DDD0FF" />
        <path d="M60 40 L32 58 A33 33 0 0 1 32 22 Z" fill="#DDD0FF" />
        <path d="M60 40 L88 22 A33 33 0 0 0 32 22 Z" fill="#FFE1A6" />
        <path d="M60 40 L32 58 A33 33 0 0 0 88 58 Z" fill="#FFE1A6" />
        <path d="M14 70 L106 10 M14 10 L106 70" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="40" r="4.5" fill={INK} />
      </Pic>
    ),
    load: () => import("./angles"),
  },
  {
    id: "pi",
    shelf: "peek",
    title: "The Circle's Secret",
    topic: "Where π comes from",
    blurb: "Every circle hides the same number. Trap it between two shapes and squeeze.",
    host: "Lāilakh",
    color: "#0F9B8E",
    pic: (
      <Pic>
        <rect x="26" y="6" width="68" height="68" fill="#FFE5DC" stroke="#FF7A59" strokeWidth="2.5" />
        <circle cx="60" cy="40" r="34" fill="#fff" stroke={INK} strokeWidth="3" />
        <polygon points="94,40 77,69.4 43,69.4 26,40 43,10.6 77,10.6" fill="#D7F0EC" stroke="#0F9B8E" strokeWidth="2.5" strokeLinejoin="round" />
        <text x="60" y="50" textAnchor="middle" fontSize="28" fontWeight="800" fontStyle="italic" fontFamily="Georgia, serif" fill={INK}>π</text>
      </Pic>
    ),
    load: () => import("./pi"),
  },
  {
    id: "trig",
    shelf: "peek",
    title: "Oscar's Triangles",
    topic: "Sine, cosine, tangent",
    blurb: "Oscar Had A Heap Of Apples. Seven words that measure a tree from its shadow.",
    host: "Lāilakh",
    color: "#EA580C",
    pic: (
      <Pic>
        <polygon points="16,66 100,66 100,14" fill="#FFF3D6" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M90 66 V56 H100" fill="none" stroke={INK} strokeWidth="2.5" />
        <path d="M42 66 A26 26 0 0 0 38 52.4" fill="none" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="34" cy="20" r="9" fill="#EF4444" stroke={INK} strokeWidth="2.5" />
        <path d="M34 11 q2 -6 7 -6" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <text x="108" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#EA580C">O</text>
        <text x="60" y="78" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0F9B8E">A</text>
        <text x="52" y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7C3AED">H</text>
      </Pic>
    ),
    load: () => import("./trig"),
  },
  {
    id: "letters",
    shelf: "peek",
    title: "The Little Letters",
    topic: "Math symbols",
    blurb: "n, π, θ, Δ, Σ, √, ∞, ε, i. Each one is a lazy nickname for a picture you already know.",
    host: "Lāilakh",
    color: "#DB2777",
    pic: (
      <Pic>
        {[
          ["Σ", 22, 34, "#7C3AED"],
          ["θ", 60, 32, "#0F9B8E"],
          ["Δ", 98, 34, "#EA580C"],
          ["ε", 22, 70, "#DB2777"],
          ["∞", 60, 68, "#2563EB"],
          ["i", 98, 70, "#B45309"],
        ].map(([ch, x, y, c]) => (
          <text key={ch} x={x} y={y} textAnchor="middle" fontSize="32" fontWeight="800" fontStyle="italic" fontFamily="Georgia, serif" fill={c as string}>
            {ch}
          </text>
        ))}
      </Pic>
    ),
    load: () => import("./letters"),
  },
];
