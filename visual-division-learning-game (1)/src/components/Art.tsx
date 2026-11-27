import type { ArtKind, ItemKind } from "../game/content";

export function ItemIcon({ kind }: { kind: ItemKind }) {
  if (kind === "cookie") {
    return (
      <svg viewBox="0 0 48 48" className="item-svg" aria-hidden>
        <circle cx="24" cy="25" r="16" fill="#E7A85A" stroke="#241B2F" strokeWidth="2.4" />
        <circle cx="16" cy="20" r="2.2" fill="#5A3314" />
        <circle cx="24" cy="18" r="1.7" fill="#5A3314" />
        <circle cx="30" cy="24" r="2.3" fill="#5A3314" />
        <circle cx="20" cy="28" r="2" fill="#5A3314" />
        <circle cx="28" cy="30" r="1.6" fill="#5A3314" />
      </svg>
    );
  }
  if (kind === "apple") {
    return (
      <svg viewBox="0 0 48 48" className="item-svg" aria-hidden>
        <path d="M24 14c2-6 8-6 8-2" fill="none" stroke="#3F6B3A" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="24" cy="28" rx="13" ry="14" fill="#E85D4C" stroke="#241B2F" strokeWidth="2.4" />
        <ellipse cx="19" cy="24" rx="3" ry="5" fill="#F7B2A8" opacity="0.8" />
      </svg>
    );
  }
  if (kind === "star") {
    return (
      <svg viewBox="0 0 48 48" className="item-svg" aria-hidden>
        <path d="M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#FFC857" stroke="#241B2F" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="item-svg" aria-hidden>
      <rect x="18" y="8" width="12" height="30" rx="4" fill="#3B82F6" stroke="#241B2F" strokeWidth="2.2" />
      <polygon points="18,30 30,30 24,42" fill="#93C5FD" stroke="#241B2F" strokeWidth="2.2" />
      <rect x="18" y="8" width="12" height="6" rx="2" fill="#1E3A8A" />
    </svg>
  );
}

function Plate({ x, label }: { x: number; label: string }) {
  return (
    <g>
      <ellipse cx={x} cy="108" rx="52" ry="16" fill="#F3E2C8" stroke="#241B2F" strokeWidth="2.5" />
      <text x={x} y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#241B2F">
        {label}
      </text>
    </g>
  );
}

export function ConceptArt({ kind }: { kind: ArtKind }) {
  return (
    <div className="art-frame" aria-hidden>
      {kind === "hello" && <HelloArt />}
      {kind === "fair" && <FairArt />}
      {kind === "groups" && <GroupsArt />}
      {kind === "digits" && <DigitsArt />}
      {kind === "places" && <PlacesArt />}
      {kind === "trade" && <TradeArt />}
      {kind === "lines" && <LinesArt />}
      {kind === "zero" && <ZeroArt />}
      {kind === "shape" && <ShapeArt />}
      {kind === "borrow" && <BorrowArt />}
      {kind === "fraction" && <FractionArt />}
      {kind === "fence" && <FenceArt />}
      {kind === "hundredths" && <HundredthsArt />}
    </div>
  );
}

function HelloArt() {
  return (
    <svg viewBox="0 0 320 150">
      <rect x="8" y="18" width="90" height="110" rx="16" fill="#FFD15C" stroke="#241B2F" strokeWidth="3" />
      <circle cx="53" cy="58" r="22" fill="#E8B48A" stroke="#241B2F" strokeWidth="3" />
      <path d="M40 56h8M58 56h8" stroke="#241B2F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M44 68q9 8 18 0" fill="none" stroke="#241B2F" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="118" y="36" width="180" height="78" rx="16" fill="#FFF" stroke="#241B2F" strokeWidth="3" />
      <text x="208" y="72" textAnchor="middle" fontSize="18" fontWeight="700" fill="#241B2F">
        the easy way
      </text>
      <text x="208" y="94" textAnchor="middle" fontSize="13" fill="#9A3412">
        connect, then count
      </text>
    </svg>
  );
}

function FairArt() {
  return (
    <svg viewBox="0 0 320 150">
      <Plate x={90} label="plate" />
      <Plate x={230} label="plate" />
      {[70, 90, 110, 210, 230, 250].map((x, i) => (
        <circle key={x} cx={x} cy={78 - (i % 3) * 2} r="12" fill="#E7A85A" stroke="#241B2F" strokeWidth="2" />
      ))}
    </svg>
  );
}

function GroupsArt() {
  return (
    <svg viewBox="0 0 320 150">
      {[0, 1, 2, 3].map((g) => (
        <g key={g}>
          <rect x={18 + g * 76} y="36" width="66" height="78" rx="18" fill="none" stroke={["#EA580C", "#059669", "#2563EB", "#DB2777"][g]} strokeWidth="4" />
          <circle cx={40 + g * 76} cy="74" r="10" fill="#FFC857" stroke="#241B2F" strokeWidth="2" />
          <circle cx={62 + g * 76} cy="74" r="10" fill="#FFC857" stroke="#241B2F" strokeWidth="2" />
        </g>
      ))}
      <text x="160" y="140" textAnchor="middle" fontSize="13" fontWeight="700" fill="#241B2F">
        8 stars ÷ groups of 2 = 4 lines
      </text>
    </svg>
  );
}

function DigitsArt() {
  return (
    <svg viewBox="0 0 320 150">
      <text x="48" y="92" fontSize="64" fontWeight="700" fill="#EA580C">
        4
      </text>
      <path d="M100 74h36" stroke="#241B2F" strokeWidth="3" markerEnd="url(#arr)" />
      <defs>
        <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0 0l6 3-6 3z" fill="#241B2F" />
        </marker>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={168 + (i % 2) * 36} cy={48 + Math.floor(i / 2) * 36} r="12" fill="#EA580C" stroke="#241B2F" strokeWidth="2.4" />
      ))}
    </svg>
  );
}

