import { useState } from "react";
import { Avatar, ITEMS, SLOTS, itemById, type Item, type Slot } from "../shared/avatar";
import { playTone } from "../shared/sound";
import { STICKERS, STICKER_SETS, stickerById } from "../shared/stickers";
import { shared, useShared, type Look } from "../shared/store";

/** The player's own page: dress the avatar with stars, and look through the sticker book. */
export default function Me({ onHome }: { onHome: () => void }) {
  const sh = useShared();
  const [tab, setTab] = useState<"avatar" | "stickers">("avatar");
  const [slot, setSlot] = useState<Slot>("hair");
  /** an item being tried on that is not owned yet */
  const [trying, setTrying] = useState<Item | null>(null);
  const wallet = shared.wallet();
  const has = (i: Item) => i.cost === 0 || sh.owned.includes(i.id);
  const look: Look = trying ? { ...sh.look, [trying.slot]: trying.id } : sh.look;

  const tap = (i: Item) => {
    playTone("pop");
    if (has(i)) {
      setTrying(null);
      shared.wear({ [i.slot]: i.id });
    } else setTrying(i);
  };
  const buy = () => {
    if (!trying) return;
    if (shared.buy(trying.id, trying.cost)) {
      playTone("win");
      shared.wear({ [trying.slot]: trying.id });
      setTrying(null);
    } else playTone("no");
  };

  const pins = sh.pins.map(stickerById).filter((x) => !!x);

  return (
    <div className="ez">
      <header className="topbar">
        <button className="home-link" onClick={onHome} aria-label="Back to all math">
          ← <span>All math</span>
        </button>
        <span className="brand">My stuff</span>
        <nav>
          <button className={tab === "avatar" ? "on" : ""} onClick={() => setTab("avatar")}>
            Avatar
          </button>
          <button className={tab === "stickers" ? "on" : ""} onClick={() => setTab("stickers")}>
            Stickers
          </button>
        </nav>
        <div className="top-meta">
          <span className="stars" title="Stars you can spend">
            {wallet} ★
          </span>
        </div>
      </header>
      <main>
        <div className="me-grid">
          <section className="me-card sticker">
            <div className="me-face">
              <Avatar look={look} />
              {pins.map((p, i) => (
                <span key={p.id} className={`stk pin pin-${i} ${p.shiny ? "shiny" : ""}`} title={p.name}>
                  <i>{p.art}</i>
                </span>
              ))}
            </div>
            <h1>{sh.name || "Friend"}</h1>
            <p className="me-wallet">
              <b>{wallet} ★</b> to spend
            </p>
            <p className="hub-note">
              Stars come from doing problems. {sh.stickers.length} of {STICKERS.length} stickers found.
            </p>
            {trying && (
              <div className="me-buy">
                <p>
                  <b>{trying.name}</b> costs {trying.cost} ★
                </p>
                {wallet >= trying.cost ? (
                  <button className="go-btn" onClick={buy}>
                    Buy it
                  </button>
                ) : (
                  <p className="me-short">You need {trying.cost - wallet} more ★. Do a lesson to earn them.</p>
                )}
                <button className="text-btn" onClick={() => setTrying(null)}>
                  Take it off
                </button>
              </div>
            )}
          </section>

          {tab === "avatar" && (
            <section className="me-shop sticker">
              <div className="slot-tabs" role="tablist">
                {SLOTS.map((s) => (
                  <button key={s.slot} role="tab" aria-selected={slot === s.slot} className={slot === s.slot ? "on" : ""} onClick={() => setSlot(s.slot)}>
                    {s.title}
                  </button>
                ))}
              </div>
              <div className="item-grid">
                {ITEMS.filter((i) => i.slot === slot).map((i) => {
                  const mine = has(i);
                  const worn = sh.look[i.slot] === i.id;
                  return (
                    <button
                      key={i.id}
                      className={`item ${worn ? "worn" : ""} ${trying?.id === i.id ? "trying" : ""} ${mine ? "" : "locked"}`}
                      onClick={() => tap(i)}
                      aria-label={`${i.name}${mine ? (worn ? ", wearing" : "") : `, costs ${i.cost} stars`}`}
                    >
                      <span className="item-pic">
                        <Avatar look={{ ...sh.look, [i.slot]: i.id }} label="" />
                      </span>
                      <span className="item-name">{i.name}</span>
                      <span className="item-cost">{worn ? "Wearing" : mine ? "Yours" : `${i.cost} ★`}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {tab === "stickers" && (
            <section className="me-shop sticker">
              <p className="hub-note">Finish a lesson to find a sticker. Master a lesson to win a shiny one. Tap a sticker to pin it to your picture (three at most).</p>
              {STICKER_SETS.map((set) => {
                const all = STICKERS.filter((s) => s.set === set.id);
                const got = all.filter((s) => sh.stickers.includes(s.id)).length;
                return (
                  <div key={set.id} className="stk-set">
                    <h2>
                      {set.title}
                      <em>
                        {" "}
                        · {got} of {all.length} · {set.note}
                      </em>
                    </h2>
                    <div className="stk-grid">
                      {all.map((s) => {
                        const mine = sh.stickers.includes(s.id);
                        const pinned = sh.pins.includes(s.id);
                        return mine ? (
                          <button
                            key={s.id}
                            className={`stk ${s.shiny ? "shiny" : ""} ${pinned ? "pinned" : ""}`}
                            onClick={() => {
                              playTone("pop");
                              shared.pin(s.id);
                            }}
                            aria-label={`${s.name}${pinned ? ", pinned" : ""}`}
                            aria-pressed={pinned}
                          >
                            <i>{s.art}</i>
                            <b>{s.name}</b>
                          </button>
                        ) : (
                          <span key={s.id} className="stk missing" aria-label="A sticker you have not found yet">
                            <i>?</i>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export { itemById };
