import { useEffect, useState } from "react";
import { GOLD_AT, LESSONS, MASTER_AT, lessonById, skillById, type Lesson, type Problem } from "./game/content";
import { loadSave, writeSave, type SaveData } from "./game/save";
import { Certificate, Home, LessonView, MapScreen, Notebook, Stickers } from "./components/Shell";
import { shared, useShared } from "../../shared/store";

type Screen = "home" | "map" | "lesson" | "stickers" | "notebook" | "certificate";

function makePractice(save: SaveData): Lesson {
  const pool = LESSONS.filter((l) => save.done.includes(l.id)).flatMap((l) => l.problems);
  const ranked = [...pool].sort((a, b) => {
    const score = (p: Problem) => Math.min(...p.skills.map((id) => save.skill[id] ?? 0));
    return score(a) - score(b);
  });
  const problems = ranked.slice(0, 4).map((p, i) => ({ ...p, id: `nap-${p.id}-${i}`, guide: false }));
  return {
    id: "practice",
    world: 0,
    title: "Nap practice",
    subtitle: "Show a skill again. Not a test.",
    skills: [],
    intro: [
      {
        art: "hello",
        say: "Nap practice. These are piles you have seen. Showing a skill again is how it sticks. No quiz. Just the easy way.",
      },
    ],
    problems,
  };
}

export default function App({ onHome }: { onHome: () => void }) {
  const [stored, setSave] = useState<SaveData>(() => loadSave());
  // Sound and the player's name are shared by every module.
  const sh = useShared();
  const save: SaveData = { ...stored, name: sh.name, sound: sh.sound };
  const [screen, setScreen] = useState<Screen>("home");
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    writeSave(stored);
    shared.report("divide", { done: stored.done.length, total: LESSONS.length, stars: stored.points });
  }, [stored]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  function openLesson(id: string) {
    const found = lessonById(id);
    if (!found) return;
    setLesson(found);
    setScreen("lesson");
  }

  function start() {
    const next = LESSONS.find((l) => !save.done.includes(l.id)) ?? LESSONS[0];
    openLesson(next.id);
  }

  function award(problem: Problem, result: { clean: boolean; points: number }) {
    if (result.clean) {
      const newly = problem.skills.filter((id) => (save.skill[id] ?? 0) === MASTER_AT - 1);
      const gold = problem.skills.filter((id) => (save.skill[id] ?? 0) === GOLD_AT - 1);
      if (newly.length) {
        setToast(`You keep showing this: ${newly.map((id) => skillById(id)?.name).join(", ")}. Mastered.`);
      } else if (gold.length) {
        setToast(`Gold sticker: ${gold.map((id) => skillById(id)?.name).join(", ")}.`);
      }
    }
    setSave((s) => {
      const skill = { ...s.skill };
      if (result.clean) {
        for (const id of problem.skills) skill[id] = Math.min(12, (skill[id] ?? 0) + 1);
      }
      return { ...s, skill, points: s.points + result.points, solved: s.solved + 1 };
    });
  }

  function completeLesson() {
    if (!lesson || lesson.id === "practice") return;
    setSave((s) => {
      if (s.done.includes(lesson.id)) return s;
      return { ...s, done: [...s.done, lesson.id], points: s.points + 25 };
    });
    if (lesson.id === LESSONS[LESSONS.length - 1].id) setToast("Path complete. Grab your certificate when you want a nap.");
  }

  const allDone = LESSONS.every((l) => save.done.includes(l.id));

  return (
    <div className="ez">
      <header className="topbar">
        <button className="home-link" onClick={onHome} aria-label="Back to all math">
          ← <span>All math</span>
        </button>
        <button className="brand" onClick={() => setScreen("home")}>
          <span className="brand-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          Easy Louie
        </button>
        <nav>
          <button className={screen === "map" ? "on" : ""} onClick={() => setScreen("map")}>
            Path
          </button>
          <button className={screen === "stickers" ? "on" : ""} onClick={() => setScreen("stickers")}>
            Stickers
          </button>
          <button className={screen === "notebook" ? "on" : ""} onClick={() => setScreen("notebook")}>
            Notebook
          </button>
          {allDone && (
            <button className={screen === "certificate" ? "on" : ""} onClick={() => setScreen("certificate")}>
              Certificate
            </button>
          )}
        </nav>
        <div className="top-meta">
          <span className="stars" title="Easy stars">{save.points} ★</span>
          <button
            className="icon-btn"
            aria-label={save.sound ? "Turn sound off" : "Turn sound on"}
            onClick={() => shared.setSound(!save.sound)}
          >
            {save.sound ? "🔊" : "🔇"}
          </button>
        </div>
      </header>
      <main>
        {screen === "home" && (
          <Home
            save={save}
            onName={(name) => shared.setName(name)}
            onStart={start}
            onMap={() => setScreen("map")}
          />
        )}
        {screen === "map" && (
          <MapScreen
            save={save}
            onToggleUnlock={() => setSave((s) => ({ ...s, unlockAll: !s.unlockAll }))}
            onOpen={openLesson}
            onPractice={() => {
              const practice = makePractice(save);
              if (!practice.problems.length) return;
              setLesson(practice);
              setScreen("lesson");
            }}
          />
        )}
        {screen === "lesson" && lesson && (
          <LessonView
            key={lesson.id}
            lesson={lesson}
            name={save.name}
            sound={save.sound}
            replay={save.done.includes(lesson.id)}
            onExit={() => setScreen("map")}
            onProblem={award}
            onComplete={completeLesson}
          />
        )}
        {screen === "stickers" && (
          <Stickers
            save={save}
            onReset={() => {
              if (window.confirm("Erase stars, stickers, and lesson progress?")) {
                setSave((s) => ({ ...s, points: 0, done: [], skill: {}, solved: 0 }));
                setScreen("home");
              }
            }}
          />
        )}
        {screen === "notebook" && <Notebook />}
        {screen === "certificate" && <Certificate save={save} />}
      </main>
      {toast && <div className="toast sticker">{toast}</div>}
    </div>
  );
}
