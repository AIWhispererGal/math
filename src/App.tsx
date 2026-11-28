import { Component, Suspense, lazy, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { MODULES, SHELVES, type ModuleInfo, type ModuleProps } from "./modules/registry";
import { PLACES } from "./shared/places";
import { playTone } from "./shared/sound";
import { Avatar } from "./shared/avatar";
import { stickerById } from "./shared/stickers";
import { shared, useShared } from "./shared/store";

const Me = lazy(() => import("./me/Me"));
const Teachers = lazy(() => import("./teachers/Teachers"));

/* ---------- tiny hash router: "#/" is home, "#/facts" is a module ---------- */
function readRoute(): string {
  return window.location.hash.replace(/^#\/?/, "").split("/")[0];
}

function useRoute(): [string, (id: string) => void] {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  const go = (id: string) => {
    window.location.hash = id ? `#/${id}` : "#/";
    window.scrollTo(0, 0);
  };
  return [route, go];
}

const loaded = new Map<string, ComponentType<ModuleProps>>();
function lazyModule(info: ModuleInfo) {
  let C = loaded.get(info.id);
  if (!C) {
    C = lazy(info.load);
    loaded.set(info.id, C);
  }
  return C;
}

class Boundary extends Component<{ onHome: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="ez">
        <main>
          <div className="sticker hub-msg">
            <h1>That did not load.</h1>
            <p>Check the internet connection, then try again.</p>
            <button
              className="go-btn"
              onClick={() => {
                this.setState({ failed: false });
                this.props.onHome();
              }}
            >
              Back to all math
            </button>
          </div>
        </main>
      </div>
    );
  }
}

export default function App() {
  const [route, go] = useRoute();
  const info = MODULES.find((m) => m.id === route);

  useEffect(() => {
    document.title = info ? `${info.title} · The Easy Way` : "The Easy Way · Math with Leo, Louie and Lāilakh";
  }, [info]);

  if (route === "me" || route === "teachers") {
    const Page = route === "me" ? Me : Teachers;
    return (
      <Boundary key={route} onHome={() => go("")}>
        <Suspense
          fallback={
            <div className="ez">
              <main>
                <p className="hub-loading">One moment…</p>
              </main>
            </div>
          }
        >
          <Page onHome={() => go("")} />
        </Suspense>
      </Boundary>
    );
  }
  if (!info) return <Hub onOpen={go} />;
  const Mod = lazyModule(info);
  return (
    <Boundary key={info.id} onHome={() => go("")}>
      <Suspense
        fallback={
          <div className="ez">
            <main>
              <p className="hub-loading">Getting {info.title} ready…</p>
            </main>
          </div>
        }
      >
        <Mod onHome={() => go("")} />
      </Suspense>
    </Boundary>
  );
}

