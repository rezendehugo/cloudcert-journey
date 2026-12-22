import assert from "node:assert/strict";
import test from "node:test";
import { nextReview, enrollReview, reviewCandidates } from "../shared/review.ts";

test("correct reviews advance to thirty days and a miss resets to tomorrow", () => {
  const now = 100;
  let card = enrollReview("aib-c01", "q1", now);
  for (const days of [1, 3, 7, 14, 30, 30]) {
    card = nextReview(card, true, now);
    assert.equal(card.dueAt - now, days * 86_400_000);
  }
  assert.equal(nextReview(card, false, now).dueAt - now, 86_400_000);
  assert.equal(enrollReview("aif-c01", "q1", now).key === card.key, false);
});

test("only missed or low-confidence answered questions are enrolled", () => {
  const question = { type: "multiple_choice" as const, correctAnswer: ["a"] };
  assert.deepEqual(reviewCandidates([
    { question, response: ["b"], confidence: "high" },
    { question, response: ["a"], confidence: "low" },
    { question, response: ["a"], confidence: "high" },
    { question, response: null, confidence: "low" },
  ]).map((item) => item.response), [["b"], ["a"]]);
});

test("mixed practice rotates domains and fills from domains with more questions", async () => {
  const { interleaveByDomain } = await import("../shared/selection.ts");
  const items = [{ domainId: 1 }, { domainId: 1 }, { domainId: 2 }, { domainId: 3 }, { domainId: 2 }];
  assert.deepEqual(interleaveByDomain(items).map((item) => item.domainId), [1, 2, 3, 1, 2]);
});
