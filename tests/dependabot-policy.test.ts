import test from "node:test";
import assert from "node:assert/strict";
import { eligibleForMerge, eligiblePullRequest } from "../.github/scripts/dependabot-eligibility.mjs";

test("only verified patch and minor updates are eligible", () => {
  assert.equal(eligibleForMerge("version-update:semver-patch", "false"), true);
  assert.equal(eligibleForMerge("version-update:semver-minor", "false"), true);
  for (const type of ["version-update:semver-major", "", "unknown"]) {
    assert.equal(eligibleForMerge(type, "false"), false);
  }
  assert.equal(eligibleForMerge("version-update:semver-patch", "true"), false);
  assert.equal(eligibleForMerge("version-update:semver-patch", ""), false);
});

test("requires signed bot commits, compatible metadata and dependency-only files", () => {
  const sha = "a".repeat(40);
  const pr = { state: "open", draft: false, user: { login: "dependabot[bot]" },
    base: { ref: "beta/next" }, head: { sha, repo: { full_name: "owner/repo" } }, body: "" };
  const commit = { sha, author: { login: "dependabot[bot]" }, commit: {
    verification: { verified: true },
    message: "Update\n---\nupdated-dependencies:\n- dependency-name: example\n  update-type: version-update:semver-minor\n..."
  } };
  const files = [{ filename: "package-lock.json", status: "modified" }];
  assert.equal(eligiblePullRequest(pr, [commit], files, "owner/repo", sha), true);
  assert.equal(eligiblePullRequest({ ...pr, base: { ref: "main" } }, [commit], files, "owner/repo", sha), false);
  assert.equal(eligiblePullRequest(pr, [{ ...commit, author: { login: "person" } }], files, "owner/repo", sha), false);
  assert.equal(eligiblePullRequest(pr, [{ ...commit, commit: { ...commit.commit, verification: { verified: false } } }], files, "owner/repo", sha), false);
  assert.equal(eligiblePullRequest(pr, [{ ...commit, commit: { ...commit.commit, message: commit.commit.message.replace("minor", "major") } }], files, "owner/repo", sha), false);
  assert.equal(eligiblePullRequest(pr, [commit], [{ filename: "src/App.tsx", status: "modified" }], "owner/repo", sha), false);
  assert.equal(eligiblePullRequest(pr, [commit], files, "owner/repo", "b".repeat(40)), false);
});
