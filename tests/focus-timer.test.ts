import assert from "node:assert/strict";
import test from "node:test";
import { createFocusTimer, focusSeconds, toggleFocusTimer, nextFocusPhase } from "../src/focus-timer.ts";

test("the countdown uses elapsed time and can resume after a pause", () => {
  const running = toggleFocusTimer(createFocusTimer(25), 1000);
  assert.equal(focusSeconds(running, 61000), 1440);
  const paused = toggleFocusTimer(running, 61000);
  assert.equal(focusSeconds(paused, 99000), 1440);
  assert.equal(focusSeconds(toggleFocusTimer(paused, 99000), 100000), 1439);
});

test("an expired focus block stays at zero until the break is started", () => {
  const running = toggleFocusTimer(createFocusTimer(25), 0);
  assert.equal(focusSeconds(running, 1600000), 0);
  const rest = nextFocusPhase(running, 1600000);
  assert.equal(rest.phase, "break");
  assert.equal(focusSeconds(rest, 1600000), 300);
});
