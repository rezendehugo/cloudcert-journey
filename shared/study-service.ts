import { CERTIFICATIONS, READINESS_PERCENT, certificationById } from "./constants.ts";
import { learnerCertifications, learnerContent, learnerPresentation } from "./learner-bootstrap.ts";
import { RequestError } from "./request-error.ts";
import { answersEqual, readinessFor } from "./scoring.ts";
import { selectQuestions, shuffleChoiceOptions } from "./selection.ts";
import { validateSaveResponse, validateStartAttempt } from "./validation.ts";
import type { Attempt, AttemptResult, ContentSection, Question, QuestionFeedback, SafeQuestion, SaveResponseInput, StartAttemptInput } from "./types.ts";

export interface StoredQuestion {
  question: Question;
  scored: boolean;
  response: Question["correctAnswer"] | null;
  confidence: SafeQuestion["confidence"];
  flagged: boolean;
  checked: boolean;
  note: string;
}
export interface StoredAttempt extends Omit<Attempt, "questions"> {
  questions: StoredQuestion[];
}
/** Updates must read and write the record in one transaction. */
export interface StudyStore {
  all(): Promise<StoredAttempt[]>;
  put(record: StoredAttempt): Promise<void>;
  update(id: string, change: (record: StoredAttempt) => StoredAttempt): Promise<StoredAttempt>;
  clear(): Promise<void>;
}

function feedback(question: Question, response: StoredQuestion["response"]): QuestionFeedback {
  return { correct: answersEqual(question, response), correctAnswer: question.correctAnswer,
    explanation: question.explanation, distractorExplanations: question.distractorExplanations };
}
function safe(item: StoredQuestion, index: number): SafeQuestion {
  const { correctAnswer: _answer, distractorExplanations: _distractors, ...question } = item.question;
  return { ...question, position: index + 1, response: item.response, confidence: item.confidence,
    flagged: item.flagged, checked: item.checked, note: item.note,
    feedback: item.checked ? feedback(item.question, item.response) : undefined };
}
function present(record: StoredAttempt): Attempt {
  return { ...record, questions: record.questions.map(safe) };
}
function result(record: StoredAttempt): AttemptResult {
  if (record.status === "active") throw new RequestError("Submit the attempt first");
  const questions = record.questions.map((item, index) => ({
    ...safe(item, index), feedback: feedback(item.question, item.response), scored: item.scored,
  }));
  const scored = questions.filter((item) => item.scored);
  const score = scored.filter((item) => item.feedback.correct).length;
  const percentage = scored.length ? Math.round(score / scored.length * 100) : 0;
  const certification = certificationById(record.certificationId);
  const domainScores = certification.domains.flatMap((domain) => {
    const items = scored.filter((item) => item.domainId === domain.id);
    if (!items.length) return [];
    const correct = items.filter((item) => item.feedback.correct).length;
    return [{ domainId: domain.id, correct, total: items.length, percentage: Math.round(correct / items.length * 100) }];
  });
  const recommendations = domainScores.filter((domain) => domain.percentage < READINESS_PERCENT)
    .sort((a, b) => a.percentage - b.percentage).slice(0, 3)
    .map((domain) => `Review ${certification.domains.find((item) => item.id === domain.domainId)?.title ?? "this study topic"}`);
  return { attemptId: record.id, certificationId: record.certificationId, mode: record.mode,
    score, scoredTotal: scored.length, percentage, unanswered: questions.filter((item) => item.response === null).length,
    elapsedSeconds: Math.max(0, Math.round((Date.parse(record.submittedAt ?? record.startedAt) - Date.parse(record.startedAt)) / 1000)),
    readiness: readinessFor(percentage), domainScores,
    recommendations: recommendations.length ? recommendations : ["Maintain mixed retrieval practice across all domains"], questions };
}

