import { useMemo, useRef, useState } from "react";
import type { Problem } from "../game/content";
import { digitsOf, placeInfo, pow10 } from "../game/places";
import { Ghost, readDrop, usePointerDrag, type Payload } from "./drag";
import { ItemIcon } from "./Art";
import { Louie, type Mood } from "../../../shared/Louie";
import { playTone } from "../../../shared/sound";

type Done = { clean: boolean; points: number };

function usePlay(sound: boolean) {
  const [note, setNote] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("talk");
  const [miss, setMiss] = useState(0);
  const [done, setDone] = useState(false);
  const [held, setHeld] = useState<Done | null>(null);
  const handlers = useRef<null | ((p: Payload, kind: string, id: string, place?: number) => void)>(null);
  const { bind, ghost } = usePointerDrag(
    (payload, el) => {
      const drop = readDrop(el);
      handlers.current?.(payload, drop?.kind ?? "", drop?.id ?? "", drop?.place);
    },
    (payload) => handlers.current?.(payload, "tap", "", undefined),
  );
  function finish(promptPoints = 24) {
    const clean = miss === 0;
    const points = promptPoints + (clean ? 10 : 0);
    setDone(true);
    setMood("cheer");
    playTone("win", sound);
    const result = { clean, points };
    setHeld(result);
    return result;
  }
  function oops(msg: string) {
    setMiss((m) => m + 1);
    setNote(msg);
    setMood("oops");
    playTone("no", sound);
  }
  function ok(msg: string) {
    setNote(msg);
    setMood("cheer");
    playTone("ok", sound);
  }
  return { note, setNote, mood, setMood, done, setDone, bind, ghost, finish, oops, ok, handlers, miss, held };
}

