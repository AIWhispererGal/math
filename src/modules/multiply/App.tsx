import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import Board from "./components/Board";
import LazyLeo, { type LeoMood } from "../../shared/LazyLeo";
import Lesson from "./components/Lesson";
import Story from "./components/Story";
import {
  DOT,
  LEVELS,
  LINE,
  ORDER,
  colorCounts,
  hasZeroPlace,
  options,
  split,
  stepsFor,
  type ColorKey,
  type Counts,
  type Place,
  type Step,
  type Task,
  type Zone,
} from "./game";
import { sound } from "../../shared/sound";
import { shared, useSoundOn } from "../../shared/store";

interface Save {
  points: number;
  stars: number[];
  seen: number[];
  level: number;
}
const KEY = "lazy-leo-v2";
const NEED = 3;
const MAX_LINES = 9; // a single digit is at most 9, so 9 lines per place is the natural cap
const zero = (): Counts => ({ thousands: 0, hundreds: 0, tens: 0, ones: 0 });

function load(): Save {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "");
    if (s && Array.isArray(s.stars) && Array.isArray(s.seen))
      return { points: s.points || 0, stars: s.stars, seen: s.seen, level: s.level || 0 };
  } catch {
    /* first visit: start fresh */
  }
  return { points: 0, stars: [], seen: [], level: 0 };
}

