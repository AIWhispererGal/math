export type LeoMood = "idle" | "happy" | "thinking" | "celebrate" | "sleepy";

export default function LazyLeo({ mood = "idle", size = 140 }: { mood?: LeoMood; size?: number }) {
  const eyeY = mood === "sleepy" ? 62 : 58;
  const mouth =
    mood === "celebrate"
      ? "M 52 78 Q 65 92 78 78"
      : mood === "happy"
      ? "M 54 78 Q 65 86 76 78"
      : mood === "thinking"
      ? "M 56 82 Q 65 80 74 82"
      : mood === "sleepy"
      ? "M 58 82 Q 65 84 72 82"
      : "M 55 80 Q 65 84 75 80";

  return (
    <div className="relative select-none" style={{ width: size, height: size * 1.15 }}>
      <svg viewBox="0 0 130 150" width={size} height={size * 1.15} className={mood === "celebrate" ? "animate-bounce-soft" : mood === "idle" ? "animate-floaty" : ""}>
        {/* shadow */}
        <ellipse cx="65" cy="142" rx="38" ry="7" fill="#00000018" />
        {/* body - hoodie */}
        <path d="M 30 108 Q 30 88 65 88 Q 100 88 100 108 L 100 132 Q 100 140 92 140 L 38 140 Q 30 140 30 132 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
        {/* hoodie pocket */}
        <rect x="48" y="118" width="34" height="16" rx="6" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
        {/* hoodie strings */}
        <line x1="58" y1="92" x2="56" y2="106" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="72" y1="92" x2="74" y2="106" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="56" cy="108" r="3" fill="#92400E" />
        <circle cx="74" cy="108" r="3" fill="#92400E" />
        {/* pencil in hand */}
        <g transform="rotate(28 100 112)">
          <rect x="96" y="96" width="8" height="26" rx="2" fill="#FDE047" stroke="#854D0E" strokeWidth="2" />
          <polygon points="96,122 104,122 100,132" fill="#FDE68A" stroke="#854D0E" strokeWidth="2" />
          <polygon points="98.5,128 101.5,128 100,132" fill="#1F2937" />
          <rect x="96" y="92" width="8" height="5" rx="2" fill="#F472B6" stroke="#854D0E" strokeWidth="2" />
        </g>
        {/* arm */}
        <path d="M 98 106 Q 108 108 104 118" fill="none" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
        <circle cx="103" cy="119" r="6" fill="#FFD9B3" stroke="#92400E" strokeWidth="2" />
        {/* neck */}
        <rect x="57" y="80" width="16" height="12" rx="4" fill="#FFD9B3" stroke="#92400E" strokeWidth="2" />
        {/* head */}
        <circle cx="65" cy="55" r="34" fill="#FFD9B3" stroke="#92400E" strokeWidth="3" />
        {/* ears */}
        <circle cx="31" cy="58" r="7" fill="#FFD9B3" stroke="#92400E" strokeWidth="2.5" />
        <circle cx="99" cy="58" r="7" fill="#FFD9B3" stroke="#92400E" strokeWidth="2.5" />
        {/* messy hair */}
        <path d="M 32 52 Q 28 22 52 18 Q 58 10 68 16 Q 78 8 86 18 Q 102 22 98 52 Q 92 38 84 40 Q 80 30 70 34 Q 60 28 52 36 Q 42 34 38 44 Q 34 46 32 52 Z" fill="#7C4A21" stroke="#5B3413" strokeWidth="2.5" strokeLinejoin="round" />
        {/* hair tuft */}
        <path d="M 62 18 Q 64 8 72 12" fill="none" stroke="#7C4A21" strokeWidth="4" strokeLinecap="round" />
        {/* eyes */}
        {mood === "sleepy" ? (
          <>
            <path d="M 44 58 Q 50 62 56 58" fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
            <path d="M 74 58 Q 80 62 86 58" fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : mood === "celebrate" ? (
          <>
            <path d="M 44 56 Q 50 50 56 56" fill="none" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 74 56 Q 80 50 86 56" fill="none" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="50" cy={eyeY} r="4.5" fill="#1F2937" />
            <circle cx="80" cy={eyeY} r="4.5" fill="#1F2937" />
            <circle cx="51.5" cy={eyeY - 1.5} r="1.5" fill="white" />
            <circle cx="81.5" cy={eyeY - 1.5} r="1.5" fill="white" />
          </>
        )}
        {/* brows - lazy */}
        <path d="M 42 48 Q 50 45 58 48" fill="none" stroke="#7C4A21" strokeWidth="3" strokeLinecap="round" />
        <path d="M 72 48 Q 80 45 88 48" fill="none" stroke="#7C4A21" strokeWidth="3" strokeLinecap="round" />
        {/* nose */}
        <path d="M 65 62 Q 68 66 65 68" fill="none" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        {/* mouth */}
        <path d={mouth} fill={mood === "celebrate" ? "#7C2D12" : "none"} stroke="#7C2D12" strokeWidth="3" strokeLinecap="round" />
        {/* cheek blush */}
        <circle cx="42" cy="70" r="5" fill="#FCA5A5" opacity="0.7" />
        <circle cx="88" cy="70" r="5" fill="#FCA5A5" opacity="0.7" />
        {/* Zzz for sleepy */}
        {mood === "sleepy" && (
          <>
            <text x="102" y="30" fontSize="16" fontWeight="800" fill="#2563EB" fontFamily="sans-serif">z</text>
            <text x="110" y="18" fontSize="20" fontWeight="800" fill="#2563EB" fontFamily="sans-serif">z</text>
          </>
        )}
        {/* thinking bubble dots */}
        {mood === "thinking" && (
          <>
            <circle cx="104" cy="42" r="4" fill="#BFDBFE" stroke="#2563EB" strokeWidth="1.5" />
            <circle cx="112" cy="34" r="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
          </>
        )}
        {/* star for celebrate */}
        {mood === "celebrate" && (
          <text x="100" y="28" fontSize="22">⭐</text>
        )}
      </svg>

    </div>
  );
}
