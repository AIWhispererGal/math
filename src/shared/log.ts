/**
 * A plain record of what was worked on, kept on this device.
 * One entry per run of a lesson. Grown-ups can read it on the teacher page.
 * It holds no names: only which lesson, when, how long and how it went.
 */
export type RunLog = {
  /** module id and lesson id */
  m: string;
  l: string;
  /** when the run started (ms since 1970) and how many seconds it took */
  at: number;
  secs: number;
  problems: number;
  /** problems solved with no wrong try */
  clean: number;
  /** wrong tries, in total */
  wrong: number;
  /** times the answer had to be shown */
  shown: number;
  /** wrong tries that came too fast to have been thought about */
  fast: number;
  /** times the player was sent back to the idea for guessing */
  sentBack: number;
  stars: number;
  /** false when the run was left before the end */
  finished: boolean;
};

const KEY = "easy-way-log-v1";
const KEEP = 400;

export function readLog(): RunLog[] {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(a) ? (a as RunLog[]) : [];
  } catch {
    return [];
  }
}

/** Add a run, or replace the entry for the same run (same lesson and start time). */
export function writeRun(run: RunLog) {
  try {
    const all = readLog().filter((r) => !(r.m === run.m && r.l === run.l && r.at === run.at));
    all.push(run);
    localStorage.setItem(KEY, JSON.stringify(all.slice(-KEEP)));
  } catch {
    /* storage is optional */
  }
}

export function clearLog() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage is optional */
  }
}

/** How a run reads to a grown-up, in one word or two. */
export function verdict(r: RunLog): "Mastered" | "Done" | "Needed help" | "Guessing" | "Left early" {
  if (!r.finished) return r.sentBack > 0 || r.fast >= 3 ? "Guessing" : "Left early";
  if (r.sentBack > 0 || r.fast >= 3) return "Guessing";
  if (r.stars >= 3) return "Mastered";
  if (r.shown > 0 || r.wrong > r.problems) return "Needed help";
  return "Done";
}
