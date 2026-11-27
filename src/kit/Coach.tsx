import type { ReactNode } from "react";
import { LEO_PIC } from "../shared/LazyLeo";
export type Host = "Leo" | "Louie" | "Lāilakh";
export type Mood = "talk" | "cheer" | "think" | "oops" | "nap";

const LOUIE = { src: "images/louie.webp", alt: "Easy Louie, a sleepy kid in a yellow hoodie holding colorful markers" };
const LAILAKH = { src: "images/lailakh.webp", alt: "Lāilakh, a girl with two braids and a star jacket, shading her eyes to look ahead, a spyglass in her hand" };

/** The module's host with a speech bubble. Same layout for both characters. */
export function Coach({
  host,
  mood = "talk",
  say,
  note,
  compact = false,
}: {
  host: Host;
  mood?: Mood;
  say: ReactNode;
  /** A second, smaller line: a hint after a miss, or praise. */
  note?: { tone: "ok" | "oops"; text: string } | null;
  compact?: boolean;
}) {
  return (
    <div className={`coach ${compact ? "compact" : ""}`}>
      <div className={`louie-badge mood-${mood}`}>
        <img {...(host === "Louie" ? LOUIE : host === "Lāilakh" ? LAILAKH : mood === "nap" ? LEO_PIC.yawn : LEO_PIC.lean)} />
        {mood === "cheer" && <span className="mood-pop star">★</span>}
        {mood === "nap" && <span className="mood-pop zzz">zz</span>}
        {mood === "oops" && <span className="mood-pop q">?</span>}
        {mood === "think" && <span className="mood-pop think">…</span>}
      </div>
      <div className="bubble" role="status">
        {note && <p className={note.tone === "ok" ? "note-ok" : "note-oops"}>{note.text}</p>}
        <p>{say}</p>
      </div>
    </div>
  );
}
