import { answersEqual } from "./scoring.ts";
import type { CertificationId, Question, SafeQuestion } from "./types.ts";

const intervals = [1, 3, 7, 14, 30];
const day = 86_400_000;

export interface ReviewCard {
  key: string;
  certificationId: CertificationId;
  questionId: string;
  dueAt: number;
  step: number;
}

export interface ReviewItem extends ReviewCard {
  question: SafeQuestion;
}

export function enrollReview(certificationId: CertificationId, questionId: string, now: number): ReviewCard {
  return { key: `${certificationId}:${questionId}`, certificationId, questionId, dueAt: now, step: -1 };
}

export function nextReview(card: ReviewCard, correct: boolean, now: number): ReviewCard {
  const step = correct ? Math.min(card.step + 1, intervals.length - 1) : -1;
  return { ...card, step, dueAt: now + (intervals[Math.max(0, step)] ?? 1) * day };
}

export function reviewCandidates<T extends {
  question: Pick<Question, "type" | "correctAnswer">;
  response: SafeQuestion["response"];
  confidence: SafeQuestion["confidence"];
}>(items: T[]): T[] {
  return items.filter((item) => item.response !== null &&
    (Array.isArray(item.response) ? item.response.length > 0 : Object.values(item.response).some(Boolean)) &&
    (item.confidence === "low" || !answersEqual(item.question, item.response)));
}
