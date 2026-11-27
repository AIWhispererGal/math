export type Mood = "talk" | "cheer" | "yawn" | "think" | "oops" | "nap";

export function Louie({
  mood = "talk",
  say,
  compact = false,
}: {
  mood?: Mood;
  say?: string;
  compact?: boolean;
}) {
  return (
    <div className={`coach ${compact ? "compact" : ""}`}>
      <div className={`louie-badge mood-${mood}`} aria-hidden={false}>
        <img src="images/louie.webp" alt="Easy Louie, a sleepy kid in a yellow hoodie holding colorful markers" />
        {mood === "cheer" && <span className="mood-pop star">★</span>}
        {(mood === "yawn" || mood === "nap") && (
          <span className="mood-pop zzz">
            z<span>z</span>
          </span>
        )}
        {mood === "oops" && <span className="mood-pop q">?</span>}
        {mood === "think" && <span className="mood-pop think">…</span>}
      </div>
      {say ? (
        <div className="bubble" role="status">
          <p>{say}</p>
        </div>
      ) : null}
    </div>
  );
}
