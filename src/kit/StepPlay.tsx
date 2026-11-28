import { createContext, useContext, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { playTone } from "../shared/sound";
import { Ask, type AskPart } from "./Ask";
import { Coach, type Host, type Mood } from "./Coach";

/**
 * The play screen every new module shares.
 * A problem is a list of small steps. Each step is one tiny question or one
 * move on the picture ("board"). Later steps may depend on earlier answers,
 * so `steps` is a function of the values collected so far.
 */
export type Vals = Record<string, number>;

export type Choice = { label: ReactNode; value: number; /** If set, this choice is wrong and this is why. */ wrong?: string };

export type Step = {
  /** Store the accepted value under this name for later steps and the board. */
  key?: string;
  say: string;
  /** Shown after a miss. */
  hint?: string;
} & (
  | { kind: "ask"; parts: AskPart[]; accept?: (given: number[]) => boolean }
  | { kind: "choose"; options: Choice[] }
  | { kind: "tap"; label: string }
  | { kind: "board"; /** Return true, or a message saying what to fix. */ check?: (v: number) => true | string; tip?: string }
);

export interface StepProblem<D> {
  id: string;
  title: string;
  data: D;
  steps: (v: Vals) => Step[];
  /** The finished fact, shown big at the end. */
  final: (v: Vals) => ReactNode;
}

export interface BoardProps<D> {
  data: D;
  vals: Vals;
  /** How many steps are finished. */
  index: number;
  /** The step waiting for an answer, or null when the problem is done. */
  step: Step | null;
  /** For "board" steps: hand in a move. */
  submit: (v: number) => void;
}

export type PlayResult = {
  /** no wrong try at all */
  clean: boolean;
  wrong: number;
  /** times the answer had to be shown */
  shown: number;
  /** wrong tries that came too fast to have been thought about */
  fast: number;
};

/**
 * Guess watching. A wrong try that comes right on the heels of another one
 * was not thought about. A few of those in a row and the lesson steps in.
 */
const FAST_MS = 4000;
const GUESS_LIMIT = 3;
export const GuessContext = createContext<((r: PlayResult) => void) | null>(null);

export function StepPlay<D>({
  problem,
  Board,
  host,
  last,
  onDone,
}: {
  problem: StepProblem<D>;
  Board: ComponentType<BoardProps<D>>;
  host: Host;
  /** True on the last problem of a lesson (changes the button label). */
  last?: boolean;
  onDone: (r: PlayResult) => void;
}) {
  const [vals, setVals] = useState<Vals>({});
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [stepMiss, setStepMiss] = useState(0);
  const [note, setNote] = useState<{ tone: "ok" | "oops"; text: string } | null>(null);
  const [off, setOff] = useState<number[]>([]);
  const [shake, setShake] = useState(false);
  const onGuess = useContext(GuessContext);
  /** when the last try (or the start of the problem) happened, and the run of rushed wrong tries */
  const watch = useRef({ at: Date.now(), streak: 0, fast: 0, shown: 0, wrong: 0 });

  const steps = useMemo(() => problem.steps(vals), [problem, vals]);
  const done = index >= steps.length;
  const step = done ? null : steps[index];

  const right = (value?: number) => {
    const key = step?.key;
    const next = key !== undefined && value !== undefined ? { ...vals, [key]: value } : vals;
    playTone(index + 1 >= problem.steps(next).length ? "win" : "ok");
    if (next !== vals) setVals(next);
    setIndex((i) => i + 1);
    setStepMiss(0);
    setOff([]);
    setNote(null);
    watch.current.at = Date.now();
  };
  const wrong = (text?: string) => {
    const w = watch.current;
    const now = Date.now();
    // Picking wrong choices one after another runs out of choices fast, so it counts for more.
    // Moves on the picture are not counted: trying a move and checking it is how those steps are meant to be used.
    if (step?.kind === "board") w.streak = 0;
    else if (now - w.at < FAST_MS && w.wrong > 0) {
      w.fast += 1;
      w.streak += step?.kind === "choose" ? 1.5 : 1;
    } else w.streak = 0;
    w.at = now;
    w.wrong += 1;
    if (w.streak >= GUESS_LIMIT && onGuess) {
      playTone("no");
      onGuess({ clean: false, wrong: w.wrong, shown: w.shown, fast: w.fast });
      return;
    }
    playTone("no");
    setMisses((m) => m + 1);
    setStepMiss((m) => m + 1);
    setNote({ tone: "oops", text: text ?? step?.hint ?? "Not yet. Look at the picture and try again." });
    setShake(true);
    window.setTimeout(() => setShake(false), 400);
  };
  const submit = (v: number) => {
    if (!step || step.kind !== "board") return;
    const res = step.check ? step.check(v) : true;
    if (res === true) right(v);
    else wrong(res);
  };

  const mood: Mood = done ? "cheer" : note?.tone === "oops" ? "oops" : "talk";
  const say = done ? (misses === 0 ? "No help needed. That was the easy way." : "You got there. Showing it again is how it sticks.") : step!.say;

  return (
    <div className={`kp ${shake ? "kp-shake" : ""}`}>
      <div className="eq-bar">
        <span>{problem.title}</span>
        <span className="step-count">{done ? "done" : `step ${index + 1}`}</span>
      </div>
      <div className="pips" aria-hidden>
        {steps.map((_, i) => (
          <i key={i} className={i < index ? "on" : i === index ? "now" : ""} />
        ))}
      </div>
      <div className="kp-grid">
        <div className="kp-board sticker">
          <Board data={problem.data} vals={vals} index={index} step={step} submit={submit} />
        </div>
        <div className="kp-side">
          <Coach host={host} mood={mood} say={say} note={done ? null : note} compact />
          <div className="kp-controls sticker">
            {step?.kind === "ask" && (
              <Ask
                key={`${problem.id}-${index}`}
                parts={step.parts}
                accept={step.accept}
                reveal={stepMiss >= 3}
                onShown={() => {
                  watch.current.shown += 1;
                  watch.current.at = Date.now() + 3500;
                  setNote({ tone: "oops", text: "Watch where each number goes. Then it is your turn." });
                }}
                onRight={(g) => right(g[0])}
                onWrong={() => wrong()}
              />
            )}
            {step?.kind === "choose" && (
              <div className="choices">
                {step.options.map((o, i) => (
                  <button
                    key={i}
                    type="button"
                    className="tool"
                    disabled={off.includes(i)}
                    onClick={() => {
                      if (o.wrong) {
                        setOff((x) => [...x, i]);
                        wrong(o.wrong);
                      } else right(o.value);
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}
            {step?.kind === "tap" && (
              <button type="button" className="go-btn" onClick={() => right()}>
                {step.label}
              </button>
            )}
            {step?.kind === "board" && <p className="tray-label">👆 {step.tip ?? "Use the picture."}</p>}
            {done && (
              <>
                <div className="final-answer">{problem.final(vals)}</div>
                <button type="button" className="go-btn" onClick={() => onDone({ clean: misses === 0, wrong: watch.current.wrong, shown: watch.current.shown, fast: watch.current.fast })}>
                  {last ? "Finish" : "Next one →"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
