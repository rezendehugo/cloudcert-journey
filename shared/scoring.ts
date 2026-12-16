import type { Question } from "./types.ts";

function sorted(values: string[]): string[] {
  return [...values].sort();
}

export function answersEqual(
  question: Pick<Question, "type" | "correctAnswer">,
  response: Question["correctAnswer"] | null,
): boolean {
  if (response === null) return false;
  if (question.type === "matching") {
    if (Array.isArray(response) || Array.isArray(question.correctAnswer)) return false;
    const expectedEntries = Object.entries(question.correctAnswer).sort();
    const responseEntries = Object.entries(response).sort();
    return JSON.stringify(expectedEntries) === JSON.stringify(responseEntries);
  }
  if (!Array.isArray(response) || !Array.isArray(question.correctAnswer)) return false;
  if (question.type === "ordering") {
    return JSON.stringify(response) === JSON.stringify(question.correctAnswer);
  }
  return JSON.stringify(sorted(response)) === JSON.stringify(sorted(question.correctAnswer));
}

export function readinessFor(percentage: number): "strong" | "developing" | "review" {
  if (percentage >= 80) return "strong";
  if (percentage >= 70) return "developing";
  return "review";
}