/* ---------- home screen ---------- */
function Hub({ onOpen }: { onOpen: (id: string) => void }) {
  const sh = useShared();
  const [draft, setDraft] = useState(sh.name);
  const stars = useMemo(() => Object.values(sh.progress).reduce((n, p) => n + p.stars, 0) - sh.spent, [sh.progress, sh.spent]);
  const pins = sh.pins.map(stickerById).filter((x) => !!x);

  return (
    <div className="ez">
      <header className="topbar">
        <span className="brand">
          <span className="brand-dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          The Easy Way
        </span>
        <div className="top-meta">
          <span className="stars" title="Stars you can spend">
            {stars} ★
          </span>
          <button
            className="icon-btn"
            aria-label={sh.sound ? "Turn sound off" : "Turn sound on"}
            onClick={() => {
              shared.setSound(!sh.sound);
              if (!sh.sound) playTone("pop", true);
            }}
          >
            {sh.sound ? "🔊" : "🔇"}
          </button>
        </div>
      </header>
      <main>
        <section className="hub-hero sticker">
          <div className="hub-hosts" aria-hidden>
            <img src="images/leo.webp" alt="" />
            <img src="images/louie.webp" alt="" />
          </div>
          <div className="hub-copy">
            <p className="kicker">Math you can see</p>
            <h1>The Easy Way</h1>
            <p className="lede">
              Leo, Louie and Lāilakh do not like extra work. So they found a picture method for each kind of math that slows kids down. It is
              still real math. It is just easier to see.
            </p>
            <label className="name-row">
              We should call you
              <input
                value={draft}
                maxLength={16}
                placeholder="friend"
                onChange={(e) => {
                  setDraft(e.target.value);
                  shared.setName(e.target.value.trim());
                }}
              />
            </label>
          </div>
          <button className="hub-me" onClick={() => onOpen("me")} aria-label="Open my stuff: avatar and stickers">
            <span className="me-face">
              <Avatar look={sh.look} />
              {pins.map((p, i) => (
                <span key={p.id} className={`stk pin pin-${i} ${p.shiny ? "shiny" : ""}`}>
                  <i>{p.art}</i>
                </span>
              ))}
            </span>
            <b>My stuff</b>
            <em>
              {stars} ★ · {sh.stickers.length} stickers
            </em>
          </button>
        </section>

        {SHELVES.map((shelf) => (
          <section key={shelf.id}>
            <h2 className="hub-h2">
              {shelf.title}
              <em> · {shelf.note}</em>
            </h2>
            {shelf.id === "peek" && (
              <div className="hub-peek sticker">
                <img src="images/lailakh.webp" alt="Lāilakh, a girl with two braids and a star jacket, shading her eyes to look ahead, a spyglass in her hand" />
                <div>
                  <p className="kicker">Meet Lāilakh</p>
                  <h3>She looks ahead, so nothing surprises you.</h3>
                  <p>
                    Lāilakh has her spyglass out. She has already seen the math that comes later: angles, the secret hiding inside every circle,
                    triangles that measure trees, and the funny little letters grown-ups use. She worked out the easy way through all of it. None
                    of this is homework. It is a sneak peek.
                  </p>
                </div>
              </div>
            )}
            <div className="hub-grid">
              {MODULES.filter((m) => m.shelf === shelf.id).map((m) => {
                const p = sh.progress[m.id];
                const pct = p && p.total ? Math.round((p.done / p.total) * 100) : 0;
                return (
                  <button key={m.id} className="mod-card sticker" onClick={() => onOpen(m.id)} style={{ ["--mod" as string]: m.color }}>
                    <span className="mod-art">{m.pic}</span>
                    <span className="mod-body">
                      <span className="kicker">
                        {MODULES.indexOf(m) + 1} · {m.topic}
                      </span>
                      <strong>{m.title}</strong>
                      <span className="mod-blurb">{m.blurb}</span>
                      <span className="mod-foot">
                        <span className="mod-host">with {m.host}</span>
                        {p && p.total > 0 ? (
                          <span className="mod-bar" aria-label={`${p.done} of ${p.total} steps done`}>
                            <i style={{ width: `${Math.max(pct, p.done ? 8 : 0)}%` }} />
                            <b>
                              {p.done}/{p.total}
                            </b>
                          </span>
                        ) : (
                          <span className="mod-new">New</span>
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}

        <section className="color-ladder sticker">
          <h2>One color code, everywhere</h2>
          <p className="hub-note">A color always means the same place, in every module.</p>
          <div className="ladder">
            {[3, 2, 1, 0, -1, -2].map((pl) => (
              <div key={pl} className="ladder-row">
                <i style={{ background: PLACES[pl].color }} />
                <strong>{PLACES[pl].short}</strong>
                <span>
                  {PLACES[pl].colorName} {PLACES[pl].name}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="hub-adults sticker">
          <h2>For grown-ups</h2>
          <p>
            Each module teaches one visual method, in small steps, with the reason it works. Nothing is timed against the clock. A lesson is
            mastered by solving every problem with no help; rushing through wrong answers sends the student back to the idea. Progress is saved
            in this browser only.
          </p>
          <button className="ghost-btn" onClick={() => onOpen("teachers")}>
            Teacher page: standards and activity
          </button>
        </section>
      </main>
    </div>
  );
}
