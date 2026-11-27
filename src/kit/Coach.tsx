import type { ReactNode } from "react";
export type Host = "Leo" | "Louie";
export type Mood = "talk" | "cheer" | "think" | "oops" | "nap";

const PIC: Record<Host, { src: string; alt: string }> = {
  Louie: { src: "images/louie.webp", alt: "Easy Louie, a sleepy kid in a yellow hoodie holding colorful markers" },
  Leo: { src: "images/leo.webp", alt: "Lazy Leo, a sleepy kid in an orange hoodie hugging a giant pencil" },
};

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
        <img src={PIC[host].src} alt={PIC[host].alt} />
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
