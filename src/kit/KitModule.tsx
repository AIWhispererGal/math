import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { playTone } from "../shared/sound";
import { shared, useShared } from "../shared/store";
import { Coach, type Host } from "./Coach";
import type { PlayResult } from "./StepPlay";

/**
 * The shell every new module shares: a path of lessons, a short talk before
 * each lesson, a handful of problems, and stars. A module only supplies its
 * lessons and the component that plays one problem.
 */
export interface KitLesson<P> {
  id: string;
  title: string;
  subtitle: string;
  intro: { art: ReactNode; say: string }[];
  /** Fresh problems for one run of the lesson. */
  make: () => P[];
}

export interface KitModuleDef<P> {
  id: string;
  title: string;
  host: Host;
  color: string;
  kicker: string;
  blurb: string;
  lessons: KitLesson<P>[];
  Play: ComponentType<{ problem: P; last: boolean; onDone: (r: PlayResult) => void }>;
  /** Plain-words summary of each idea, for the notebook tab. */
  notes: { title: string; body: string; art?: ReactNode }[];
}

type Save = { stars: Record<string, number>; points: number; unlockAll: boolean };

function load(id: string): Save {
  try {
    const p = JSON.parse(localStorage.getItem(`easy-way-${id}-v1`) || "") as Partial<Save>;
    return { stars: p.stars ?? {}, points: p.points ?? 0, unlockAll: !!p.unlockAll };
  } catch {
    return { stars: {}, points: 0, unlockAll: false };
  }
}