export function SharePlay({
  problem,
  sound,
  say,
  onDone,
}: {
  problem: Extract<Problem, { kind: "share" }>;
  sound: boolean;
  say: string;
  onDone: (r: Done) => void;
}) {
  const play = usePlay(sound);
  const items = useMemo(() => Array.from({ length: problem.total }, (_, i) => `i${i}`), [problem.total]);
  const plates = useMemo(() => Array.from({ length: problem.groups }, (_, i) => `p${i}`), [problem.groups]);
  const [where, setWhere] = useState<Record<string, string | null>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const each = problem.total / problem.groups;
  const counts = plates.map((p) => items.filter((id) => where[id] === p).length);
  const allPlaced = items.every((id) => where[id]);
  const fair = allPlaced && counts.every((c) => c === each);

  play.handlers.current = (payload, kind, id) => {
    if (play.done) return;
    if (payload.type === "item" && kind === "plate") {
      setWhere((w) => ({ ...w, [payload.id]: id }));
      setPicked(null);
      playTone("pop", sound);
      return;
    }
    if (payload.type === "item" && kind === "bin") {
      setWhere((w) => ({ ...w, [payload.id]: null }));
      return;
    }
    if (payload.type === "digit" && (kind === "answer" || kind === "tap")) {
      if (!fair) {
        play.oops("Make the plates fair first. Each plate needs the same number.");
        return;
      }
      if (payload.digit === each) {
        setAnswer(payload.digit);
        play.ok(`${problem.total} ÷ ${problem.groups} = ${each}. Each group gets ${each}.`);
        play.finish();
      } else play.oops("Count the items on one plate. That number is the quotient.");
      return;
    }
    if (payload.type === "item" && kind === "tap") setPicked(payload.id);
  };

  function dropOnPlate(id: string) {
    if (!picked) return;
    setWhere((w) => ({ ...w, [picked]: id }));
    setPicked(null);
    playTone("pop", sound);
  }

  return (
    <div>
      <Louie mood={play.mood} say={play.note || say} />
      <div className="share-layout">
        <div className="bin" data-drop="bin" onClick={() => picked && setWhere((w) => ({ ...w, [picked]: null }))}>
          <span>Pile</span>
          <div className="item-row">
            {items.filter((id) => !where[id]).map((id) => (
              <button key={id} className={`item-btn ${picked === id ? "picked" : ""}`} {...play.bind({ type: "item", id }, "item", "#E7A85A")}>
                <ItemIcon kind={problem.item} />
              </button>
            ))}
          </div>
        </div>
        <div className="plates">
          {plates.map((id, i) => (
            <div key={id} className="plate" data-drop="plate" data-id={id} onClick={() => dropOnPlate(id)}>
              <span>Group {i + 1}</span>
              <div className="item-row">
                {items.filter((item) => where[item] === id).map((item) => (
                  <button key={item} className="item-btn" {...play.bind({ type: "item", id: item }, "item", "#E7A85A")}>
                    <ItemIcon kind={problem.item} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {fair && (
        <div className="ask-row">
          <p>
            Fair! How many on each plate? Drag the digit. {problem.total} ÷ {problem.groups} = ?
          </p>
          <div className="slot big glow" data-drop="answer">
            {answer ?? "?"}
          </div>
          <div className="tray-row">
            {[each - 1, each, each + 1].filter((n) => n > 0).map((n) => (
              <button key={n} className="tool digit-tool" {...play.bind({ type: "digit", digit: n }, String(n), "#EA580C")}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
      {!fair && allPlaced && <p className="warn">Not fair yet. Each group needs the same number. Move some.</p>}
      {play.held && (
        <button className="go-btn" onClick={() => onDone(play.held!)}>
          Next · +{play.held.points} stars
        </button>
      )}
      <Ghost ghost={play.ghost} />
    </div>
  );
}

export function BundlePlay({
  problem,
  sound,
  say,
  onDone,
}: {
  problem: Extract<Problem, { kind: "bundle" }>;
  sound: boolean;
  say: string;
  onDone: (r: Done) => void;
}) {
  const play = usePlay(sound);
  const items = useMemo(() => Array.from({ length: problem.total }, (_, i) => `i${i}`), [problem.total]);
  const [groups, setGroups] = useState<string[][]>([[]]);
  const [picked, setPicked] = useState<string | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const used = new Set(groups.flat());
  const open = groups[groups.length - 1];
  const locked = groups.slice(0, -1);
  const expect = problem.total / problem.size;
  const ready = used.size === problem.total && open.length === 0;

  function place(id: string) {
    if (used.has(id) || open.length >= problem.size) return;
    const nextOpen = [...open, id];
    if (nextOpen.length === problem.size) {
      setGroups([...locked, nextOpen, []]);
      play.ok("That line grabbed a full group. Make another if you can.");
    } else {
      setGroups([...locked, nextOpen]);
      playTone("pop", sound);
    }
    setPicked(null);
  }

  play.handlers.current = (payload, kind) => {
    if (payload.type === "item" && (kind === "box" || kind === "tap")) {
      if (kind === "tap") setPicked(payload.id);
      else place(payload.id);
      return;
    }
    if (payload.type === "digit" && (kind === "answer" || kind === "tap")) {
      if (!ready) {
        play.oops("Finish the groups first.");
        return;
      }
      const count = locked.length;
      if (payload.digit === count) {
        setAnswer(count);
        play.ok(`${problem.total} ÷ ${problem.size} = ${count}. You counted the lines.`);
        play.finish();
      } else play.oops("Count the full groups. Each full box is one line.");
    }
  };

  return (
    <div>
      <Louie mood={play.mood} say={play.note || say} />
      <div className="bundle-layout">
        <div className="bin">
          <span>Pile · groups of {problem.size}</span>
          <div className="item-row">
            {items.filter((id) => !used.has(id)).map((id) => (
              <button key={id} className={`item-btn ${picked === id ? "picked" : ""}`} {...play.bind({ type: "item", id }, "item", "#FFC857")}>
                <ItemIcon kind={problem.item} />
              </button>
            ))}
          </div>
        </div>
        <div className="group-boxes">
          {groups.map((g, i) => {
            const full = g.length === problem.size;
            return (
              <div key={i} className={`group-box ${full ? "full" : "open"}`} data-drop="box" onClick={() => picked && !full && place(picked)}>
                <span>{full ? `line ${i + 1}` : "open group"}</span>
                <div className="item-row">
                  {Array.from({ length: problem.size }, (_, s) => (
                    <div key={s} className="slot mini">
                      {g[s] ? <ItemIcon kind={problem.item} /> : null}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {ready && (
        <div className="ask-row">
          <p>How many groups of {problem.size}? That is the quotient. Expect about {expect}.</p>
          <div className="slot big glow" data-drop="answer">
            {answer ?? "?"}
          </div>
          <div className="tray-row">
            {[expect - 1, expect, expect + 1].filter((n) => n > 0).map((n) => (
              <button key={n} className="tool digit-tool" {...play.bind({ type: "digit", digit: n }, String(n), "#059669")}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
      {play.held && (
        <button className="go-btn" onClick={() => onDone(play.held!)}>
          Next · +{play.held.points} stars
        </button>
      )}
      <Ghost ghost={play.ghost} />
    </div>
  );
}

export function BuildPlay({
  problem,
  sound,
  say,
  onDone,
}: {
  problem: Extract<Problem, { kind: "build" | "read" }>;
  sound: boolean;
  say: string;
  onDone: (r: Done) => void;
}) {
  const text = String(problem.number);
  const H = text.length - 1;
  const places = text.split("").map((_, i) => H - i);
  const target = places.map((p, i) => ({ place: p, n: Number(text[i]) }));
  const [counts, setCounts] = useState<Record<number, number>>(() =>
    problem.kind === "read" ? Object.fromEntries(target.map((t) => [t.place, t.n])) : Object.fromEntries(places.map((p) => [p, 0])),
  );
  const [answers, setAnswers] = useState<Record<number, number | null>>(() => Object.fromEntries(places.map((p) => [p, null])));
  const [note, setNote] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>(problem.guide ? "talk" : "talk");
  const [miss, setMiss] = useState(0);
  const [held, setHeld] = useState<Done | null>(null);
  const readMode = problem.kind === "read";

  function add(place: number) {
    setCounts((c) => ({ ...c, [place]: Math.min(9, (c[place] ?? 0) + 1) }));
    playTone("pop", sound);
  }
  function remove(place: number) {
    setCounts((c) => ({ ...c, [place]: Math.max(0, (c[place] ?? 0) - 1) }));
  }
  function checkBuild() {
    const good = target.every((t) => (counts[t.place] ?? 0) === t.n);
    if (good) {
      setMood("cheer");
      setNote("The digits and the dots match. Color columns keep the places honest.");
      playTone("win", sound);
      setHeld({ clean: miss === 0, points: 22 + (miss === 0 ? 10 : 0) });
    } else {
      setMiss((m) => m + 1);
      setMood("oops");
      setNote("Not yet. Each digit tells how many dots go in that color column.");
      playTone("no", sound);
    }
  }
  function dropDigit(place: number, digit: number) {
    setAnswers((a) => ({ ...a, [place]: digit }));
    playTone("pop", sound);
  }
  function checkRead() {
    const good = target.every((t) => answers[t.place] === t.n);
    if (!target.every((t) => answers[t.place] !== null)) {
      setNote("Fill every column.");
      return;
    }
    if (good) {
      setMood("cheer");
      setNote(`That number is ${problem.number}. You read the dots.`);
      playTone("win", sound);
      setHeld({ clean: miss === 0, points: 22 + (miss === 0 ? 10 : 0) });
    } else {
      setMiss((m) => m + 1);
      setMood("oops");
      setNote("Count the dots in the column that looks wrong. The digit is that count.");
      playTone("no", sound);
    }
  }

  return (
    <div>
      <Louie mood={mood} say={note || say} />
      {!readMode && <p className="big-num">Build {problem.number}</p>}
      <div className="mini-cols">
        {target.map((t) => {
          const info = placeInfo(t.place);
          const n = counts[t.place] ?? 0;
          return (
            <div key={t.place} className="mini-col" style={{ background: info.soft, borderColor: info.color }}>
              <strong style={{ color: info.ink }}>{info.name}</strong>
              {readMode ? (
                <div className="slot" onClick={() => {}}>
                  {answers[t.place] ?? "?"}
                </div>
              ) : (
                <div className="mini-actions">
                  <button onClick={() => add(t.place)} aria-label={`Add a ${info.name} dot`}>+</button>
                  <button onClick={() => remove(t.place)} aria-label={`Remove a ${info.name} dot`}>−</button>
                </div>
              )}
              <div className="mini-dots">
                {Array.from({ length: n }, (_, i) => (
                  <i key={i} style={{ background: info.color }} />
                ))}
              </div>
              {readMode && (
                <div className="tiny-digits">
                  {Array.from({ length: 10 }, (_, d) => (
                    <button key={d} onClick={() => dropDigit(t.place, d)}>
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {held ? (
        <button className="go-btn" onClick={() => onDone(held)}>
          Next · +{held.points} stars
        </button>
      ) : (
        <button className="go-btn" onClick={readMode ? checkRead : checkBuild}>
          {readMode ? "This is the number" : "The dots match"}
        </button>
      )}
    </div>
  );
}

export function ShapePlay({
  problem,
  sound,
  say,
  onDone,
}: {
  problem: Extract<Problem, { kind: "shape" }>;
  sound: boolean;
  say: string;
  onDone: (r: Done) => void;
}) {
  const digits = digitsOf(problem.divisor);
  const [bins, setBins] = useState<number[]>(digits.map(() => 0));
  const [note, setNote] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("talk");
  const [miss, setMiss] = useState(0);
  const [held, setHeld] = useState<Done | null>(null);
  const ready = bins.every((n, i) => n === digits[i]);

  function add(i: number) {
    setBins((b) => b.map((n, idx) => (idx === i ? Math.min(9, n + 1) : n)));
    playTone("pop", sound);
  }
  function sub(i: number) {
    setBins((b) => b.map((n, idx) => (idx === i ? Math.max(0, n - 1) : n)));
  }
  function check() {
    if (ready) {
      setMood("cheer");
      setNote(`That is the shape of ${problem.divisor}. One line grabs ${digits.join(" then ")}.`);
      playTone("win", sound);
      setHeld({ clean: miss === 0, points: 20 + (miss === 0 ? 8 : 0) });
    } else {
      setMiss((m) => m + 1);
      setMood("oops");
      setNote(`Look at each digit of ${problem.divisor}. The first digit is the first grab.`);
      playTone("no", sound);
    }
  }

  return (
    <div>
      <Louie mood={mood} say={note || say} />
      <p className="big-num">Divisor {problem.divisor}</p>
      <div className="shape-bins">
        {digits.map((d, i) => (
          <div key={i} className="shape-bin">
            <span>{i === 0 ? "starts here" : "then here"}</span>
            <strong>need {d}</strong>
            <div className="mini-dots">
              {Array.from({ length: bins[i] }, (_, k) => (
                <i key={k} style={{ background: i === 0 ? "#059669" : "#EA580C" }} />
              ))}
            </div>
            <div className="mini-actions">
              <button onClick={() => add(i)}>+</button>
              <button onClick={() => sub(i)}>−</button>
            </div>
          </div>
        ))}
      </div>
      {ready && <p className="ok-line">The connector is ready. One line. {digits.length} columns.</p>}
      {held ? (
        <button className="go-btn" onClick={() => onDone(held)}>
          Next · +{held.points} stars
        </button>
      ) : (
        <button className="go-btn" onClick={check}>
          This is the shape
        </button>
      )}
    </div>
  );
}

export function TradeLabPlay({
  problem,
  sound,
  say,
  onDone,
}: {
  problem: Extract<Problem, { kind: "trade-lab" }>;
  sound: boolean;
  say: string;
  onDone: (r: Done) => void;
}) {
  const text = String(problem.start);
  const H = text.length - 1;
  const [counts, setCounts] = useState<Record<number, number>>(() => {
    const c: Record<number, number> = { 2: 0, 1: 0, 0: 0 };
    text.split("").forEach((ch, i) => {
      c[H - i] = Number(ch);
    });
    return c;
  });
  const [stepI, setStepI] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("talk");
  const [miss, setMiss] = useState(0);
  const [held, setHeld] = useState<Done | null>(null);
  const trade = problem.trades[stepI];
  const asking = stepI >= problem.trades.length;
  const places = [2, 1, 0].filter((p) => p <= H || (counts[p] ?? 0) > 0);

  function doTrade() {
    if (!trade) return;
    if ((counts[trade.from] ?? 0) < trade.count) {
      setMiss((m) => m + 1);
      setMood("oops");
      setNote("That column does not have the dot. Trade from the bigger place.");
      playTone("no", sound);
      return;
    }
    setCounts((c) => ({
      ...c,
      [trade.from]: (c[trade.from] ?? 0) - trade.count,
      [trade.to]: (c[trade.to] ?? 0) + trade.count * 10,
    }));
    setStepI((i) => i + 1);
    setMood("cheer");
    setNote("Pop. Same value, smaller dots. Now tell the value.");
    playTone("trade", sound);
  }

  function pick(n: number) {
    if (n === problem.value) {
      setMood("cheer");
      setNote(problem.because);
      playTone("win", sound);
      setHeld({ clean: miss === 0, points: 24 + (miss === 0 ? 10 : 0) });
    } else {
      setMiss((m) => m + 1);
      setMood("oops");
      setNote("Count the value, not just the dots in one column. 1 ten is still 10.");
      playTone("no", sound);
    }
  }

  return (
    <div>
      <Louie mood={mood} say={note || say} />
      <div className="mini-cols">
        {places.map((p) => {
          const info = placeInfo(p);
          const n = counts[p] ?? 0;
          return (
            <div key={p} className="mini-col" style={{ background: info.soft, borderColor: info.color }}>
              <strong style={{ color: info.ink }}>{info.name}</strong>
              <em>{n} × {pow10(p)}</em>
              <div className="mini-dots">
                {Array.from({ length: Math.min(n, 12) }, (_, i) => (
                  <i key={i} style={{ background: info.color }} />
                ))}
                {n > 12 && <b>+{n - 12}</b>}
              </div>
            </div>
          );
        })}
      </div>
      {!asking && trade && (
        <button className="go-btn" onClick={doTrade}>
          Trade {trade.count} {placeInfo(trade.from).name} → {placeInfo(trade.to).name}
        </button>
      )}
      {asking && !held && (
        <div className="ask-row">
          <p>What is this picture worth?</p>
          <div className="tray-row">
            {problem.choices.map((n) => (
              <button key={n} className="tool digit-tool" onClick={() => pick(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
      {held && (
        <button className="go-btn" onClick={() => onDone(held)}>
          Next · +{held.points} stars
        </button>
      )}
    </div>
  );
}
