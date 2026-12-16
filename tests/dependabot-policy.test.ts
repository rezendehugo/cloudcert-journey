import test from "node:test";
import assert from "node:assert/strict";
import { eligibleForMerge } from "../.github/scripts/dependabot-eligibility.mjs";

test("only verified patch and minor updates are eligible", () => {
  assert.equal(eligibleForMerge("version-update:semver-patch", "false"), true);
  assert.equal(eligibleForMerge("version-update:semver-minor", "false"), true);
  for (const type of ["version-update:semver-major", "", "unknown"]) {
    assert.equal(eligibleForMerge(type, "false"), false);
  }
  assert.equal(eligibleForMerge("version-update:semver-patch", "true"), false);
  assert.equal(eligibleForMerge("version-update:semver-patch", ""), false);
});
