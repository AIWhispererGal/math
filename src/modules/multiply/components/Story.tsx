import { sound } from "../../../shared/sound";

export default function Story({ onClose, onTry }: { onClose: () => void; onTry: () => void }) {
  const handleClose = () => {
    sound.next();
    onClose();
  };

  const handleTry = () => {
    sound.next();
    onTry();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1f2a44]/70 p-3" onClick={handleClose}>
      <div className="pop flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between bg-sky-500 px-5 py-3 text-white">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-sky-100">A true story</div>
            <h2 className="font-display text-2xl font-extrabold leading-none">Ramanujan and the taxi number</h2>
          </div>
          <button onClick={handleClose} aria-label="Close" className="rounded-full bg-white/25 px-3 py-1 font-extrabold hover:bg-white/40">✕</button>
        </div>
        <div className="space-y-3 overflow-y-auto p-5 text-[15px] font-semibold leading-relaxed text-slate-700">
          <p>
            Srinivasa Ramanujan was born in India in 1887. His family did not have much money. Paper cost a lot, so he did his
            math on a slate with chalk. He saved paper for his best ideas. He taught himself most of what he knew, and he filled
            notebooks with number patterns.
          </p>
          <div className="flex items-center gap-4 rounded-2xl bg-amber-50 p-3">
            <svg viewBox="0 0 150 80" width={130} height={70} className="shrink-0" role="img" aria-label="A taxi with the number 1729">
              <rect x="10" y="34" width="130" height="28" rx="8" fill="#facc15" stroke="#1f2a44" strokeWidth="3" />
              <path d="M 38 34 L 50 14 L 102 14 L 114 34 Z" fill="#fde68a" stroke="#1f2a44" strokeWidth="3" strokeLinejoin="round" />
              <circle cx="42" cy="64" r="11" fill="#1f2a44" /><circle cx="42" cy="64" r="4" fill="#cbd5e1" />
              <circle cx="110" cy="64" r="11" fill="#1f2a44" /><circle cx="110" cy="64" r="4" fill="#cbd5e1" />
              <rect x="54" y="40" width="44" height="16" rx="3" fill="#fff" stroke="#1f2a44" strokeWidth="2" />
              <text x="76" y="52.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1f2a44">1729</text>
            </svg>
            <p>
              Later he went to England to work with a math teacher named G. H. Hardy. One day Ramanujan was sick, and Hardy
              came to see him. Hardy said his taxi had a boring number: <b>1729</b>.
            </p>
          </div>
          <p>
            “No!” said Ramanujan. “It is a very interesting number.” He knew that 1729 is the smallest number you can make by
            adding two cubes in two different ways:
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl bg-sky-50 p-3 text-center">
              <div className="text-xs font-extrabold text-sky-700">1×1×1 + 12×12×12</div>
              <div className="font-display text-xl font-extrabold text-[#1f2a44]">1 + 1728 = 1729</div>
            </div>
            <div className="rounded-2xl bg-rose-50 p-3 text-center">
              <div className="text-xs font-extrabold text-rose-700">9×9×9 + 10×10×10</div>
              <div className="font-display text-xl font-extrabold text-[#1f2a44]">729 + 1000 = 1729</div>
            </div>
          </div>
          <p className="rounded-2xl bg-emerald-50 p-3 font-bold text-emerald-800">
            Leo says: He played with numbers so much that every number felt like a friend. You are playing with numbers too,
            every time you draw lines and count dots!
          </p>
        </div>
        <div className="flex gap-3 border-t border-slate-100 px-5 py-3">
          <button onClick={handleTry} className="btn flex-1 border-amber-600 bg-amber-400 py-2 text-[#1f2a44]">Try 12 × 12 with lines</button>
          <button onClick={handleClose} className="btn border-slate-300 bg-slate-100 px-5 py-2 text-slate-600">Back</button>
        </div>
      </div>
    </div>
  );
}
