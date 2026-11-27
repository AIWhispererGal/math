import { useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { Problem } from "../game/content";
import { placeInfo } from "../game/places";
import {
  applyStep,
  createBoard,
  explainStep,
  formatFullAnswer,
  formatQuotient,
  multiplyCheck,
  patternAt,
  solveProblem,
  successLine,
  type Board,
  type Step,
} from "../game/solver";
import { Ghost, readDrop, usePointerDrag, type Payload } from "./drag";
import { DotBoard } from "./DotBoard";
import { Louie, type Mood } from "../../../shared/Louie";
import { playTone } from "../../../shared/sound";

type DivideProblem = Extract<Problem, { kind: "divide" }>;

function visiblePlaces(dividend: number, steps: Step[], index: number) {
  const H = String(dividend).length - 1;
  let low = 0;
  for (const s of steps.slice(0, index + 1)) {
    if (s.kind === "fence") low = Math.min(low, -1);
    if ("qPlace" in s && typeof s.qPlace === "number" && s.qPlace < 0) low = Math.min(low, s.qPlace);
    if (s.kind === "trade" && s.to < 0) low = Math.min(low, s.to);
  }
  const places: number[] = [];
  for (let p = H; p >= low; p--) places.push(p);
  return places;
}

function liveEquation(dividend: number, divisor: number, solvedQ: { place: number; digit: number }[], answers: Record<number, number>, step?: Step) {
  if (!solvedQ.length) return `${dividend} ÷ ${divisor} =`;
  const hi = Math.max(...solvedQ.map((d) => d.place), 0);
  const lo = Math.min(...solvedQ.map((d) => d.place), 0);
  let s = "";
  for (let p = hi; p >= lo; p--) {
    if (p === -1) s += ".";
    if (answers[p] !== undefined) s += String(answers[p]);
    else if (step && "qPlace" in step && step.qPlace === p && step.kind === "digit") s += "_";
    else if (solvedQ.some((d) => d.place === p)) s += "·";
  }
  return `${dividend} ÷ ${divisor} = ${s}`;
}

function wrongMessage(step: Step, payload: Payload): string {
  if (step.kind === "connect") {
    if (payload.type !== "line") return "That is not a line. Grab a colored line from the tray.";
    if (payload.place !== step.qPlace) {
      return `That is a ${placeInfo(payload.place).name} line. You need a ${placeInfo(step.qPlace).name} line. Match the color to the column.`;
    }
    return `Drop the line on the ${placeInfo(step.qPlace).name} column. The line ends there.`;
  }
  if (step.kind === "digit") {
    if (payload.type !== "digit") return "Drag a digit into the answer box.";
    if (step.digit === 0) return "No line fits in this column. The digit is 0. Zero holds the spot.";
    return `Count the ${placeInfo(step.qPlace).name} lines again. ${payload.digit} does not match.`;
  }
  if (step.kind === "trade") {
    return `Trade from ${placeInfo(step.from).name} into ${placeInfo(step.to).name}. One dot becomes ten.`;
  }
  if (step.kind === "fence") return "Drag the gold fence so it stands between ones and tenths.";
  if (step.kind === "remainder") return "Add the value of the leftover dots. A ten-dot is worth 10, not 1.";
  if (step.kind === "fraction") return "Leftover goes on top. The divisor goes on the bottom.";
  if (step.kind === "simplify") return "That number does not split both. Try 2, 3, or 5.";
  return "Try the glowing spot.";
}

function matches(step: Step, payload: Payload, dropKind: string, extra: Record<string, string>) {
  if (step.kind === "connect") {
    return payload.type === "line" && payload.place === step.qPlace && dropKind === "column" && Number(extra.place) === step.qPlace;
  }
  if (step.kind === "digit") {
    return payload.type === "digit" && payload.digit === step.digit && dropKind === "digit" && Number(extra.place) === step.qPlace;
  }
  if (step.kind === "trade") {
    const fromOk =
      (payload.type === "dot" && payload.place === step.from) ||
      (payload.type === "stack" && payload.from === step.from);
    const toOk =
      (dropKind === "column" && Number(extra.place) === step.to) ||
      (dropKind === "trade" && Number(extra.to) === step.to);
    return fromOk && toOk;
  }
  if (step.kind === "fence") return payload.type === "fence" && dropKind === "fence";
  if (step.kind === "remainder") return payload.type === "chip" && payload.value === step.value && dropKind === "rem";
  if (step.kind === "fraction") {
    if (payload.type !== "chip" || dropKind !== "frac") return false;
    if (extra.slot === "num") return payload.value === step.num;
    if (extra.slot === "den") return payload.value === step.den;
    return false;
  }
  if (step.kind === "simplify") return payload.type === "factor" && payload.factor === step.factor && dropKind === "simplify";
  return false;
}

export function DividePlay({
  problem,
  name,
  sound,
  onDone,
}: {
  problem: DivideProblem;
  name: string;
  sound: boolean;
  onDone: (r: { clean: boolean; points: number }) => void;
}) {
  const guide = Boolean(problem.guide);
  const solved = useMemo(
    () =>
      solveProblem(problem.dividend, problem.divisor, {
        decimalPlaces: problem.decimals ?? 0,
        remainder: problem.remainder ?? "none",
      }),
    [problem],
  );
  const [board, setBoard] = useState<Board>(() => createBoard(problem.dividend));
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(0);
  const [selected, setSelected] = useState<Payload | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("talk");
  const [points, setPoints] = useState(0);
  const [done, setDone] = useState(false);
  const [fracFill, setFracFill] = useState<{ num?: number; den?: number }>({});
  const [fresh, setFresh] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [showCheck, setShowCheck] = useState(false);
  const [why, setWhy] = useState(guide);
  const pointsRef = useRef(0);
  const assistedRef = useRef(false);

  const step = solved.steps[index];
  const explained = step ? explainStep(step, { dividend: problem.dividend, divisor: problem.divisor }) : null;
  const showFull = guide || hint >= 1 || why;
  const glow = guide || hint >= 2;

  const { bind, ghost } = usePointerDrag(
    (payload, el) => {
      const drop = readDrop(el);
      if (!drop) {
        setNote("Drop it on the board. The glowing spot is the easy target.");
        setMood("oops");
        return;
      }
      act(payload, drop.kind, {
        place: drop.place !== undefined ? String(drop.place) : "",
        to: drop.to !== undefined ? String(drop.to) : "",
        slot: drop.slot ?? "",
      });
    },
    (payload) => setSelected(payload),
  );

  function addPts(n: number) {
    pointsRef.current += n;
    setPoints(pointsRef.current);
  }

  function accept(forceAssist = false) {
    if (!step) return;
    const nowAssist = assistedRef.current || forceAssist || hint >= 3;
    if (nowAssist) assistedRef.current = true;
    try {
      const prev = new Set(board.dots.map((d) => d.id));
      const next = applyStep(board, step, problem.divisor);
      setFresh(next.dots.filter((d) => !prev.has(d.id)).map((d) => d.id));
      setBoard(next);
      addPts(nowAssist && forceAssist ? 2 : hint > 0 ? 6 : 10);
      playTone(step.kind === "trade" ? "trade" : "ok", sound);
      setNote(null);
      setSelected(null);
      setHint(0);
      setWhy(guide);
      setFracFill({});
      setMood(step.kind === "digit" || step.kind === "fence" ? "cheer" : "talk");
      if (index + 1 >= solved.steps.length) {
        addPts(12 + (nowAssist ? 0 : 10));
        setDone(true);
        setMood("cheer");
        playTone("win", sound);
      } else {
        setIndex(index + 1);
      }
    } catch {
      setNote("The dots got tangled. Tap Nudge and Louie will do this one step.");
      setMood("oops");
    }
  }

  function act(payload: Payload, dropKind: string, extra: Record<string, string>) {
    if (!step || done) return;
    if (step.kind === "fraction" && matches(step, payload, dropKind, extra)) {
      const nextFill = { ...fracFill, [extra.slot]: payload.type === "chip" ? payload.value : undefined };
      setFracFill(nextFill);
      playTone("pop", sound);
      setNote(extra.slot === "num" ? "Top number is in. Now the bottom." : "Bottom number is in.");
      if (nextFill.num === step.num && nextFill.den === step.den) accept();
      return;
    }
    if (matches(step, payload, dropKind, extra)) {
      accept();
      return;
    }
    playTone("no", sound);
    setMood("oops");
    setShake(true);
    window.setTimeout(() => setShake(false), 420);
    if (step.kind === "remainder" && payload.type === "chip") {
      const unused = board.dots.filter((d) => !d.used).length;
      if (payload.value === unused && payload.value !== step.value) {
        setNote("You counted dots. Check the place. A ten-dot is worth 10, not 1.");
        return;
      }
    }
    setNote(wrongMessage(step, payload));
  }

  function nudge() {
    if (!step) return;
    if (hint >= 2) {
      setHint(3);
      accept(true);
      return;
    }
    setHint((h) => h + 1);
    setWhy(true);
    setMood("think");
  }

  const places = visiblePlaces(problem.dividend, solved.steps, Math.min(index, solved.steps.length - 1));
  const showFence = solved.steps.slice(0, index + 1).some((s) => s.kind === "fence") || board.fence;
  const linePlaces = [...new Set(solved.quotient.map((q) => q.place))].sort((a, b) => b - a);

  const speech = done
    ? successLine(problem.dividend, problem.divisor, solved, name || "Friend")
    : note
      ? note
      : explained
        ? showFull
          ? explained.full
          : explained.short
        : "";

  const remChoices = useMemo(() => {
    if (!step || step.kind !== "remainder") return [];
    const dots = board.dots.filter((d) => !d.used).length;
    const set = new Set<number>([step.value, dots, step.value + 1, Math.max(0, step.value - 1)]);
    return [...set].sort((a, b) => a - b);
  }, [step, board.dots]);

  const fracChoices = useMemo(() => {
    if (!step || step.kind !== "fraction") return [];
    return [...new Set([step.num, step.den, step.num + 1, Math.max(1, step.den - 1)])].sort((a, b) => a - b);
  }, [step]);

  function onZone(kind: string, extra: Record<string, string> = {}) {
    if (!selected) {
      setNote("Tap a tool first, or drag it. Then tap the spot.");
      return;
    }
    act(selected, kind, extra);
  }

  function onDotDown(e: ReactPointerEvent, place: number) {
    if (!step || step.kind !== "trade" || place !== step.from) return;
    bind({ type: "dot", place }, "dot", placeInfo(place).color).onPointerDown(e);
  }

  const shape = patternAt(problem.divisor, 0);

  return (
    <div className={`divide-play ${shake ? "shake" : ""}`}>
      <div className="eq-bar">
        <span>{liveEquation(problem.dividend, problem.divisor, solved.quotient, board.answers, step)}</span>
        <span className="step-count">
          step {Math.min(index + 1, solved.steps.length)} / {solved.steps.length}
        </span>
      </div>
      <div className="pips" aria-hidden>
        {solved.steps.map((_, i) => (
          <i key={i} className={i < index || done ? "on" : i === index ? "now" : ""} />
        ))}
      </div>
      <div className="tracker">
        {places.map((p) => (
          <span key={p} className="track-wrap">
            {showFence && p === -1 && <span className={`mini-fence ${board.fence ? "up" : ""}`} />}
            <span
              className={`track ${step && "qPlace" in step && step.qPlace === p ? "on" : ""}`}
              style={{ background: placeInfo(p).soft, color: placeInfo(p).ink, borderColor: placeInfo(p).color }}
            >
              {placeInfo(p).short}
            </span>
          </span>
        ))}
      </div>
      <div className="shape-legend">
        <span>Divisor {problem.divisor} grabs</span>
        {digitsLabel(problem.divisor).map((n, i) => (
          <span key={i} className="grab-chip">
            {n === 0 ? "skip 0" : `${n} dot${n > 1 ? "s" : ""}`}
            {i < shape.length - 1 ? " then" : ""}
          </span>
        ))}
        <span className="legend-note">Line color = the column where the line ends.</span>
      </div>
      <DotBoard
        places={places}
        dots={board.dots}
        groups={board.groups}
        answers={board.answers}
        answerPlaces={solved.quotient.map((q) => q.place)}
        showFence={showFence || (step?.kind === "fence")}
        fenceOn={board.fence}
        activePlace={step && "qPlace" in step ? step.qPlace : null}
        glowPlace={glow && step && (step.kind === "connect" || step.kind === "trade") ? (step.kind === "trade" ? step.to : step.qPlace) : null}
        glowFence={glow && step?.kind === "fence"}
        glowDigit={glow && step?.kind === "digit" ? step.qPlace : null}
        trade={step?.kind === "trade" ? step : null}
        freshIds={fresh}
        highlightUnused={step?.kind === "remainder" || step?.kind === "fraction" || step?.kind === "simplify"}
        onZone={onZone}
        onDotDown={onDotDown}
      />

      {(step?.kind === "remainder" || step?.kind === "fraction" || step?.kind === "simplify" || (done && solved.fraction)) && (
        <div className="extra-card">
          {(step?.kind === "remainder" || step?.kind === "fraction" || step?.kind === "simplify") && (
            <p className="leftover-read">{leftoverText(board, showFull)}</p>
          )}
          {step?.kind === "remainder" && (
            <div className="rem-build">
              <span className="r-label">R</span>
              <div className={`slot big ${glow ? "glow" : ""}`} data-drop="rem" onClick={() => onZone("rem")}>
                ?
              </div>
            </div>
          )}
          {(step?.kind === "fraction" || step?.kind === "simplify" || (done && solved.fraction)) && (
            <div className={`frac-build ${glow && step?.kind === "simplify" ? "glow" : ""}`} data-drop="simplify" onClick={() => onZone("simplify")}>
              <span className="q-part">{formatQuotient(solved.quotient)}</span>
              <span className="frac-part">
                <span className={`slot ${glow && step?.kind === "fraction" ? "glow" : ""}`} data-drop={step?.kind === "fraction" ? "frac" : undefined} data-slot="num" onClick={(e) => { e.stopPropagation(); onZone(step?.kind === "fraction" ? "frac" : "simplify", { slot: "num" }); }}>
                  {step?.kind === "fraction" ? fracFill.num ?? "?" : step?.kind === "simplify" ? step.num : solved.fraction?.simplifiedNum}
                </span>
                <i />
                <span className={`slot ${glow && step?.kind === "fraction" ? "glow" : ""}`} data-drop={step?.kind === "fraction" ? "frac" : undefined} data-slot="den" onClick={(e) => { e.stopPropagation(); onZone(step?.kind === "fraction" ? "frac" : "simplify", { slot: "den" }); }}>
                  {step?.kind === "fraction" ? fracFill.den ?? "?" : step?.kind === "simplify" ? step.den : solved.fraction?.simplifiedDen}
                </span>
              </span>
            </div>
          )}
        </div>
      )}

      <Louie mood={done ? "cheer" : mood} say={speech} compact />
      {!done && explained && !showFull && (
        <button className="text-btn" onClick={() => setWhy(true)}>
          Why?
        </button>
      )}

      <div className="tray">
        <div className="tray-label">{selectedLabel(selected) || "Drag a tool, or tap it and then tap the spot."}</div>
        <div className="tray-row">
          {!done && step?.kind === "connect" &&
            (guide && hint < 1 ? [step.qPlace] : linePlaces).map((p) => {
              const info = placeInfo(p);
              const on = selected?.type === "line" && selected.place === p;
              return (
                <button key={p} className={`tool line-tool ${on ? "picked" : ""} ${glow && step.qPlace === p ? "glow" : ""}`} style={{ borderColor: info.color, background: info.soft, color: info.ink }} {...bind({ type: "line", place: p }, `${info.short} line`, info.color)}>
                  <svg width="78" height="22" aria-hidden>
                    <line x1="8" y1="11" x2="70" y2="11" stroke={info.color} strokeWidth="6" strokeLinecap="round" />
                    <circle cx="18" cy="11" r="4" fill="#fff" stroke={info.color} strokeWidth="3" />
                    <circle cx="40" cy="11" r="4" fill="#fff" stroke={info.color} strokeWidth="3" />
                    <circle cx="62" cy="11" r="4" fill="#fff" stroke={info.color} strokeWidth="3" />
                  </svg>
                  {info.short} line
                </button>
              );
            })}
          {!done && step?.kind === "digit" &&
            Array.from({ length: 10 }, (_, n) => (
              <button key={n} className={`tool digit-tool ${selected?.type === "digit" && selected.digit === n ? "picked" : ""} ${glow && step.digit === n ? "glow" : ""}`} {...bind({ type: "digit", digit: n }, String(n), placeInfo(step.qPlace).color)}>
                {n}
              </button>
            ))}
          {!done && step?.kind === "fence" && (
            <button className={`tool fence-tool ${glow ? "glow" : ""}`} {...bind({ type: "fence" }, "fence", "#F5B942")}>
              fence
            </button>
          )}
          {!done && step?.kind === "trade" && (
            <button className={`tool ${glow ? "glow" : ""}`} {...bind({ type: "stack", from: step.from, to: step.to, count: step.count }, step.count > 1 ? `trade ${step.count}` : "trade 1", "#FFC857")}>
              {step.count > 1 ? `Trade all ${step.count}` : "Trade 1 dot"}
            </button>
          )}
{!done && step?.kind === "remainder" &&
            remChoices.map((n) => (
              <button key={n} className={`tool digit-tool ${glow && n === step.value ? "glow" : ""}`} {...bind({ type: "chip", value: n }, String(n), "#7C3AED")}>
                {n}
              </button>
            ))}
          {!done && step?.kind === "fraction" &&
            fracChoices.map((n) => (
              <button key={n} className="tool digit-tool" {...bind({ type: "chip", value: n }, String(n), "#7C3AED")}>
                {n}
              </button>
            ))}
          {!done && step?.kind === "simplify" &&
            [2, 3, 4, 5].map((f) => (
              <button key={f} className={`tool ${glow && f === step.factor ? "glow" : ""}`} {...bind({ type: "factor", factor: f }, `÷${f}`, "#7C3AED")}>
                ÷{f}
              </button>
            ))}
          {!done && (
            <button className="tool nudge" onClick={nudge}>
              Nudge
            </button>
          )}
          {done && (
            <>
              <button className="tool" onClick={() => setShowCheck((v) => !v)}>
                {showCheck ? "Hide check" : "Check by multiplying"}
              </button>
              <button className="tool go" onClick={() => onDone({ clean: !assistedRef.current, points: pointsRef.current })}>
                Next
              </button>
            </>
          )}
        </div>
        {showCheck && <p className="check-line">{multiplyCheck(problem.dividend, problem.divisor, solved)}</p>}
        {done && <p className="final-answer">{formatFullAnswer(solved)}</p>}
        <div className="star-earn">+{points} stars this pile</div>
      </div>
      <Ghost ghost={ghost} />
    </div>
  );
}

function digitsLabel(n: number) {
  return String(n).split("").map(Number);
}

function selectedLabel(p: Payload | null) {
  if (!p) return "";
  if (p.type === "line") return `Selected: ${placeInfo(p.place).name} line. Tap the matching column.`;
  if (p.type === "digit") return `Selected: ${p.digit}. Tap the answer box.`;
  if (p.type === "fence") return "Selected: fence. Tap between ones and tenths.";
  if (p.type === "chip") return `Selected: ${p.value}. Tap the box where it belongs.`;
  if (p.type === "factor") return `Selected: ÷${p.factor}. Tap the fraction.`;
  if (p.type === "stack") return "Selected: trade. Tap the arrow or the next column.";
  return "Selected. Tap where it goes.";
}

function leftoverText(board: Board, withValue: boolean) {
  const unused = board.dots.filter((d) => !d.used);
  if (!unused.length) return "No dots left without a line.";
  const by = new Map<number, number>();
  for (const d of unused) by.set(d.place, (by.get(d.place) ?? 0) + 1);
  const parts = [...by.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([p, n]) => `${n} ${placeInfo(p).name} dot${n > 1 ? "s" : ""}`);
  const base = `${parts.join(" and ")} have no line.`;
  if (!withValue) return base + " Add their value. A ten-dot is 10, not 1.";
  const val = unused.reduce((s, d) => s + (d.place >= 0 ? 10 ** d.place : 0), 0);
  return `${base} Value = ${val}.`;
}
