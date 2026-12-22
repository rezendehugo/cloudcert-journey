import { certificationById } from "./constants.ts";
import { RequestError } from "./request-error.ts";
import type { Question, StartAttemptInput } from "./types.ts";

export interface SelectedQuestion { question: Question; scored: boolean }

function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex] as T, copy[index] as T];
  }
  return copy;
}

export function shuffleChoiceOptions(question: Question, random: () => number = Math.random): Question {
  if (question.type !== "multiple_choice" && question.type !== "multiple_response") return question;
  const text = [question.stem, question.explanation, ...question.options.map((option) => option.text), ...Object.values(question.distractorExplanations ?? {})].join(" ");
  if (/\b(?:option|choice|answer)\s+[A-E]\b|\b(?:all|none|both) of the (?:above|below)\b/i.test(text)) return question;
  return { ...question, options: shuffle(question.options, random) };
}

function allocate(total: number, weights: Array<{ id: number; weight: number }>): Map<number, number> {
  const exact = weights.map((item) => ({ ...item, exact: total * item.weight / 100 }));
  const result = new Map(exact.map((item) => [item.id, Math.floor(item.exact)]));
  let remaining = total - [...result.values()].reduce((sum, value) => sum + value, 0);
  for (const item of exact.sort((a, b) => (b.exact % 1) - (a.exact % 1))) {
    if (remaining <= 0) break;
    result.set(item.id, (result.get(item.id) ?? 0) + 1);
    remaining -= 1;
  }
  return result;
}

function preferUnused(questions: Question[], usedIds: Set<string>): Question[] {
  return shuffle(questions).sort((a, b) => Number(usedIds.has(a.id)) - Number(usedIds.has(b.id)));
}

export function interleaveByDomain<T extends { domainId: number }>(items: T[]): T[] {
  const domains = new Map<number, T[]>();
  for (const item of items) {
    const group = domains.get(item.domainId) ?? [];
    group.push(item);
    domains.set(item.domainId, group);
  }
  const ordered: T[] = [];
  for (let index = 0; ordered.length < items.length; index += 1) {
    for (const group of domains.values()) {
      const item = group[index];
      if (item) ordered.push(item);
    }
  }
  return ordered;
}

export function selectQuestions(
  bank: Question[], input: StartAttemptInput, usedSimulationIds: Set<string> = new Set(),
): { selected: SelectedQuestion[]; durationSeconds: number | null } {
  const certification = certificationById(input.certificationId);
  const scoped = bank.filter((question) => question.certificationId === certification.id);
  if (input.mode === "simulation") {
    const appScoredQuestionCount = certification.scoredQuestionCount ?? certification.examQuestionCount;
    const scored = allocate(appScoredQuestionCount, certification.domains);
    const unscoredTotal = certification.examQuestionCount - appScoredQuestionCount;
    const unscored = unscoredTotal % certification.domains.length === 0
      ? new Map(certification.domains.map((domain) => [domain.id, unscoredTotal / certification.domains.length]))
      : allocate(unscoredTotal, certification.domains);
    const selected: SelectedQuestion[] = [];
    for (const domain of certification.domains) {
      const candidates = preferUnused(scoped.filter((q) => q.domainId === domain.id), usedSimulationIds);
      const scoredCount = scored.get(domain.id) ?? 0;
      const required = scoredCount + (unscored.get(domain.id) ?? 0);
      if (candidates.length < required) throw new Error(`Domain ${domain.id} needs at least ${required} questions`);
      candidates.slice(0, scoredCount).forEach((question) => selected.push({ question, scored: true }));
      candidates.slice(scoredCount, required).forEach((question) => selected.push({ question, scored: false }));
    }
    return { selected: shuffle(selected), durationSeconds: certification.examDurationMinutes * 60 };
  }
  const domainIds = new Set(input.domainIds ?? certification.domains.map((domain) => domain.id));
  const candidates = shuffle(scoped.filter((question) => domainIds.has(question.domainId)));
  const count = input.questionCount ?? 10;
  if (candidates.length < count) throw new RequestError(`Only ${candidates.length} questions match this practice selection`);
  return {
    selected: (input.mixed ? interleaveByDomain(candidates) : candidates).slice(0, count).map((question) => ({ question, scored: true })),
    durationSeconds: input.timed ? (input.durationMinutes ?? 30) * 60 : null,
  };
}
