import test from "node:test";
import assert from "node:assert/strict";
import type { Question } from "../shared/types.ts";
import { createStudyService, type StudyStore, type StoredAttempt } from "../shared/study-service.ts";

class MemoryStore implements StudyStore {
  records = new Map<string, StoredAttempt>();
  async all() { return structuredClone([...this.records.values()]); }
  async put(record: StoredAttempt) { this.records.set(record.id, structuredClone(record)); }
  async update(id: string, change: (record: StoredAttempt) => StoredAttempt) {
    const record = this.records.get(id);
    if (!record) throw new Error("Attempt not found");
    const next = change(structuredClone(record));
    this.records.set(id, structuredClone(next));
    return structuredClone(next);
  }
  async clear() { this.records.clear(); }
}

const bank: Question[] = Array.from({ length: 12 }, (_, i) => ({
  id: `q${i}`, certificationId: "aif-c01", packId: "test", domainId: 1,
  objective: "1.1", type: "multiple_choice", difficulty: "application", stem: `Question ${i}`,
  options: [{ id: "a", text: "A" }, { id: "b", text: "B" }],
  correctAnswer: ["a"], explanation: "Because A", distractorExplanations: { b: "Incorrect" },
  sources: ["https://example.com"], verifiedAt: "2026-01-01",
}));

test("practice persists answers, notes and feedback and scores on submission", async () => {
  const store = new MemoryStore();
  const service = createStudyService(store, bank);
  const attempt = await service.startAttempt({ mode: "practice", certificationId: "aif-c01", domainIds: [1], questionCount: 10 });
  const id = attempt.questions[0]!.id;
  assert.equal(attempt.questions[0]!.feedback, undefined);
  await service.saveResponse(attempt.id, { questionId: id, response: ["a"], flagged: true });
  await service.saveNote(attempt.id, id, "Review this");
  const checked = await service.checkAnswer(attempt.id, id);
  assert.equal(checked.questions[0]!.feedback?.correct, true);
  const reopened = createStudyService(store, bank);
  assert.equal((await reopened.bootstrap()).activeAttempt?.questions[0]?.note, "Review this");
  const result = await reopened.submit(attempt.id);
  assert.equal(result.score, 1);
  assert.equal(result.scoredTotal, 10);
  assert.equal(result.percentage, 10);
  assert.equal(result.questions[0]!.flagged, true);
  assert.equal((await reopened.bootstrap()).recentResults.length, 1);
  await reopened.clearGuestData();
  assert.equal((await reopened.bootstrap()).recentResults.length, 0);
});

test("timed practice expires on reload and rejects further answers", async () => {
  let now = 1_800_000_000_000;
  const store = new MemoryStore();
  const service = createStudyService(store, bank, () => now);
  const attempt = await service.startAttempt({ mode: "practice", certificationId: "aif-c01", domainIds: [1], questionCount: 10, timed: true, durationMinutes: 1 });
  now += 60_000;
  assert.equal((await service.getAttempt(attempt.id)).status, "expired");
  await assert.rejects(service.saveResponse(attempt.id, { questionId: attempt.questions[0]!.id, response: ["a"] }));
  assert.equal((await service.getResult(attempt.id)).elapsedSeconds, 60);
});

test("study reports include notes by default and can omit them in both languages", async () => {
  const { buildAiStudyBrief } = await import("../src/resultExport.ts");
  const service = createStudyService(new MemoryStore(), bank);
  const attempt = await service.startAttempt({ mode: "practice", certificationId: "aif-c01", domainIds: [1], questionCount: 10 });
  await service.saveNote(attempt.id, attempt.questions[0]!.id, "Private review note");
  const result = await service.submit(attempt.id);
  for (const locale of ["en", "pt-BR"] as const) {
    assert.match(buildAiStudyBrief(result, locale), /Private review note/);
    assert.doesNotMatch(buildAiStudyBrief(result, locale, { includeNotes: false }), /Private review note/);
  }
});
