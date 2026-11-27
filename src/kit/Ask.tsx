import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { playTone } from "../shared/sound";

/**
 * A fill-in-the-blank line with an on-screen number pad.
 * Parts are text, blanks, or stacked fractions whose top/bottom can be blanks.
 */
export type FracPart = number | string | { blank: number };
export type AskPart = string | { blank: number } | { frac: [FracPart, FracPart] };

function answersOf(parts: AskPart[]): number[] {
  const out: number[] = [];
  for (const p of parts) {
    if (typeof p === "string") continue;
    if ("blank" in p) out.push(p.blank);
    else for (const f of p.frac) if (typeof f === "object") out.push(f.blank);
  }
  return out;
}

export function Ask({
  parts,
  accept,
  onRight,
  onWrong,
  reveal,
}: {
  parts: AskPart[];
  /** Custom check for all blanks together (default: each blank equals its answer). */
  accept?: (given: number[]) => boolean;
  onRight: (given: number[]) => void;
  onWrong: (given: number[]) => void;
  /** When true, a "Show me" button fills in the answers. */
  reveal?: boolean;
}) {
  const answers = useMemo(() => answersOf(parts), [parts]);
  const [vals, setVals] = useState<string[]>(() => answers.map(() => ""));
  const [active, setActive] = useState(0);
  const [bad, setBad] = useState<number[]>([]);
  const live = useRef({ vals, active });
  live.current = { vals, active };

  const type = (d: string) => {
    const { vals: v, active: a } = live.current;
    if (v[a].length >= 7) return;
    playTone("pop");
    setBad([]);
    setVals(v.map((x, i) => (i === a ? (x === "0" ? d : x + d) : x)));
  };
  const erase = () => {
    const { vals: v, active: a } = live.current;
    setBad([]);
    if (v[a] === "" && a > 0) return setActive(a - 1);
    setVals(v.map((x, i) => (i === a ? x.slice(0, -1) : x)));
  };
  const check = () => {
    const { vals: v, active: a } = live.current;
    const empty = v.findIndex((x) => x === "");
    if (empty >= 0) {
      if (v[a] !== "") setActive(empty);
      return;
    }
    const given = v.map(Number);
    const ok = accept ? accept(given) : given.every((g, i) => g === answers[i]);
    if (ok) return onRight(given);
    const wrong = accept ? given.map((_, i) => i) : given.map((g, i) => (g === answers[i] ? -1 : i)).filter((i) => i >= 0);
    setBad(wrong);
    setVals(v.map((x, i) => (wrong.includes(i) ? "" : x)));
    setActive(wrong[0] ?? 0);
    onWrong(given);
  };
  const act = useRef({ type, erase, check });
  act.current = { type, erase, check };

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) act.current.type(e.key);
      else if (e.key === "Backspace") act.current.erase();
      else if (e.key === "Enter") act.current.check();
      else if (e.key === "Tab" && answers.length > 1) setActive((a) => (a + 1) % answers.length);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [answers.length]);

  let n = -1;
  const box = (): ReactNode => {
    n += 1;
    const i = n;
    return (
      <button
        key={`b${i}`}
        type="button"
        className={`ask-box ${i === active ? "on" : ""} ${bad.includes(i) ? "bad" : ""}`}
        onClick={() => setActive(i)}
        aria-label={`Answer box ${i + 1}${vals[i] ? `, ${vals[i]}` : ", empty"}`}
      >
        {vals[i] || <span className="ask-q">?</span>}
      </button>
    );
  };
  const fracPart = (f: FracPart, k: string) => (typeof f === "object" ? box() : <span key={k}>{f}</span>);

  return (
    <div className="ask">
      <div className="ask-line">
        {parts.map((p, i) =>
          typeof p === "string" ? (
            <span key={i}>{p}</span>
          ) : "blank" in p ? (
            box()
          ) : (
            <span key={i} className="frac">
              {fracPart(p.frac[0], "t")}
              <i />
              {fracPart(p.frac[1], "b")}
            </span>
          )
        )}
      </div>
      <div className="keypad" role="group" aria-label="Number pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" onClick={() => type(d)}>
            {d}
          </button>
        ))}
        <button type="button" className="key-soft" onClick={erase} aria-label="Erase">
          ⌫
        </button>
        <button type="button" onClick={() => type("0")}>
          0
        </button>
        <button type="button" className="key-go" onClick={check} aria-label="Check my answer">
          ✓
        </button>
      </div>
      {reveal && (
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            setBad([]);
            setVals(answers.map(String));
          }}
        >
          Show me
        </button>
      )}
    </div>
  );
}

/** A stacked fraction for use in prose and boards. */
export function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return (
    <span className="frac">
      <span>{n}</span>
      <i />
      <span>{d}</span>
    </span>
  );
}
