import test from "node:test";
import assert from "node:assert/strict";
import { staticQuestions } from "../shared/static-bank.ts";
import { CERTIFICATIONS } from "../shared/constants.ts";
import { selectQuestions } from "../shared/selection.ts";

test("public question IDs are unique and have source references", () => {
  assert.equal(new Set(staticQuestions.map(q => q.id)).size, staticQuestions.length);
  for (const question of staticQuestions) assert.ok(question.sources.length > 0, question.id);
});

test("every certification supports a complete timed simulation", () => {
  for (const certification of CERTIFICATIONS) {
    const { selected, durationSeconds } = selectQuestions(staticQuestions, {
      mode: "simulation", certificationId: certification.id,
    });
    assert.equal(selected.length, certification.examQuestionCount, certification.id);
    assert.equal(durationSeconds, certification.examDurationMinutes * 60);
    assert.equal(selected.filter(q => q.scored).length, certification.scoredQuestionCount ?? certification.examQuestionCount);
  }
});
