export type LeoMood = "idle" | "happy" | "thinking" | "celebrate" | "sleepy";

/**
 * Leo, painted in the same storybook style as Louie.
 * One picture; the mood shows as a little badge and a gentle movement.
 * `size` is the width in pixels (the picture is 2 wide by 3 tall).
 */
export default function LazyLeo({ mood = "idle", size = 140 }: { mood?: LeoMood; size?: number }) {
  return (
    <div className={`leo-pic leo-${mood}`} style={{ width: size }}>
      <img src="images/leo.webp" alt="Lazy Leo, a sleepy kid in an orange hoodie hugging a giant pencil" />
      {mood === "celebrate" && <span className="leo-pop star">★</span>}
      {mood === "sleepy" && <span className="leo-pop zzz">zz</span>}
      {mood === "thinking" && <span className="leo-pop">…</span>}
    </div>
  );
}
