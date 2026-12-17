import test from "node:test";
import assert from "node:assert/strict";
import { selectLatestBeta } from "../scripts/select-release.ts";

test("selects the newest beta branch by commit time with a deterministic tie break", () => {
  assert.equal(selectLatestBeta([
    { ref: "refs/remotes/origin/main", timestamp: 999, sha: "main" },
    { ref: "refs/remotes/origin/beta/older", timestamp: 1, sha: "old" },
    { ref: "refs/remotes/origin/beta/z", timestamp: 2, sha: "z" },
    { ref: "refs/remotes/origin/beta/a", timestamp: 2, sha: "a" },
  ])?.sha, "a");
  assert.equal(selectLatestBeta([]), null);
  assert.equal(selectLatestBeta([{ ref: "refs/remotes/origin/betamax/a", timestamp: 1, sha: "x" }]), null);
});
