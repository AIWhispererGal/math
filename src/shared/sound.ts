/**
 * Soft synthesized sound effects (Web Audio). No audio files.
 * One on/off switch for the whole app, kept in the shared store.
 */
import { shared } from "./store";

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
  const audio = ac();
  if (!audio) return;
  const now = audio.currentTime + start;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, now);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + dur * 0.7);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g);
  g.connect(audio.destination);
  o.start(now);
  o.stop(now + dur + 0.02);
}

export type ToneKind = "pop" | "ok" | "no" | "win" | "trade";

/** `enabled` lets a caller pass its own switch; by default the shared one decides. */
export function playTone(kind: ToneKind, enabled: boolean = shared.get().sound) {
  if (!enabled || !shared.get().sound) return;
  if (kind === "pop") tone(320, 0, 0.08, "sine", 0.1, 540);
  if (kind === "ok") {
    tone(523, 0, 0.12, "triangle", 0.07);
    tone(659, 0.08, 0.16, "triangle", 0.06);
  }
  if (kind === "no") tone(220, 0, 0.18, "triangle", 0.12, 140);
  if (kind === "trade") {
    tone(440, 0, 0.08, "sine", 0.05);
    tone(660, 0.07, 0.12, "sine", 0.05);
  }
  if (kind === "win") {
    tone(698, 0, 0.28, "sine", 0.11);
    tone(880, 0.07, 0.28, "sine", 0.11);
    tone(1046, 0.14, 0.3, "sine", 0.11);
  }
}

/** The names the multiplication game uses. */
export const sound = {
  isEnabled: () => shared.get().sound,
  setEnabled: (on: boolean) => shared.setSound(on),
  next: () => playTone("pop"),
  success: () => playTone("win"),
  oops: () => playTone("no"),
};
