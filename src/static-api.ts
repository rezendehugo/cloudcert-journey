import { answersEqual } from "../shared/scoring.ts";
import { shuffleChoiceOptions } from "../shared/selection.ts";
import { enrollReview, type ReviewCard, type ReviewItem } from "../shared/review.ts";
import type { CertificationId, Question, QuestionFeedback } from "../shared/types.ts";
import { createStudyService } from "../shared/study-service.ts";
import { staticQuestions } from "../shared/static-bank.ts";
import { PUBLIC_CONTENT } from "../server/public-content.ts";
import { indexedStudyStore } from "./study-store.ts";
import { clearNoteDrafts, forgetNoteDraft, noteDrafts } from "./note-recovery.ts";

const deploymentPath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
const store = indexedStudyStore(`cloud-certification-lab:${deploymentPath}:v1`);
const service = createStudyService(
  store,
  staticQuestions,
  Date.now,
  PUBLIC_CONTENT,
);

const questionBank = new Map(staticQuestions.map((question) => [`${question.certificationId}:${question.id}`, question]));

export const staticApi = {
  ...service,
  async listReviews(certificationId: CertificationId): Promise<ReviewCard[]> {
    return (await store.allReviews()).filter((card) => card.certificationId === certificationId && questionBank.has(card.key))
      .sort((a, b) => a.dueAt - b.dueAt || a.key.localeCompare(b.key));
  },
  async reviewExportQuestions(certificationId: CertificationId) {
    const cards = await staticApi.listReviews(certificationId);
    return cards.map((card, index) => {
      const { correctAnswer, distractorExplanations, ...question } = questionBank.get(card.key)!;
      return { ...question, position: index + 1, response: null, confidence: null, flagged: false,
        feedback: { correct: false, correctAnswer, explanation: question.explanation, distractorExplanations } };
    });
  },
  async reviewBatch(certificationId: CertificationId): Promise<ReviewItem[]> {
    const cards = await staticApi.listReviews(certificationId);
    return cards.filter((card) => card.dueAt <= Date.now()).slice(0, 10).map((card, index) => {
      const { correctAnswer: _answer, distractorExplanations: _distractors, ...question } = shuffleChoiceOptions(questionBank.get(card.key)!);
      return { ...card, question: { ...question, position: index + 1, response: null, confidence: null, flagged: false } };
    });
  },
  async addReview(certificationId: CertificationId, questionId: string) {
    const card = enrollReview(certificationId, questionId, Date.now());
    if (!questionBank.has(card.key)) return false;
    await store.addReview(card);
    return true;
  },
  async gradeReview(card: ReviewCard, response: Question["correctAnswer"]): Promise<{ dueAt: number; feedback: QuestionFeedback }> {
    const question = questionBank.get(card.key);
    if (!question) throw new Error("This question is no longer available.");
    const correct = answersEqual(question, response);
    const next = await store.gradeReview(card, correct, Date.now());
    return { dueAt: next.dueAt, feedback: { correct, correctAnswer: question.correctAnswer,
      explanation: question.explanation, distractorExplanations: question.distractorExplanations } };
  },
  async bootstrap() {
    for (const draft of noteDrafts()) {
      try {
        const attempt = await service.getAttempt(draft.attemptId);
        if (attempt.status === "submitted") {
          forgetNoteDraft(draft.attemptId, draft.questionId, draft.note);
          continue;
        }
        await service.saveNote(draft.attemptId, draft.questionId, draft.note);
        forgetNoteDraft(draft.attemptId, draft.questionId, draft.note);
      } catch {
        // Keep the draft available for a later recovery attempt.
      }
    }
    return service.bootstrap();
  },
  async saveNote(id: string, questionId: string, note: string) {
    const result = await service.saveNote(id, questionId, note);
    forgetNoteDraft(id, questionId, note);
    return result;
  },
  async clearGuestData() {
    const result = await service.clearGuestData();
    clearNoteDrafts();
    return result;
  },
};