export function KitModule<P>({ def, onHome }: { def: KitModuleDef<P>; onHome: () => void }) {
  const sh = useShared();
  const [save, setSave] = useState<Save>(() => load(def.id));
  const [screen, setScreen] = useState<"path" | "lesson" | "notes">("path");
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(`easy-way-${def.id}-v1`, JSON.stringify(save));
    } catch {
      /* storage is optional */
    }
    shared.report(def.id, {
      done: def.lessons.filter((l) => (save.stars[l.id] ?? 0) > 0).length,
      total: def.lessons.length,
      stars: save.points,
    });
  }, [save, def]);

  const li = def.lessons.findIndex((l) => l.id === lessonId);
  const lesson = li >= 0 ? def.lessons[li] : null;
  const open = (id: string) => {
    playTone("pop");
    setLessonId(id);
    setRun((r) => r + 1);
    setScreen("lesson");
    window.scrollTo(0, 0);
  };
  const nextUp = def.lessons.find((l) => !save.stars[l.id]) ?? def.lessons[0];

  return (
    <div className="ez" style={{ ["--mod" as string]: def.color }}>
      <header className="topbar">
        <button className="home-link" onClick={onHome} aria-label="Back to all math">
          ← <span>All math</span>
        </button>
        <button className="brand" onClick={() => setScreen("path")}>
          <span className="brand-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          {def.title}
        </button>
        <nav>
          <button className={screen !== "notes" ? "on" : ""} onClick={() => setScreen("path")}>
            Path
          </button>
          <button className={screen === "notes" ? "on" : ""} onClick={() => setScreen("notes")}>
            Notebook
          </button>
        </nav>
        <div className="top-meta">
          <span className="stars" title="Stars in this module">
            {save.points} ★
          </span>
          <button className="icon-btn" aria-label={sh.sound ? "Turn sound off" : "Turn sound on"} onClick={() => shared.setSound(!sh.sound)}>
            {sh.sound ? "🔊" : "🔇"}
          </button>
        </div>
      </header>
      <main>
        {screen === "path" && (
          <div className="map-screen">
            <section className="kit-hero sticker">
              <Coach
                host={def.host}
                say={
                  Object.keys(save.stars).length === 0
                    ? def.blurb
                    : `${sh.name || "Friend"}, you have ${def.lessons.filter((l) => save.stars[l.id]).length} of ${def.lessons.length} lessons done. Three stars means you showed every problem with no help.`
                }
              />
              <div>
                <p className="kicker">{def.kicker}</p>
                <h1>{def.title}</h1>
                <div className="hero-actions">
                  <button className="go-btn" onClick={() => open(nextUp.id)}>
                    {Object.keys(save.stars).length ? `Continue · ${nextUp.title}` : "Start the easy way"}
                  </button>
                  <button className={`ghost-btn ${save.unlockAll ? "unlocked-on" : ""}`} onClick={() => setSave((s) => ({ ...s, unlockAll: !s.unlockAll }))}>
                    {save.unlockAll ? "All lessons open · lock again" : "Open all lessons"}
                  </button>
                </div>
              </div>
            </section>
            <div className="path kit-path">
              {def.lessons.map((l, i) => {
                const stars = save.stars[l.id] ?? 0;
                const locked = !save.unlockAll && i > 0 && !save.stars[def.lessons[i - 1].id];
                return (
                  <button key={l.id} className={`node ${locked ? "locked" : ""} ${stars ? "done" : ""}`} disabled={locked} onClick={() => open(l.id)}>
                    <span className="node-num" style={{ background: def.color }}>
                      {i + 1}
                    </span>
                    <span>
                      <strong>{l.title}</strong>
                      <em>{l.subtitle}</em>
                    </span>
                    <span className="node-star" aria-label={`${stars} of 3 stars`}>
                      {[1, 2, 3].map((k) => (
                        <span key={k} className={k <= stars ? "" : "dim"}>
                          ★
                        </span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {screen === "lesson" && lesson && (
          <LessonView
            key={`${lesson.id}-${run}`}
            def={def}
            lesson={lesson}
            number={li + 1}
            name={sh.name || "Friend"}
            replay={(save.stars[lesson.id] ?? 0) > 0}
            hasNext={li + 1 < def.lessons.length}
            onExit={() => setScreen("path")}
            onProblem={(clean) => setSave((s) => ({ ...s, points: s.points + (clean ? 10 : 5) }))}
            onFinish={(stars) => setSave((s) => ({ ...s, stars: { ...s.stars, [lesson.id]: Math.max(s.stars[lesson.id] ?? 0, stars) } }))}
            onAgain={() => open(lesson.id)}
            onNext={() => open(def.lessons[li + 1].id)}
          />
        )}
        {screen === "notes" && (
          <div className="notebook">
            <header>
              <p className="kicker">{def.host}'s notebook</p>
              <h1>Every idea, in small words</h1>
            </header>
            {def.notes.map((n) => (
              <article key={n.title} className={`note-card sticker ${n.art ? "" : "no-art"}`}>
                {n.art && <div className="art-frame">{n.art}</div>}
                <div>
                  <h2>{n.title}</h2>
                  <p>{n.body}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function LessonView<P>({
  def,
  lesson,
  number,
  name,
  replay,
  hasNext,
  onExit,
  onProblem,
  onFinish,
  onAgain,
  onNext,
}: {
  def: KitModuleDef<P>;
  lesson: KitLesson<P>;
  number: number;
  name: string;
  replay: boolean;
  hasNext: boolean;
  onExit: () => void;
  onProblem: (clean: boolean) => void;
  onFinish: (stars: number) => void;
  onAgain: () => void;
  onNext: () => void;
}) {
  const problems = useMemo(() => lesson.make(), [lesson]);
  const [phase, setPhase] = useState<"intro" | "play" | "end">(replay ? "play" : "intro");
  const [slide, setSlide] = useState(0);
  const [pi, setPi] = useState(0);
  const [cleanN, setCleanN] = useState(0);
  const Play = def.Play;

  const stars = cleanN >= problems.length ? 3 : cleanN >= problems.length - 1 ? 2 : 1;
  const finish = (r: PlayResult) => {
    onProblem(r.clean);
    const clean = cleanN + (r.clean ? 1 : 0);
    setCleanN(clean);
    if (pi + 1 >= problems.length) {
      onFinish(clean >= problems.length ? 3 : clean >= problems.length - 1 ? 2 : 1);
      setPhase("end");
      window.scrollTo(0, 0);
    } else setPi(pi + 1);
  };

  return (
    <div className="lesson">
      <div className="lesson-top">
        <button className="text-btn" onClick={onExit}>
          ← Path
        </button>
        <div>
          <p className="kicker">
            Lesson {number}
            {phase === "play" && ` · problem ${pi + 1} of ${problems.length}`}
          </p>
          <h1>{lesson.title}</h1>
        </div>
        {phase === "play" && (
          <button className="text-btn lesson-talk" onClick={() => setPhase("intro")}>
            Hear the idea again
          </button>
        )}
      </div>
      {phase === "intro" && (
        <div className="intro">
          <div className="art-frame kit-art">{lesson.intro[slide].art}</div>
          <Coach host={def.host} say={lesson.intro[slide].say} />
          <div className="hero-actions">
            {slide > 0 && (
              <button className="ghost-btn" onClick={() => setSlide(slide - 1)}>
                Back
              </button>
            )}
            {slide < lesson.intro.length - 1 ? (
              <button className="go-btn" onClick={() => setSlide(slide + 1)}>
                Next idea
              </button>
            ) : (
              <button className="go-btn" onClick={() => setPhase("play")}>
                I'll try
              </button>
            )}
            <button className="text-btn" onClick={() => setPhase("play")}>
              Skip the talk
            </button>
          </div>
        </div>
      )}
      {phase === "play" && <Play key={pi} problem={problems[pi]} last={pi + 1 >= problems.length} onDone={finish} />}
      {phase === "end" && (
        <div className="end-card sticker">
          <Confetti />
          <div className="end-stars" aria-label={`${stars} of 3 stars`}>
            {[1, 2, 3].map((k) => (
              <span key={k} className={k <= stars ? "" : "dim"}>
                ★
              </span>
            ))}
          </div>
          <Coach
            host={def.host}
            mood={stars === 3 ? "cheer" : "nap"}
            say={
              stars === 3
                ? `${name}, every problem with no help. Three stars. That is mastered.`
                : `${name}, lesson done. ${cleanN} of ${problems.length} with no help. Do it once more for three stars, or move on.`
            }
          />
          <div className="hero-actions">
            {hasNext && (
              <button className="go-btn" onClick={onNext}>
                Next lesson →
              </button>
            )}
            <button className="ghost-btn" onClick={onAgain}>
              New problems, same idea
            </button>
            <button className="text-btn" onClick={onExit}>
              Back to the path
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Confetti() {
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 26 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i % 7) * 0.07}s`,
            background: ["#FF7A59", "#FFC857", "#059669", "#2563EB", "#DB2777", "#7C3AED"][i % 6],
          }}
        />
      ))}
    </div>
  );
}