export function createStudyService(store: StudyStore, bank: Question[], now: () => number = Date.now, content: ContentSection[] = []) {
  function expire(record: StoredAttempt): StoredAttempt {
    if (record.status === "active" && record.deadlineAt && Date.parse(record.deadlineAt) <= now()) {
      return { ...record, status: "expired", submittedAt: new Date(now()).toISOString() };
    }
    return record;
  }
  async function read(id: string) {
    return store.update(id, expire);
  }
  function question(record: StoredAttempt, id: string) {
    const item = record.questions.find((entry) => entry.question.id === id);
    if (!item) throw new RequestError("Question is not part of this attempt");
    return item;
  }
  function active(record: StoredAttempt) {
    if (record.status !== "active") throw new RequestError("Attempt is no longer active");
  }
  return {
    async bootstrap() {
      const records = await store.all();
      const current = await Promise.all(records.map((record) => record.status === "active" ? read(record.id) : record));
      const activeAttempt = current.filter((record) => record.status === "active")
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
      const recentResults = current.filter((record) => record.status !== "active")
        .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? "")).slice(0, 8).map(result);
      const banks = Object.fromEntries(CERTIFICATIONS.map((certification) => {
        const scoped = bank.filter((item) => item.certificationId === certification.id);
        return [certification.id, { total: scoped.length, domains: certification.domains.map((domain) => ({
          domainId: domain.id, count: scoped.filter((item) => item.domainId === domain.id).length,
        })) }];
      })) as Record<(typeof CERTIFICATIONS)[number]["id"], { total: number; domains: Array<{ domainId: number; count: number }> }>;
      return learnerPresentation({ certifications: learnerCertifications(CERTIFICATIONS), content: learnerContent(content),
        banks, activeAttempt: activeAttempt ? present(activeAttempt) : null, recentResults });
    },
    async startAttempt(input: StartAttemptInput) {
      const validated = validateStartAttempt(input);
      const history = validated.mode === "simulation" ? await store.all() : [];
      const used = new Set(history.filter((record) => record.mode === "simulation" &&
        record.certificationId === validated.certificationId && record.status !== "active")
        .flatMap((record) => record.questions.map((item) => item.question.id)));
      const selection = selectQuestions(bank, validated, used);
      const time = now();
      const record: StoredAttempt = { id: crypto.randomUUID(), certificationId: validated.certificationId,
        mode: validated.mode, status: "active", questionCount: selection.selected.length,
        durationSeconds: selection.durationSeconds, startedAt: new Date(time).toISOString(),
        deadlineAt: selection.durationSeconds === null ? null : new Date(time + selection.durationSeconds * 1000).toISOString(),
        submittedAt: null, questions: selection.selected.map(({ question, scored }) => ({
          question: shuffleChoiceOptions(question), scored, response: null, confidence: null, flagged: false, checked: false, note: "",
        })) };
      await store.put(record);
      return present(record);
    },
    async getAttempt(id: string) { return present(await read(id)); },
    async saveResponse(id: string, input: SaveResponseInput) {
      const validated = validateSaveResponse(input);
      const record = await store.update(id, (entry) => {
        const next = expire(entry); active(next);
        const item = question(next, validated.questionId);
        item.response = validated.response; item.confidence = validated.confidence ?? null;
        item.flagged = validated.flagged === true; item.checked = false;
        return next;
      });
      return present(record);
    },
    async saveNote(id: string, questionId: string, note: string) {
      if (typeof note !== "string" || note.length > 5000) throw new RequestError("Note must be text of at most 5000 characters");
      await store.update(id, (entry) => {
        const next = expire(entry);
        if (next.status === "submitted") throw new RequestError("Attempt is no longer active");
        question(next, questionId).note = note;
        return next;
      });
      return { ok: true };
    },
    async checkAnswer(id: string, questionId: string) {
      const record = await store.update(id, (entry) => {
        const next = expire(entry);
        if (next.status !== "active" || next.mode !== "practice") throw new RequestError("Immediate feedback is only available in active practice");
        const item = question(next, questionId);
        if (!item.response) throw new RequestError("Answer the question before checking");
        item.checked = true;
        return next;
      });
      return present(record);
    },
    async submit(id: string) {
      const record = await store.update(id, (entry) => {
        const next = expire(entry);
        return next.status === "active" ? { ...next, status: "submitted", submittedAt: new Date(now()).toISOString() } : next;
      });
      return result(record);
    },
    async getResult(id: string) { return result(await read(id)); },
    async clearGuestData() { await store.clear(); return { ok: true as const }; },
  };
}
