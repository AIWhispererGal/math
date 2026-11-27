import type { ReactNode } from "react";
import LazyLeo, { type LeoMood } from "../shared/LazyLeo";

export type Host = "Leo" | "Louie";
export type Mood = "talk" | "cheer" | "think" | "oops" | "nap";

const LEO: Record<Mood, LeoMood> = { talk: "idle", cheer: "celebrate", think: "thinking", oops: "thinking", nap: "sleepy" };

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
      {host === "Louie" ? (
        <div className={`louie-badge mood-${mood === "nap" ? "nap" : mood}`}>
          <img src="images/louie.webp" alt="Easy Louie, a sleepy kid in a yellow hoodie holding colorful markers" />
          {mood === "cheer" && <span className="mood-pop star">★</span>}
          {mood === "nap" && <span className="mood-pop zzz">zz</span>}
          {mood === "oops" && <span className="mood-pop q">?</span>}
          {mood === "think" && <span className="mood-pop think">…</span>}
        </div>
      ) : (
        <div className="leo-badge" role="img" aria-label="Lazy Leo, a sleepy kid in an orange hoodie holding a pencil">
          <LazyLeo mood={LEO[mood]} size={compact ? 70 : 92} />
        </div>
      )}
      <div className="bubble" role="status">
        {note && <p className={note.tone === "ok" ? "note-ok" : "note-oops"}>{note.text}</p>}
        <p>{say}</p>
      </div>
    </div>
  );
}
