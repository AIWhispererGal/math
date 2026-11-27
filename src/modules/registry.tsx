import type { ComponentType, ReactNode } from "react";
import { PLACES } from "../shared/places";

export type ModuleProps = { onHome: () => void };

export type ModuleInfo = {
  id: string;
  /** Name of the method. */
  title: string;
  /** The school topic it helps with. */
  topic: string;
  /** One sentence a kid can read. */
  blurb: string;
  host: "Leo" | "Louie";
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
];
