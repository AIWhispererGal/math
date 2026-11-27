let ctx: AudioContext | null = null;

function ac() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

export function playTone(kind: "pop" | "ok" | "no" | "win" | "trade", enabled: boolean) {
  if (!enabled) return;
  const audio = ac();
  if (!audio) return;
  if (audio.state === "suspended") void audio.resume();
  const now = audio.currentTime;
  const tone = (freq: number, start: number, dur: number, type: OscillatorType, vol: number) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now + start);
    g.gain.setValueAtTime(vol, now + start);
    g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    o.connect(g);
    g.connect(audio.destination);
    o.start(now + start);
    o.stop(now + start + dur + 0.02);
  };
  if (kind === "pop") tone(540, 0, 0.1, "sine", 0.06);
  if (kind === "ok") {
    tone(523, 0, 0.12, "triangle", 0.07);
    tone(659, 0.08, 0.16, "triangle", 0.06);
  }
  if (kind === "no") tone(196, 0, 0.18, "sine", 0.05);
  if (kind === "trade") {
    tone(440, 0, 0.08, "sine", 0.05);
    tone(660, 0.07, 0.12, "sine", 0.05);
  }
  if (kind === "win") {
    tone(523, 0, 0.14, "triangle", 0.07);
    tone(659, 0.12, 0.14, "triangle", 0.07);
    tone(784, 0.24, 0.22, "triangle", 0.07);
  }
}
