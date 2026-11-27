import { useState } from "react";
import { GOLD_AT, LESSONS, MASTER_AT, NOTES, SKILLS, WORLDS, type Lesson, type Problem } from "../game/content";
import type { SaveData } from "../game/save";
import { ConceptArt } from "./Art";
import { BundlePlay, BuildPlay, ShapePlay, SharePlay, TradeLabPlay } from "./Activities";
import { DividePlay } from "./DividePlay";
import { Louie } from "../../../shared/Louie";

export function Home({
  save,
  onName,
  onStart,
  onMap,
}: {
  save: SaveData;
  onName: (name: string) => void;
  onStart: () => void;
  onMap: () => void;
}) {
  const [draft, setDraft] = useState(save.name);
  const next = LESSONS.find((l) => !save.done.includes(l.id));
  return (
    <div className="home">
      <section className="hero">
        <img className="hero-img" src="images/hero-lab.webp" alt="A sunny classroom wall of giant colored dots joined by thick marker lines" />
        <div className="hero-fade" />
        <div className="hero-card sticker">
          <img className="hero-louie" src="images/louie.webp" alt="Easy Louie, a sleepy student teacher in a yellow hoodie, holding markers" />
          <div>
            <p className="kicker">Visual division · grades 4 to 6</p>
            <h1>Connect the Dots Division</h1>
            <p className="lede">
              Louie is a student who hates extra work. His easy way is colored lines: orange ones, green tens, blue hundreds, pink tenths. Drag the line. Count the lines. That is the quotient.
            </p>
            <label className="name-row">
              Louie should call you
              <input
                value={draft}
                maxLength={16}
                placeholder="friend"
                onChange={(e) => {
                  setDraft(e.target.value);
                  onName(e.target.value.trim());
                }}
              />
            </label>
            <div className="hero-actions">
              <button className="go-btn" onClick={onStart}>
                {next && save.done.length ? `Continue · ${next.title}` : "Start the easy way"}
              </button>
              <button className="ghost-btn" onClick={onMap}>
                See the path
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="home-band">
        <img src="images/markers.webp" alt="Thick colorful markers scattered with paper dots" />
        <div className="idea-grid">
          <article className="sticker tilt-l">
            <h2>One tiny idea at a time</h2>
            <p>Fair shares. Dots for digits. A line that grabs. A trade of 1 for 10. A zero that holds the spot. Then the two-digit connector.</p>
          </article>
          <article className="sticker tilt-r">
            <h2>Show it again. That is mastery.</h2>
            <p>Stars add up. A skill sticker fills when you show the idea a few times in real problems. No pop quiz. Louie just watches.</p>
          </article>
          <article className="sticker">
            <h2>Up to 3 digits ÷ 2 digits</h2>
            <p>Leftovers become fractions you can shrink. At the dock, a smaller number divided by a bigger one keeps its decimal fence still.</p>
          </article>
        </div>
      </section>
      <section className="color-ladder sticker">
        <h2>Line colors are places</h2>
        <div className="ladder">
          {[
            ["1,000s", "#7C3AED", "purple, for a bigger number later"],
            ["100s", "#2563EB", "blue hundreds lines"],
            ["10s", "#059669", "green tens lines"],
            ["1s", "#EA580C", "orange ones lines"],
            ["tenths", "#DB2777", "pink, right of the fence"],
            ["hundredths", "#0891B2", "cyan, two steps past the fence"],
          ].map(([name, color, note]) => (
            <div key={name} className="ladder-row">
              <i style={{ background: color }} />
              <strong>{name}</strong>
              <span>{note}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function MapScreen({
  save,
  onOpen,
  onPractice,
  onToggleUnlock,
}: {
  save: SaveData;
  onOpen: (id: string) => void;
  onPractice: () => void;
  onToggleUnlock: () => void;
}) {
  const mastered = SKILLS.filter((s) => (save.skill[s.id] ?? 0) >= MASTER_AT).length;
  return (
    <div className="map-screen">
      <div className="map-hero">
        <img src="images/dot-hills.webp" alt="A winding path through giant coral, teal, gold, and purple dot hills, a rainbow bridge, and a fountain of stars" />
        <div className="map-copy sticker">
          <p className="kicker">Easy Louie's path</p>
          <h1>Six lands. Small steps.</h1>
          <p>
            {save.done.length} of {LESSONS.length} lessons done. {mastered} skills shown enough times to stick. Mastery is not a test. You just do the easy way again.
          </p>
          <div className="hero-actions">
            {save.done.length >= 3 && (
              <button className="ghost-btn" onClick={onPractice}>
                Nap practice
              </button>
            )}
            <button className={`ghost-btn ${save.unlockAll ? "unlocked-on" : ""}`} onClick={onToggleUnlock}>
              {save.unlockAll ? "Path unlocked · lock it again" : "Unlock the full path"}
            </button>
          </div>
          <p className="unlock-note">
            {save.unlockAll
              ? "Every lesson is open. Jump anywhere. Louie says: skipping is fine, but the small steps are the easy way."
              : "Lessons open one at a time. Teachers and grown-ups can unlock the whole path."}
          </p>
        </div>
      </div>
      {WORLDS.map((world) => {
        const lessons = LESSONS.filter((l) => l.world === world.id);
        return (
          <section key={world.id} className="world">
            <header>
              <i style={{ background: world.color }} />
              <div>
                <h2>{world.title}</h2>
                <p>{world.blurb}</p>
              </div>
            </header>
            <div className="path">
              {lessons.map((lesson) => {
                const index = LESSONS.findIndex((l) => l.id === lesson.id);
                const locked = !save.unlockAll && index > 0 && !save.done.includes(LESSONS[index - 1].id);
                const done = save.done.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    className={`node ${locked ? "locked" : ""} ${done ? "done" : ""}`}
                    onClick={() => !locked && onOpen(lesson.id)}
                    disabled={locked}
                  >
                    <span className="node-num" style={{ background: world.color }}>
                      {index + 1}
                    </span>
                    <span>
                      <strong>{lesson.title}</strong>
                      <em>{lesson.subtitle}</em>
                    </span>
                    {done && <span className="node-star">★</span>}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function LessonView({
  lesson,
  name,
  sound,
  replay,
  onExit,
  onProblem,
  onComplete,
}: {
  lesson: Lesson;
  name: string;
  sound: boolean;
  replay: boolean;
  onExit: () => void;
  onProblem: (problem: Problem, result: { clean: boolean; points: number }) => void;
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState<"intro" | "play" | "end">(replay ? "play" : "intro");
  const [slide, setSlide] = useState(0);
  const [pi, setPi] = useState(0);
  const [earned, setEarned] = useState(0);
  const [cleanN, setCleanN] = useState(0);
  const problem = lesson.problems[pi];
  const say = problem ? problem.prompt : "";

  function finishProblem(result: { clean: boolean; points: number }) {
    setEarned((n) => n + result.points);
    if (result.clean) setCleanN((n) => n + 1);
    onProblem(problem, result);
    if (pi + 1 >= lesson.problems.length) setPhase("end");
    else setPi((n) => n + 1);
  }

  return (
    <div className="lesson">
      <div className="lesson-top">
        <button className="text-btn" onClick={onExit}>
          ← Path
        </button>
        <div>
          <p className="kicker">
            {lesson.world ? `Land ${lesson.world}` : "Practice"} · pile {Math.min(pi + 1, lesson.problems.length)} of {lesson.problems.length}
          </p>
          <h1>{lesson.title}</h1>
        </div>
        <span className="earn-pill">+{earned}</span>
      </div>
      {phase === "intro" && (
        <div className="intro">
          <ConceptArt kind={lesson.intro[slide].art} />
          <Louie say={lesson.intro[slide].say} />
          <div className="hero-actions">
            {slide > 0 && (
              <button className="ghost-btn" onClick={() => setSlide((s) => s - 1)}>
                Back
              </button>
            )}
            {slide < lesson.intro.length - 1 ? (
              <button className="go-btn" onClick={() => setSlide((s) => s + 1)}>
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
      {phase === "play" && problem.kind === "divide" && (
        <DividePlay key={problem.id} problem={problem} name={name || "Friend"} sound={sound} onDone={finishProblem} />
      )}
      {phase === "play" && problem.kind === "share" && (
        <SharePlay key={problem.id} problem={problem} sound={sound} say={say} onDone={finishProblem} />
      )}
      {phase === "play" && problem.kind === "bundle" && (
        <BundlePlay key={problem.id} problem={problem} sound={sound} say={say} onDone={finishProblem} />
      )}
      {phase === "play" && (problem.kind === "build" || problem.kind === "read") && (
        <BuildPlay key={problem.id} problem={problem} sound={sound} say={say} onDone={finishProblem} />
      )}
      {phase === "play" && problem.kind === "shape" && (
        <ShapePlay key={problem.id} problem={problem} sound={sound} say={say} onDone={finishProblem} />
      )}
      {phase === "play" && problem.kind === "trade-lab" && (
        <TradeLabPlay key={problem.id} problem={problem} sound={sound} say={say} onDone={finishProblem} />
      )}
      {phase === "end" && (
        <div className="end-card sticker">
          <Confetti />
          <Louie mood="nap" say={`${name || "Friend"}, that lesson is done. You earned ${earned} stars. ${cleanN} piles were clean — no auto-help. I am going to nap.`} />
          <button
            className="go-btn"
            onClick={() => {
              onComplete();
              onExit();
            }}
          >
            Back to the path
          </button>
        </div>
      )}
    </div>
  );
}

export function Stickers({ save, onReset }: { save: SaveData; onReset: () => void }) {
  return (
    <div className="stickers">
      <header>
        <h1>Skill stickers</h1>
        <p>
          A sticker fills when you show the idea {MASTER_AT} times in real problems, with no auto-help. That is mastery. It is not a test. Gold means you showed it {GOLD_AT} times.
        </p>
      </header>
      <div className="sticker-grid">
        {SKILLS.map((skill) => {
          const n = save.skill[skill.id] ?? 0;
          const mastered = n >= MASTER_AT;
          const gold = n >= GOLD_AT;
          return (
            <article key={skill.id} className={`skill-card sticker ${gold ? "gold" : mastered ? "mastered" : ""}`}>
              <ConceptArt kind={skill.art} />
              <h2>{skill.name}</h2>
              <p>{skill.blurb}</p>
              <div className="pips big" aria-label={`${Math.min(n, MASTER_AT)} of ${MASTER_AT} shows`}>
                {Array.from({ length: MASTER_AT }, (_, i) => (
                  <i key={i} className={i < n ? "on" : ""} />
                ))}
              </div>
              <em>{mastered ? (gold ? "Gold. You keep showing this." : "Mastered. You keep showing this.") : `Shown ${n} time${n === 1 ? "" : "s"}.`}</em>
            </article>
          );
        })}
      </div>
      <button className="text-btn danger" onClick={onReset}>
        Start over
      </button>
    </div>
  );
}

export function Notebook() {
  return (
    <div className="notebook">
      <header className="note-hero">
        <img src="images/cookies.webp" alt="A pile of chocolate chip cookies and star cookies" />
        <div>
          <p className="kicker">Louie's notebook</p>
          <h1>Every idea, in small words</h1>
          <p>Read these any time. The math words stay. The rest is plain talk.</p>
        </div>
      </header>
      {NOTES.map((note) => (
        <article key={note.title} className="note-card sticker">
          <ConceptArt kind={note.art} />
          <div>
            <h2>{note.title}</h2>
            <p>{note.body}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export function Certificate({ save }: { save: SaveData }) {
  const mastered = SKILLS.filter((s) => (save.skill[s.id] ?? 0) >= MASTER_AT).length;
  return (
    <div className="certificate-wrap">
      <article className="certificate sticker">
        <p className="kicker">Easy Way Certificate</p>
        <h1>{save.name || "Friend"}</h1>
        <p>can connect the dots to divide. Up to 3-digit numbers by 2-digit numbers. Leftovers as fractions. The decimal fence stays put.</p>
        <ul>
          <li>{save.points} easy stars</li>
          <li>{LESSONS.length} lessons finished</li>
          <li>{mastered} skills shown enough times to stick</li>
        </ul>
        <Louie mood="nap" say="I am napping. You did the easy way. That was the point." />
      </article>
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
