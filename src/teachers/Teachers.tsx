import { useEffect, useMemo, useState } from "react";
import { MODULES, SHELVES } from "../modules/registry";
import { clearLog, readLog, verdict, type RunLog } from "../shared/log";
import { ABOUT, ALIGN, STATES, codeFor, type State } from "./standards";

type Row = { id: string; title: string; subtitle: string };

/** Every module's lesson list. Loaded here only, so the home screen stays light. */
async function loadLessons(): Promise<Record<string, Row[]>> {
  const kit = ["jumps", "facts", "factors", "fractions", "negatives", "decimals", "ratios", "algebra", "angles", "pi", "trig", "letters"];
  const out: Record<string, Row[]> = {};
  const defs = await Promise.all([
    import("../modules/jumps/index"),
    import("../modules/facts/index"),
    import("../modules/factors/index"),
    import("../modules/fractions/index"),
    import("../modules/negatives/index"),
    import("../modules/decimals/index"),
    import("../modules/ratios/index"),
    import("../modules/algebra/index"),
    import("../modules/angles/index"),
    import("../modules/pi/index"),
    import("../modules/trig/index"),
    import("../modules/letters/index"),
  ]);
  defs.forEach((m, i) => {
    out[kit[i]] = m.def.lessons.map((l) => ({ id: l.id, title: l.title, subtitle: l.subtitle }));
  });
  const [mul, div] = await Promise.all([import("../modules/multiply/game"), import("../modules/divide/game/content")]);
  out.multiply = mul.LEVELS.map((l) => ({ id: String(l.id), title: l.title, subtitle: "" }));
  out.divide = div.LESSONS.map((l) => ({ id: l.id, title: l.title, subtitle: l.subtitle }));
  return out;
}

const STATE_KEY = "easy-way-teacher-state";
const day = (ms: number) => new Date(ms).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
const clock = (ms: number) => new Date(ms).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const mins = (secs: number) => (secs < 60 ? `${secs} s` : `${Math.round(secs / 60)} min`);

