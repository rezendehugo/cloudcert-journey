import test from "node:test";
import assert from "node:assert/strict";
import { shouldSuggestExam } from "../src/simulation-readiness.ts";
import { timerForAttempt } from "../src/focus-timer.ts";

test("the scheduling suggestion starts at 65 percent for simulations only", () => {
  assert.equal(shouldSuggestExam("simulation", 65), true);
  assert.equal(shouldSuggestExam("simulation", 64), false);
  assert.equal(shouldSuggestExam("practice", 90), false);
});
test("starting a simulation resets an active or paused timer with its selected preset", () => {
  const state = { preset: 50 as const, phase: "break" as const, remaining: 42, endsAt: 9000 };
  assert.deepEqual(timerForAttempt(state, "simulation", true, 1000), { preset: 50, phase: "focus", remaining: 3000, endsAt: null });
  assert.deepEqual(timerForAttempt({ ...state, endsAt: null }, "simulation", true, 1000), { preset: 50, phase: "focus", remaining: 3000, endsAt: null });
  assert.equal(timerForAttempt(state, "practice", false, 1000), state);
});
