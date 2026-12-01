import { pick, randInt } from "./random";
import type { Level, StopwatchTask } from "./types";

export const relayTeams = ["Team Fuchs", "Team Luchs"] as const;
export type RaceResult = "fuchs" | "luchs" | "gleich";
export const raceLabels: Record<RaceResult, string> = {
  fuchs: relayTeams[0], luchs: relayTeams[1], gleich: "Beide gleich schnell",
};

export function fasterTeam(durations: number[]): RaceResult {
  if (durations[0] === durations[1]) return "gleich";
  return durations[0] < durations[1] ? "fuchs" : "luchs";
}

export function clockReading(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Either whole seconds or the usual minutes:seconds notation on a stopwatch. */
export function readDuration(value: string) {
  const text = value.trim();
  if (/^\d+$/.test(text)) return Number(text);
  const match = /^(\d+):([0-5]\d)$/.exec(text);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function stopwatch(level: Level): Omit<StopwatchTask, "id" | "level" | "skillId"> {
  const unit = level <= 2 ? 5 : 1;
  const sampled = level <= 2 ? pick([35, 40, 45, 50, 55]) : randInt(61, 40 + level * 20);
  const base = sampled % 60 === 0 ? sampled + 1 : sampled;
  const gap = randInt(1, level <= 2 ? 2 : 8) * unit;
  const times = [base, base + pick([-gap, 0, gap])];
  const runs = times.map(duration => {
    // At least the base runner must cross a minute with a smaller seconds reading at the finish.
    const minSeconds = Math.max(unit, 60 - duration % 60);
    const splitSeconds = minSeconds === 60 ? 45 : randInt(Math.ceil(minSeconds / unit), Math.floor(59 / unit)) * unit;
    const split = randInt(level <= 2 ? 0 : 1, level) * 60 + splitSeconds;
    return { split, finish: split + duration };
  });
  const changed = randInt(0, 1);
  const other = times[1 - changed];
  const candidates = [other - gap, other, other + gap, times[changed] + 2 * gap];
  const corrected = pick(candidates.filter(value => value > 0 && value !== times[changed]));
  return {
    format: "stopwatch", runs, changed, correctedFinish: runs[changed].split + corrected,
    question: "Welches Team lÃ¤uft die zweite Strecke schneller?",
    hint: "Die Uhr lÃ¤uft beim Wechsel weiter. ZÃ¤hle vom Wechsel erst bis zur nÃ¤chsten vollen Minute und dann bis ins Ziel.",
    solution: `Zuerst dauern die zweiten Strecken ${times[0]} und ${times[1]} Sekunden. Auf dem richtigen Zettel braucht ${relayTeams[changed]} fÃ¼r diese Strecke ${corrected} Sekunden.`,
  };
}