function PlacesArt() {
  const cols = [
    { x: 36, name: "100s", color: "#2563EB", n: 2 },
    { x: 126, name: "10s", color: "#059669", n: 3 },
    { x: 216, name: "1s", color: "#EA580C", n: 4 },
  ];
  return (
    <svg viewBox="0 0 320 150">
      {cols.map((c) => (
        <g key={c.name}>
          <rect x={c.x} y="18" width="68" height="112" rx="12" fill="#FFF" stroke={c.color} strokeWidth="3" />
          <text x={c.x + 34} y="36" textAnchor="middle" fontSize="12" fontWeight="700" fill={c.color}>
            {c.name}
          </text>
          {Array.from({ length: c.n }, (_, i) => (
            <circle key={i} cx={c.x + 34} cy={54 + i * 16} r="6" fill={c.color} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function TradeArt() {
  return (
    <svg viewBox="0 0 320 150">
      <rect x="16" y="24" width="80" height="100" rx="12" fill="#D1FAE5" stroke="#059669" strokeWidth="3" />
      <circle cx="56" cy="70" r="14" fill="#059669" stroke="#241B2F" strokeWidth="2" />
      <text x="56" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#065F46">
        1 ten
      </text>
      <path d="M110 74h48" stroke="#241B2F" strokeWidth="3" />
      <path d="M150 66l12 8-12 8" fill="none" stroke="#241B2F" strokeWidth="3" />
      <text x="134" y="62" textAnchor="middle" fontSize="12" fontWeight="700">
        ×10
      </text>
      <rect x="176" y="24" width="124" height="100" rx="12" fill="#FFEDD5" stroke="#EA580C" strokeWidth="3" />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={196 + (i % 5) * 18} cy={52 + Math.floor(i / 5) * 22} r="6" fill="#EA580C" />
      ))}
      <text x="238" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9A3412">
        10 ones
      </text>
    </svg>
  );
}

function LinesArt() {
  return (
    <svg viewBox="0 0 320 150">
      {[0, 1, 2, 3].map((g) => (
        <g key={g}>
          <line x1={40 + g * 70} y1="36" x2={40 + g * 70} y2="100" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" />
          <circle cx={40 + g * 70} cy="48" r="10" fill="#FFF" stroke="#EA580C" strokeWidth="4" />
          <circle cx={40 + g * 70} cy="86" r="10" fill="#FFF" stroke="#EA580C" strokeWidth="4" />
        </g>
      ))}
      <text x="160" y="132" textAnchor="middle" fontSize="14" fontWeight="700" fill="#241B2F">
        4 orange lines → answer 4
      </text>
    </svg>
  );
}

function ZeroArt() {
  return (
    <svg viewBox="0 0 320 150">
      {[
        { x: 30, t: "2", c: "#2563EB", dots: 2 },
        { x: 120, t: "0", c: "#059669", dots: 0 },
        { x: 210, t: "2", c: "#EA580C", dots: 2 },
      ].map((col) => (
        <g key={col.x}>
          <text x={col.x + 30} y="28" textAnchor="middle" fontSize="22" fontWeight="700" fill={col.c}>
            {col.t}
          </text>
          <rect x={col.x} y="36" width="60" height="80" rx="10" fill="#FFF" stroke={col.c} strokeWidth="3" />
          {Array.from({ length: col.dots }, (_, i) => (
            <circle key={i} cx={col.x + 30} cy={58 + i * 22} r="8" fill={col.c} />
          ))}
        </g>
      ))}
      <text x="160" y="140" textAnchor="middle" fontSize="13" fontWeight="700">
        202 — the zero holds the tens spot
      </text>
    </svg>
  );
}

function ShapeArt() {
  return (
    <svg viewBox="0 0 320 150">
      <rect x="30" y="28" width="70" height="90" rx="12" fill="#D1FAE5" stroke="#059669" strokeWidth="3" />
      <circle cx="65" cy="74" r="12" fill="#059669" />
      <text x="65" y="136" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065F46">
        grab 1
      </text>
      <path d="M108 74 C 140 40, 170 110, 206 74" fill="none" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" />
      <rect x="206" y="28" width="80" height="90" rx="12" fill="#FFEDD5" stroke="#EA580C" strokeWidth="3" />
      <circle cx="232" cy="58" r="10" fill="#EA580C" />
      <circle cx="258" cy="86" r="10" fill="#EA580C" />
      <text x="246" y="136" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9A3412">
        grab 2
      </text>
    </svg>
  );
}

function BorrowArt() {
  return (
    <svg viewBox="0 0 320 150">
      <text x="20" y="28" fontSize="13" fontWeight="700" fill="#241B2F">
        short on ones? trade a ten
      </text>
      <circle cx="70" cy="70" r="14" fill="#059669" stroke="#241B2F" strokeWidth="2" />
      <path d="M96 70h40" stroke="#241B2F" strokeWidth="3" />
      <path d="M128 62l12 8-12 8" fill="none" stroke="#241B2F" strokeWidth="3" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={168 + i * 22} cy="70" r="8" fill="#EA580C" stroke="#241B2F" strokeWidth="2" />
      ))}
      <text x="160" y="120" textAnchor="middle" fontSize="13" fontWeight="700">
        1 ten-dot → 10 one-dots, then connect
      </text>
    </svg>
  );
}

function FractionArt() {
  return (
    <svg viewBox="0 0 320 150">
      <text x="36" y="88" fontSize="42" fontWeight="700" fill="#241B2F">
        3
      </text>
      <text x="92" y="58" textAnchor="middle" fontSize="28" fontWeight="700" fill="#7C3AED">
        1
      </text>
      <line x1="74" y1="68" x2="112" y2="68" stroke="#7C3AED" strokeWidth="4" />
      <text x="92" y="96" textAnchor="middle" fontSize="28" fontWeight="700" fill="#7C3AED">
        2
      </text>
      <text x="150" y="80" fontSize="14" fontWeight="700" fill="#241B2F">
        leftover 1
      </text>
      <text x="150" y="100" fontSize="14" fontWeight="700" fill="#241B2F">
        divisor 2
      </text>
    </svg>
  );
}

function FenceArt() {
  return (
    <svg viewBox="0 0 320 150">
      <text x="70" y="36" textAnchor="middle" fontSize="22" fontWeight="700" fill="#EA580C">
        0
      </text>
      <text x="150" y="36" textAnchor="middle" fontSize="22" fontWeight="700" fill="#DB2777">
        5
      </text>
      <rect x="28" y="48" width="84" height="70" rx="10" fill="#FFEDD5" stroke="#EA580C" strokeWidth="3" />
      <text x="70" y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9A3412">
        ones
      </text>
      <rect x="124" y="28" width="10" height="100" rx="3" fill="#F5B942" stroke="#241B2F" strokeWidth="2" />
      <rect x="156" y="48" width="90" height="70" rx="10" fill="#FCE7F3" stroke="#DB2777" strokeWidth="3" />
      <text x="201" y="90" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9D174D">
        tenths
      </text>
      <text x="250" y="140" fontSize="12" fontWeight="700">
        fence stays
      </text>
    </svg>
  );
}

function HundredthsArt() {
  return (
    <svg viewBox="0 0 320 150">
      <text x="40" y="40" fontSize="28" fontWeight="700" fill="#EA580C">
        0
      </text>
      <text x="78" y="40" fontSize="28" fontWeight="700" fill="#F5B942">
        .
      </text>
      <text x="100" y="40" fontSize="28" fontWeight="700" fill="#DB2777">
        0
      </text>
      <text x="150" y="40" fontSize="28" fontWeight="700" fill="#0891B2">
        4
      </text>
      <text x="40" y="70" fontSize="12" fontWeight="700" fill="#9A3412">
        ones
      </text>
      <text x="96" y="70" fontSize="12" fontWeight="700" fill="#9D174D">
        tenths
      </text>
      <text x="150" y="70" fontSize="12" fontWeight="700" fill="#155E75">
        hundredths
      </text>
      <text x="20" y="112" fontSize="14" fontWeight="700" fill="#241B2F">
        1 ÷ 25 = 0.04
      </text>
      <text x="20" y="132" fontSize="12" fill="#241B2F">
        The zero in tenths holds the spot. The fence never moved.
      </text>
    </svg>
  );
}

export function ColorKey({ places }: { places: number[] }) {
  return (
    <div className="color-key">
      {places.map((p) => {
        const info = placeNameColor(p);
        return (
          <span key={p} className="key-chip" style={{ background: info.soft, color: info.color }}>
            <i style={{ background: info.color }} />
            {info.name}
          </span>
        );
      })}
    </div>
  );
}

function placeNameColor(p: number) {
  if (p === 3) return { name: "thousands", color: "#7C3AED", soft: "#EDE9FE" };
  if (p === 2) return { name: "hundreds", color: "#2563EB", soft: "#DBEAFE" };
  if (p === 1) return { name: "tens", color: "#059669", soft: "#D1FAE5" };
  if (p === 0) return { name: "ones", color: "#EA580C", soft: "#FFEDD5" };
  if (p === -1) return { name: "tenths", color: "#DB2777", soft: "#FCE7F3" };
  return { name: "hundredths", color: "#0891B2", soft: "#CFFAFE" };
}
