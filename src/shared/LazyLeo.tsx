export type LeoMood = "idle" | "happy" | "thinking" | "celebrate" | "sleepy";

/** Leo's two portraits: leaning on his giant pencil, and mid-yawn for sleepy moments. */
export const LEO_PIC = {
  lean: { src: "images/leo.webp", alt: "Lazy Leo, a sleepy kid in an orange hoodie leaning on a giant pencil" },
  yawn: { src: "images/leo-yawn.webp", alt: "Lazy Leo, a kid in an orange hoodie, stretching with a big yawn" },
};

/**
 * Leo, painted in the same storybook style as Louie.
 * The mood shows as a little badge and a gentle movement; when he is
 * sleepy he gets his yawning portrait.
 * `size` is the width in pixels (the picture is 2 wide by 3 tall).
 */
export default function LazyLeo({ mood = "idle", size = 140 }: { mood?: LeoMood; size?: number }) {
  return (
    <div className={`leo-pic leo-${mood}`} style={{ width: size }}>
      <img {...(mood === "sleepy" ? LEO_PIC.yawn : LEO_PIC.lean)} />
      {mood === "celebrate" && <span className="leo-pop star">★</span>}
      {mood === "sleepy" && <span className="leo-pop zzz">zz</span>}
      {mood === "thinking" && <span className="leo-pop">…</span>}
    </div>
  );
}
