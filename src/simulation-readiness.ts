import type { AttemptMode } from "../shared/types.ts";

export function shouldSuggestExam(mode: AttemptMode, percentage: number) {
  return mode === "simulation" && percentage >= 65;
}