export default function App({ onHome }: { onHome: () => void }) {
  const [save, setSave] = useState<Save>(load);
  const li = Math.min(Math.max(0, save.level), LEVELS.length - 1);
  const level = LEVELS[li];
  const starsOf = (i: number) => Math.min(NEED, save.stars[i] ?? 0);

  const [task, setTask] = useState<Task>(() => level.gen());
  const [si, setSi] = useState(0);
  const [top, setTop] = useState<Counts>(() => (task.preTop ? split(task.a) : zero()));
  const [side, setSide] = useState<Counts>(zero);
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  const [opts, setOpts] = useState<number[]>([]);
  const [wrongs, setWrongs] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [stepMiss, setStepMiss] = useState(0);
  const [msg, setMsg] = useState<{ tone: "ok" | "oops"; text: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [zoom, setZoom] = useState(true);
  const [columnsView, setColumnsView] = useState(() => [11, 13, 14].includes(level.id));
  const [soundOn, setSoundOn] = useSoundOn();
  const [lesson, setLesson] = useState(() => !save.seen.includes(level.id));
  const [story, setStory] = useState(false);
  const [picked, setPicked] = useState<Place | null>(null);
  const [drag, setDrag] = useState<{ place: Place; x: number; y: number; zone: Zone | null } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const steps = useMemo(() => stepsFor(task, level), [task, level]);
  const step: Step = steps[Math.min(si, steps.length - 1)];
  const cc = useMemo(() => colorCounts(task), [task]);
  const colors = ORDER.filter((c) => cc[c] > 0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {
      /* storage is optional */
    }
    shared.report("multiply", {
      done: LEVELS.filter((_, i) => (save.stars[i] ?? 0) >= NEED).length,
      total: LEVELS.length,
      stars: save.points,
    });
  }, [save]);

  // Keep the current trick visible in the strip on small screens
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [li]);

  // Fresh answer buttons (random order) every time a new step begins
  useEffect(() => {
    const st = steps[Math.min(si, steps.length - 1)];
    if (st.t === "count") {
      const n = cc[st.color];
      setOpts(options(n, [n - 1, n + 1, n - 2, n + 2, n + 3, n + 4]));
    } else if (st.t === "worth") {
      const n = cc[st.color];
      setOpts(options(n * DOT[st.color].mult, [n, n * 10, n * 100, n * 1000], 3));
    } else if (st.t === "sum") {
      const v = task.a * task.b;
      setOpts(options(v, [v + 10, v - 10, v + 100, v - 100, v + 1, v + 20]));
    } else setOpts([]);
    setTapped(new Set());
    setWrongs([]);
    setStepMiss(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task, si]);

  const toggleSound = () => {
    const nextVal = !soundOn;
    setSoundOn(nextVal);
    if (nextVal) sound.next();
  };

  const start = (idx: number, forced?: Task) => {
    sound.next();
    const lv = LEVELS[idx];
    let t = forced ?? lv.gen();
    for (let k = 0; !forced && k < 6 && t.a === task.a && t.b === task.b; k++) t = lv.gen();
    setSave((s) => ({ ...s, level: idx }));
    setTask(t);
    setSi(0);
    setTop(t.preTop ? split(t.a) : zero());
    setSide(zero());
    setMiss(0);
    setMsg(null);
    setPicked(null);
    setZoom(true);
    setColumnsView([11, 13, 14].includes(lv.id));
    if (!forced && !save.seen.includes(lv.id)) setLesson(true);
  };

  const closeLesson = () => {
    setLesson(false);
    setSave((s) => (s.seen.includes(level.id) ? s : { ...s, seen: [...s.seen, level.id] }));
  };

  const oops = (text: string) => {
    sound.oops();
    setMiss((m) => m + 1);
    setStepMiss((m) => m + 1);
    setMsg({ tone: "oops", text });
    setShake(true);
    setTimeout(() => setShake(false), 460);
  };

  const win = (pts: number, text: string) => {
    sound.success();
    const got = stepMiss === 0 ? pts : Math.ceil(pts / 2);
    const finishing = steps[si + 1].t === "done";
    const clean = miss === 0;
    setSave((s) => {
      const stars = LEVELS.map((_, i) => s.stars[i] ?? 0);
      if (finishing && clean) stars[li] = Math.min(NEED, stars[li] + 1);
      return { ...s, stars, points: s.points + got + (finishing ? (clean ? 20 : 5) : 0) };
    });
    setMsg({ tone: "ok", text: `${text} +${got}` });
    setSi(si + 1);
  };

  const check = () => {
    sound.next();
    const A = split(task.a),
      B = task.kind === "multiply" ? split(task.b) : zero();
    const okT =
      (top.thousands ?? 0) === (A.thousands ?? 0) &&
      (top.hundreds ?? 0) === (A.hundreds ?? 0) &&
      top.tens === A.tens &&
      top.ones === A.ones;
    const okS =
      (side.thousands ?? 0) === (B.thousands ?? 0) &&
      (side.hundreds ?? 0) === (B.hundreds ?? 0) &&
      side.tens === B.tens &&
      side.ones === B.ones;
    if (okT && okS) return win(10, "Your lines are just right!");

    const n = okT ? task.b : task.a,
      D = okT ? B : A,
      where = okT ? "side" : "top",
      how = okT ? "lying" : "standing";
    if (stepMiss === 0) oops(`Hmm. Look at the ${where} number again: ${n}. Check your ${how} lines.`);
    else {
      const parts: string[] = [];
      (["thousands", "hundreds", "tens", "ones"] as Place[]).forEach((pl) => {
        if (D[pl]) parts.push(`${D[pl]} ${LINE[pl].name.toLowerCase()}`);
      });
      oops(`${n} needs ${parts.join(" and ")} ${how} lines.`);
    }
  };

  const pick = (v: number) => {
    const bad = (text: string) => {
      setWrongs((w) => [...w, v]);
      oops(text);
    };
    if (step.t === "count") {
      const n = cc[step.color];
      if (v === n) win(10, `Yes! ${n} ${DOT[step.color].name} ${n === 1 ? "dot" : "dots"}.`);
      else {
        setTapped(new Set());
        bad("Not quite. Count again, slowly. Tap each dot one time.");
      }
    } else if (step.t === "worth") {
      const d = DOT[step.color],
        val = cc[step.color] * d.mult;
      if (v === val) win(10, `Right! ${cc[step.color]} ${d.unit} = ${val}.`);
      else bad(`Remember: each ${d.name} dot is worth ${d.mult}.`);
    } else if (step.t === "sum") {
      if (v === task.a * task.b) win(20, "You added it up!");
      else bad("Close! Add again, one number at a time.");
    }
  };

  const tapDot = (id: string, c: ColorKey) => {
    if (step.t !== "count" || c !== step.color) return;
    sound.next();
    setTapped((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const canTop = step.t === "build" && !task.preTop;
  const canSide = step.t === "build" && task.kind === "multiply";
  const addLine = (z: Zone, pl: Place) => {
    if ((z === "top" && !canTop) || (z === "side" && !canSide)) return;
    sound.next();
    (z === "top" ? setTop : setSide)((c) => {
      const cur = c[pl] ?? 0;
      return cur >= MAX_LINES ? c : { ...c, [pl]: cur + 1 };
    });
    setMsg(null);
  };
  const removeLine = (z: Zone, pl: Place) => {
    sound.next();
    (z === "top" ? setTop : setSide)((c) => ({ ...c, [pl]: Math.max(0, (c[pl] ?? 0) - 1) }));
  };

  const zoneAt = (x: number, y: number): Zone | null => {
    const m = svgRef.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    if (p.x < 0 || p.y < 0 || p.x > 600 || p.y > 600) return null;
    if (!canSide) return canTop ? "top" : null;
    if (!canTop) return "side";
    return p.x > p.y ? "top" : "side";
  };

  const startDrag = (place: Place, e: RPointerEvent) => {
    const sx = e.clientX,
      sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
      moved = true;
      setDrag({ place, x: ev.clientX, y: ev.clientY, zone: zoneAt(ev.clientX, ev.clientY) });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", stop);
      setDrag(null);
    };
    const up = (ev: PointerEvent) => {
      stop();
      if (!moved) return setPicked((p) => (p === place ? null : place));
      const z = zoneAt(ev.clientX, ev.clientY);
      if (z) addLine(z, place);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", stop);
  };

  // A fast flick on a touch screen starts a browser "fling", and the browser then ignores the
  // next tap. Cancelling touchstart on the line tray keeps drags from ever becoming a fling.
  const trayRef = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const stop = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchstart", stop, { passive: false });
    return () => el.removeEventListener("touchstart", stop);
  }, []);

  /* ---------- words on screen ---------- */
  const problem =
    task.kind === "dots" ? "How many dots?" : task.kind === "build" ? `Make ${task.a}` : `${task.a.toLocaleString()} × ${task.b.toLocaleString()}`;
  const allTapped = step.t === "count" && tapped.size === cc[step.color];
  const mastered = starsOf(li) >= NEED;
  const lastLevel = li === LEVELS.length - 1;
  const mood: LeoMood =
    step.t === "done" ? "celebrate" : msg?.tone === "oops" ? "thinking" : msg?.tone === "ok" ? "happy" : "idle";

  const zeroNote =
    task.kind !== "dots" && (hasZeroPlace(task.a) || (task.kind === "multiply" && hasZeroPlace(task.b)))
      ? " The dashed line means zero — that place is empty, but it keeps the columns lined up!"
      : "";

  let say = "";
  if (step.t === "build") {
    say =
      task.kind === "build"
        ? `Make ${task.a} with standing lines. Drag them onto the board.${zeroNote}`
        : task.preTop
        ? `I drew ${task.a} standing lines for you. Now lay down lines for ${task.b} on the side.${zeroNote}`
        : `${task.a} stands on top. ${task.b} lies on the side. Drag the lines in!${zeroNote}`;
  } else if (step.t === "count") {
    say =
      colors.length > 1
        ? `Count ONLY the ${DOT[step.color].name} dots. The other colors can wait.`
        : "Count the dots. Tap each one as you count.";
  } else if (step.t === "worth") {
    say = `Each ${DOT[step.color].name} dot is worth ${DOT[step.color].mult}. What are they worth all together?`;
  } else if (step.t === "sum") {
    say = "You counted every color. Now add them up!";
  } else {
    say = mastered
      ? "Three stars! You mastered this trick. That was easy, right?"
      : miss === 0
      ? "No mistakes! You earned a star."
      : "You got there! Stars are for rounds with no mistakes. Try one more.";
  }

  const choices = (
    <div className={`grid gap-2 ${opts.length === 3 ? "grid-cols-3" : "grid-cols-4 lg:grid-cols-2"}`}>
      {opts.map((v) => (
        <button
          key={v}
          onClick={() => pick(v)}
          disabled={wrongs.includes(v)}
          className="btn border-slate-300 bg-white py-2.5 text-2xl text-[#1f2a44] hover:border-amber-500 hover:bg-amber-50 lg:py-3 lg:text-3xl"
        >
          {v.toLocaleString()}
        </button>
      ))}
    </div>
  );
  const label = "text-[11px] font-extrabold uppercase tracking-widest text-slate-400";

  return (
    <div className="leo flex h-dvh flex-col overflow-hidden">
      <header className="flex h-14 shrink-0 items-center gap-3 bg-[#1f2a44] px-3 text-white">
        <button
          onClick={() => {
            sound.next();
            onHome();
          }}
          aria-label="Back to all math"
          className="whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-sm font-extrabold hover:bg-white/20"
        >
          ←<span className="hidden md:inline"> All math</span>
        </button>
        <div className="hidden whitespace-nowrap font-display text-lg font-extrabold leading-none sm:block">
          Lazy Leo<span className="hidden text-amber-300 xl:inline"> · Stick Multiplication</span>
        </div>
        <nav ref={navRef} className="flex flex-1 gap-1.5 overflow-x-auto py-1" aria-label="Tricks">
          {LEVELS.map((lv, i) => (
            <button
              key={lv.id}
              onClick={() => start(i)}
              title={`Trick ${lv.id}: ${lv.title}`}
              aria-label={`Trick ${lv.id}: ${lv.title}`}
              aria-current={i === li}
              className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl font-display text-base font-extrabold leading-none transition ${
                i === li ? "bg-amber-400 text-[#1f2a44]" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {lv.id}
              <span className="mt-0.5 flex gap-0.5">
                {[0, 1, 2].map((k) => (
                  <span
                    key={k}
                    className={`h-1.5 w-1.5 rounded-full ${
                      k < starsOf(i) ? (i === li ? "bg-[#1f2a44]" : "bg-amber-400") : i === li ? "bg-[#1f2a44]/20" : "bg-white/25"
                    }`}
                  />
                ))}
              </span>
            </button>
          ))}
        </nav>
        <div className="whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-sm font-extrabold">⭐ {save.points}</div>
        <button
          onClick={toggleSound}
          title={soundOn ? "Mute sounds" : "Enable sounds"}
          aria-label={soundOn ? "Mute sounds" : "Enable sounds"}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-base hover:bg-white/20 transition"
        >
          {soundOn ? "🔊" : "🔇"}
        </button>
        <button
          onClick={() => {
            sound.next();
            setStory(true);
          }}
          className="whitespace-nowrap rounded-full bg-sky-500 px-3 py-1.5 text-sm font-extrabold hover:bg-sky-400"
        >
          📖<span className="hidden sm:inline"> Story</span>
        </button>
      </header>

      <main className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_390px] lg:grid-rows-1">
        {/* The board */}
        <section
          className={`relative min-h-0 overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-sm ${
            shake ? "shake" : ""
          }`}
        >
          <Board
            svgRef={svgRef}
            task={task}
            top={top}
            side={side}
            building={step.t === "build"}
            hot={drag?.zone ?? null}
            armed={!!picked}
            active={step.t === "count" ? step.color : null}
            zoom={zoom}
            columnsView={columnsView}
            tapped={tapped}
            onDot={tapDot}
            onRemove={removeLine}
            onZone={(z) => picked && addLine(z, picked)}
          />
          <div className="absolute right-3 top-3 flex gap-2">
            {task.kind === "multiply" && (
              <button
                onClick={() => {
                  sound.next();
                  setColumnsView(!columnsView);
                }}
                className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold shadow-sm transition ${
                  columnsView
                    ? "border-amber-500 bg-amber-400 text-[#1f2a44]"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                💎 {columnsView ? "Columns ON" : "Columns"}
              </button>
            )}
            {step.t === "count" && (
              <button
                onClick={() => {
                  sound.next();
                  setZoom(!zoom);
                }}
                className="rounded-full border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-600 shadow-sm hover:bg-slate-50"
              >
                🔍 {zoom ? "Zoom out" : "Zoom in"}
              </button>
            )}
          </div>
        </section>

        {/* Leo + the one place where every action happens */}
        <aside className="flex max-h-[54dvh] min-h-0 flex-col gap-2 overflow-y-auto lg:max-h-none lg:gap-3">
          <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-sm">
            <div className="min-w-0 flex-1">
              <div className={`${label} hidden sm:block`}>
                Trick {level.id} · {level.goal}
              </div>
              <div className="truncate font-display text-xl font-extrabold leading-tight lg:text-2xl">{problem}</div>
            </div>
            <div className="text-xl tracking-tight" aria-label={`${starsOf(li)} of 3 stars`}>
              {[0, 1, 2].map((k) => (
                <span key={k} className={k < starsOf(li) ? "text-amber-400" : "text-slate-200"}>
                  ★
                </span>
              ))}
            </div>
            <button
              onClick={() => {
                sound.next();
                setLesson(true);
              }}
              title="Show the lesson again"
              aria-label="Show the lesson again"
              className="h-9 w-9 rounded-full bg-amber-100 font-display text-lg font-extrabold text-amber-700 hover:bg-amber-200"
            >
              ?
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-2xl bg-white p-2 shadow-sm lg:p-3">
            <div className="shrink-0 lg:hidden">
              <LazyLeo mood={mood} size={54} />
            </div>
            <div className="hidden shrink-0 lg:block">
              <LazyLeo mood={mood} size={92} />
            </div>
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-amber-50 px-3 py-2" aria-live="polite">
              {msg && <p className={`text-sm font-extrabold ${msg.tone === "ok" ? "text-emerald-600" : "text-rose-600"}`}>{msg.text}</p>}
              <p className="text-[15px] font-bold leading-snug">{say}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-2xl bg-white p-3 shadow-sm">
            <div className="flex items-center gap-1.5 flex-wrap">
              {steps.slice(0, -1).map((s, i) => (
                <span
                  key={i}
                  className={`flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-extrabold ${
                    i < si
                      ? "bg-emerald-100 text-emerald-700"
                      : i === si
                      ? "bg-[#1f2a44] text-white"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {(s.t === "count" || s.t === "worth") && <span className="h-2.5 w-2.5 rounded-full" style={{ background: DOT[s.color].color }} />}
                  {i < si ? "✓" : s.t === "build" ? "Lines" : s.t === "count" ? "Count" : s.t === "worth" ? "Worth" : "Add"}
                </span>
              ))}
            </div>

            {step.t === "build" && (
              <>
                <div ref={trayRef} className="flex gap-2">
                  {(["thousands", "hundreds", "tens", "ones"] as Place[])
                    .filter(
                      (pl) =>
                        pl === "ones" ||
                        (pl === "tens" && level.tens) ||
                        (pl === "hundreds" && level.hundreds) ||
                        (pl === "thousands" && level.thousands)
                    )
                    .map((pl) => (
                      <button
                        key={pl}
                        onPointerDown={(e) => startDrag(pl, e)}
                        aria-pressed={picked === pl}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            sound.next();
                            setPicked(picked === pl ? null : pl);
                          }
                        }}
                        className={`btn flex flex-1 cursor-grab touch-none select-none items-center justify-center gap-2 py-2 ${
                          picked === pl ? "ring-4 ring-amber-400" : ""
                        }`}
                        style={{ background: LINE[pl].soft, borderColor: LINE[pl].color, color: LINE[pl].ink }}
                      >
                        <span className="h-9 w-2 rounded-full" style={{ background: LINE[pl].color }} />
                        <span className="text-left leading-none text-xs sm:text-sm">
                          {LINE[pl].name}
                          <br />
                          <span className="text-[11px] font-bold opacity-80">= {LINE[pl].worth}</span>
                        </span>
                      </button>
                    ))}
                </div>
                {picked ? (
                  <div className="flex gap-2">
                    {canTop && (
                      <button
                        onClick={() => addLine("top", picked)}
                        className="flex-1 rounded-xl bg-slate-100 py-2 text-sm font-extrabold text-slate-700 hover:bg-slate-200"
                      >
                        ⬆ Stand it on top
                      </button>
                    )}
                    {canSide && (
                      <button
                        onClick={() => addLine("side", picked)}
                        className="flex-1 rounded-xl bg-slate-100 py-2 text-sm font-extrabold text-slate-700 hover:bg-slate-200"
                      >
                        ⬅ Lay it on the side
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="hidden text-xs font-bold text-slate-400 sm:block">
                    ✋ Drag a line onto the board. Tap a line on the board to take it away.
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={check}
                    disabled={
                      (top.thousands ?? 0) +
                        (top.hundreds ?? 0) +
                        top.tens +
                        top.ones +
                        (side.thousands ?? 0) +
                        (side.hundreds ?? 0) +
                        side.tens +
                        side.ones ===
                      0
                    }
                    className="btn flex-1 border-emerald-700 bg-emerald-500 py-2.5 text-white"
                  >
                    Check my lines ✓
                  </button>
                  <button
                    onClick={() => {
                      sound.next();
                      if (!task.preTop) setTop(zero());
                      setSide(zero());
                    }}
                    className="btn border-slate-300 bg-slate-100 px-4 text-base text-slate-600"
                  >
                    Clear
                  </button>
                </div>
              </>
            )}

            {step.t === "count" &&
              (level.mustTap && !allTapped ? (
                <p className="rounded-xl bg-sky-50 px-3 py-3 text-[15px] font-bold text-sky-800">
                  👆 Tap every dot on the board and count out loud. When every dot has a check mark, you can pick your number.
                </p>
              ) : (
                <>
                  <p className="text-[15px] font-extrabold">
                    How many <span style={{ color: DOT[step.color].color }}>{DOT[step.color].name}</span> dots did you count?
                  </p>
                  {choices}
                  {!level.mustTap && <p className="text-xs font-bold text-slate-400">Tip: tap a dot to put a check mark on it.</p>}
                </>
              ))}

            {step.t === "worth" && (
              <>
                <p className="text-[15px] font-extrabold">
                  {cc[step.color]} <span style={{ color: DOT[step.color].color }}>{DOT[step.color].name}</span> dots are worth…
                </p>
                {choices}
              </>
            )}

            {(step.t === "sum" || (step.t === "done" && colors.length > 1)) && (
              <div className="flex flex-col gap-1">
                {colors.map((c) => (
                  <div key={c} className="flex items-center gap-2 rounded-xl px-3 py-1" style={{ background: DOT[c].soft }}>
                    <span className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: DOT[c].color }} />
                    <span className="text-sm font-bold text-slate-700">
                      {cc[c]} {DOT[c].unit}
                    </span>
                    <span className="ml-auto font-display text-xl font-extrabold" style={{ color: DOT[c].color }}>
                      {(cc[c] * DOT[c].mult).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {step.t === "sum" && (
              <>
                <p className="font-display text-xl font-extrabold">
                  {colors.map((c) => (cc[c] * DOT[c].mult).toLocaleString()).join(" + ")} = ?
                </p>
                {choices}
              </>
            )}

            {step.t === "done" && (
              <>
                <div className="pop rounded-2xl bg-emerald-50 px-3 py-2 text-center font-display text-3xl font-extrabold text-emerald-700">
                  {task.kind === "dots"
                    ? `${cc.ones} dots!`
                    : task.kind === "build"
                    ? `That is ${task.a}!`
                    : `${task.a.toLocaleString()} × ${task.b.toLocaleString()} = ${(task.a * task.b).toLocaleString()}`}
                </div>
                <div className="flex gap-2">
                  {mastered && !lastLevel ? (
                    <>
                      <button onClick={() => start(li + 1)} className="btn flex-1 border-emerald-700 bg-emerald-500 py-2.5 text-white">
                        Next trick →
                      </button>
                      <button onClick={() => start(li)} className="btn border-amber-600 bg-amber-400 px-4 text-base text-[#1f2a44]">
                        More practice
                      </button>
                    </>
                  ) : (
                    <button onClick={() => start(li)} className="btn flex-1 border-emerald-700 bg-emerald-500 py-2.5 text-white">
                      {mastered ? "More practice →" : "Next one →"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between px-1 text-xs font-bold text-slate-500">
            <span>
              {mastered
                ? "Mastered! Practice as much as you like."
                : `${NEED - starsOf(li)} more no-mistake ${NEED - starsOf(li) === 1 ? "round" : "rounds"} to master this.`}
            </span>
            <button
              onClick={() => start(li)}
              className="rounded-full px-2 py-1 font-extrabold text-slate-600 underline-offset-2 hover:underline"
            >
              ↻ New problem
            </button>
          </div>
        </aside>
      </main>

      {drag && (
        <div
          className="pointer-events-none fixed z-50 rounded-full shadow-lg"
          style={{
            left: drag.x,
            top: drag.y,
            background: LINE[drag.place].color,
            opacity: drag.zone ? 1 : 0.7,
            width: drag.zone === "side" ? 130 : 11,
            height: drag.zone === "side" ? 11 : 130,
            transform: `translate(-50%, -50%) rotate(${drag.zone ? 0 : 30}deg)`,
          }}
        />
      )}
      {lesson && <Lesson key={level.id} level={level} seen={save.seen.includes(level.id)} onClose={closeLesson} />}
      {story && (
        <Story
          onClose={() => setStory(false)}
          onTry={() => {
            setStory(false);
            start(9, { kind: "multiply", a: 12, b: 12 });
          }}
        />
      )}
    </div>
  );
}
