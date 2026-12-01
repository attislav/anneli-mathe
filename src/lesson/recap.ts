import type { Reward } from "@/game/state";
import type { Task } from "@/game/types";

export type LessonExample = {
  task: Task;
  corrected: boolean;
};

/** Ein selbst korrigiertes Beispiel hat Vorrang vor einem sofort gelösten. */
export function rememberExample(previous: LessonExample | undefined, task: Task, corrected: boolean): LessonExample {
  if (previous?.corrected && !corrected) return previous;
  return { task, corrected };
}

export function lessonHighlight(rewards: Reward[], earnedCoins: number): Reward | undefined {
  return rewards.find(r => r.kind === "badge")
    ?? rewards.find(r => r.kind === "piece" && !r.duplicate)
    ?? rewards.find(r => r.kind === "sticker" && !r.duplicate)
    ?? rewards.find(r => r.kind === "page")
    ?? (earnedCoins > 0 ? { kind: "coins", amount: earnedCoins } : undefined);
}