export default function Teachers({ onHome }: { onHome: () => void }) {
  const [tab, setTab] = useState<"standards" | "activity" | "how">("standards");
  const [state, setState] = useState<State>(() => (localStorage.getItem(STATE_KEY) === "NJ" ? "NJ" : "CA"));
  const [lessons, setLessons] = useState<Record<string, Row[]> | null>(null);
  const [log, setLog] = useState<RunLog[]>(() => readLog());
  const [copied, setCopied] = useState("");

  useEffect(() => {
    document.title = "Teacher page · The Easy Way";
    let live = true;
    loadLessons().then((l) => live && setLessons(l));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, state);
    } catch {
      /* storage is optional */
    }
  }, [state]);

  const name = (m: string, l: string) => {
    const mod = MODULES.find((x) => x.id === m);
    const les = lessons?.[m]?.find((x) => x.id === l);
    return { mod: mod?.title ?? m, les: les?.title ?? l };
  };
  const codes = (key: string) => (ALIGN[key] ?? []).map((c) => codeFor(state, c));
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(text);
        window.setTimeout(() => setCopied(""), 1400);
      },
      () => {}
    );
  };

  const runs = useMemo(() => [...log].sort((a, b) => b.at - a.at), [log]);
  const days = useMemo(() => {
    const by = new Map<string, RunLog[]>();
    for (const r of runs) by.set(day(r.at), [...(by.get(day(r.at)) ?? []), r]);
    return [...by.entries()];
  }, [runs]);
  const total = {
    runs: runs.length,
    secs: runs.reduce((n, r) => n + r.secs, 0),
    mastered: runs.filter((r) => verdict(r) === "Mastered").length,
    guessing: runs.filter((r) => verdict(r) === "Guessing").length,
  };

  return (
    <div className="ez">
      <header className="topbar">
        <button className="home-link" onClick={onHome} aria-label="Back to all math">
          ← <span>All math</span>
        </button>
        <span className="brand">Teacher page</span>
        <nav>
          <button className={tab === "standards" ? "on" : ""} onClick={() => setTab("standards")}>
            Standards
          </button>
          <button className={tab === "activity" ? "on" : ""} onClick={() => setTab("activity")}>
            Activity
          </button>
          <button className={tab === "how" ? "on" : ""} onClick={() => setTab("how")}>
            How it works
          </button>
        </nav>
      </header>
      <main className="teach">
        {tab === "standards" && (
          <>
            <section className="teach-head sticker">
              <div>
                <h1>Standards by lesson</h1>
                <p>
                  The code to put in a lesson plan for each lesson, written the way your state writes it. Tap a code to copy it. This is a suggested
                  alignment; check it against your own pacing guide.
                </p>
              </div>
              <div className="state-pick" role="group" aria-label="State">
                {STATES.map((s) => (
                  <button key={s.id} className={state === s.id ? "on" : ""} aria-pressed={state === s.id} onClick={() => setState(s.id)}>
                    {s.name}
                  </button>
                ))}
              </div>
              <p className="teach-doc">{STATES.find((s) => s.id === state)!.doc}</p>
            </section>
            {!lessons && <p className="hub-loading">Getting the lesson lists…</p>}
            {lessons &&
              SHELVES.map((shelf) => (
                <section key={shelf.id}>
                  <h2 className="hub-h2">{shelf.title}</h2>
                  {MODULES.filter((m) => m.shelf === shelf.id).map((m) => {
                    const rows = lessons[m.id] ?? [];
                    const all = [...new Set(rows.flatMap((r) => codes(`${m.id}/${r.id}`)))];
                    return (
                      <article key={m.id} className="teach-mod sticker">
                        <header>
                          <h3>
                            {MODULES.indexOf(m) + 1}. {m.title}
                          </h3>
                          <span>{m.topic}</span>
                          {all.length > 0 && (
                            <button className="text-btn" onClick={() => copy(all.join(", "))}>
                              {copied === all.join(", ") ? "Copied" : "Copy all codes"}
                            </button>
                          )}
                        </header>
                        <table>
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Lesson</th>
                              <th>{state === "CA" ? "California" : "New Jersey"} code</th>
                              <th>What the standard asks</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((r, i) => {
                              const raw = ALIGN[`${m.id}/${r.id}`] ?? [];
                              return (
                                <tr key={r.id}>
                                  <td>{i + 1}</td>
                                  <td>
                                    <b>{r.title}</b>
                                    {r.subtitle && <em>{r.subtitle}</em>}
                                  </td>
                                  <td>
                                    {raw.length === 0 && <span className="code none">Enrichment</span>}
                                    {raw.map((c) => {
                                      const shown = codeFor(state, c);
                                      return (
                                        <button key={c} className={`code ${copied === shown ? "hit" : ""}`} onClick={() => copy(shown)} title="Copy">
                                          {shown}
                                        </button>
                                      );
                                    })}
                                  </td>
                                  <td className="about">{raw.length === 0 ? "Beyond the K-12 standards: a first look at a later idea." : raw.map((c) => ABOUT[c] ?? "").join(" · ")}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </article>
                    );
                  })}
                </section>
              ))}
            {state === "NJ" && <p className="hub-note">(+) marks a New Jersey “plus” standard: additional mathematics, not expected of every student.</p>}
          </>
        )}

        {tab === "activity" && (
          <>
            <section className="teach-head sticker">
              <div>
                <h1>Activity on this device</h1>
                <p>
                  Every run of a lesson made in this browser, newest first. No names are stored. Class sign-in, so you can see every student from your
                  own computer, is not built yet.
                </p>
              </div>
              <div className="teach-stats">
                <span>
                  <b>{total.runs}</b> lesson runs
                </span>
                <span>
                  <b>{mins(total.secs)}</b> worked
                </span>
                <span>
                  <b>{total.mastered}</b> mastered
                </span>
                <span className={total.guessing ? "warn" : ""}>
                  <b>{total.guessing}</b> flagged for guessing
                </span>
              </div>
            </section>
            {runs.length === 0 && <p className="hub-loading">Nothing yet. Runs appear here as soon as a lesson is started.</p>}
            {days.map(([d, list]) => (
              <article key={d} className="teach-mod sticker">
                <header>
                  <h3>{d}</h3>
                  <span>
                    {list.length} {list.length === 1 ? "run" : "runs"} · {mins(list.reduce((n, r) => n + r.secs, 0))}
                  </span>
                </header>
                <table>
                  <thead>
                    <tr>
                      <th>Started</th>
                      <th>Lesson</th>
                      <th>Time</th>
                      <th>No-help</th>
                      <th>Wrong tries</th>
                      <th>Shown</th>
                      <th>Rushed</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((r) => {
                      const n = name(r.m, r.l);
                      const v = verdict(r);
                      return (
                        <tr key={`${r.m}-${r.l}-${r.at}`}>
                          <td>{clock(r.at)}</td>
                          <td>
                            <b>{n.les}</b>
                            <em>{n.mod}</em>
                          </td>
                          <td>{mins(r.secs)}</td>
                          <td>
                            {r.clean} of {r.problems}
                          </td>
                          <td>{r.wrong}</td>
                          <td>{r.shown}</td>
                          <td>
                            {r.fast}
                            {r.sentBack > 0 && ` · sent back ${r.sentBack}×`}
                          </td>
                          <td>
                            <span className={`verdict v-${v.toLowerCase().replace(/\s+/g, "-")}`}>{v}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </article>
            ))}
            {runs.length > 0 && (
              <button
                className="text-btn danger"
                onClick={() => {
                  if (window.confirm("Erase the activity record on this device? Progress, stars and stickers are kept.")) {
                    clearLog();
                    setLog([]);
                  }
                }}
              >
                Erase the activity record
              </button>
            )}
          </>
        )}

        {tab === "how" && (
          <section className="teach-how sticker">
            <h1>How the app decides things</h1>
            <dl>
              <dt>No skipping</dt>
              <dd>The first time through a lesson, the idea has to be read before the problems open. Each idea stays up for a moment before “Next” wakes up.</dd>
              <dt>Hints</dt>
              <dd>
                A wrong try gets a hint in words. After three wrong tries on one step, “Show me” appears. It shows the answer for a few seconds, then
                takes it away, and the student still has to type it. One more problem of the same kind is then added to the end of the lesson.
              </dd>
              <dt>Guessing</dt>
              <dd>
                A wrong typed answer or wrong pick that comes within four seconds of the one before counts as rushed (moves on the picture do not). Three rushed tries in a row (or two rushed wrong picks
                on a multiple-choice step) send the student back to the idea, and the problem starts over. The run is marked “Guessing”.
              </dd>
              <dt>Stars and “Mastered”</dt>
              <dd>
                Three stars, and the Mastered label, need every problem solved with no wrong try at all. Two stars allow one problem with a slip, but
                no shown answers and no guessing. Anything else that reaches the end earns one star.
              </dd>
              <dt>Stickers and the avatar</dt>
              <dd>
                Finishing a lesson for the first time wins a sticker; mastering it wins a shiny one. Stars from problems (10 for a clean problem, 5
                otherwise) can be spent on avatar parts. Nothing can be bought with money.
              </dd>
              <dt>What is stored</dt>
              <dd>Progress, the activity record, the nickname and the avatar are kept in this browser only. Nothing is sent anywhere.</dd>
            </dl>
          </section>
        )}
      </main>
    </div>
  );
}
