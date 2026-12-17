import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { eligiblePullRequest } from "./dependabot-eligibility.mjs";

const repo = process.env.GH_REPO;
if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error("Invalid repository");
const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
function gh(args) {
  return execFileSync("gh", args, { encoding: "utf8", maxBuffer: 20_000_000 }).trim();
}
function api(path, paginate = false) {
  return JSON.parse(gh(["api", path, ...(paginate ? ["--paginate", "--slurp"] : [])]));
}
let number;
let sha;
if (process.env.GITHUB_EVENT_NAME === "workflow_run") {
  const run = event.workflow_run;
  if (run?.event !== "pull_request" || run?.conclusion !== "success" || run?.head_repository?.full_name !== repo) process.exit(0);
  sha = run.head_sha;
  if (!/^[a-f0-9]{40}$/.test(sha ?? "")) throw new Error("Invalid head SHA");
  const matches = api(`repos/${repo}/commits/${sha}/pulls`).filter(pr =>
    pr.state === "open" && pr.user?.login === "dependabot[bot]" && pr.head?.sha === sha &&
    pr.head?.repo?.full_name === repo && pr.base?.ref === "beta/next");
  if (matches.length !== 1) { console.log("No matching Dependabot PR."); process.exit(0); }
  number = matches[0].number;
} else if (process.env.GITHUB_EVENT_NAME === "workflow_dispatch") {
  number = Number(event.inputs?.pr_number);
  if (!Number.isSafeInteger(number) || number < 1) throw new Error("Invalid PR number");
  sha = api(`repos/${repo}/pulls/${number}`).head.sha;
} else throw new Error("Unsupported event");
if (!/^[a-f0-9]{40}$/.test(sha ?? "")) throw new Error("Invalid head SHA");
const pr = api(`repos/${repo}/pulls/${number}`);
const commits = api(`repos/${repo}/pulls/${number}/commits?per_page=100`, true).flat();
const files = api(`repos/${repo}/pulls/${number}/files?per_page=100`, true).flat();
if (!eligiblePullRequest(pr, commits, files, repo, sha)) {
  console.log("Manual review required.");
  process.exit(0);
}
const runs = api(`repos/${repo}/actions/workflows/quality.yml/runs?event=pull_request&head_sha=${sha}&per_page=100`).workflow_runs
  .filter(run => run.head_sha === sha && run.event === "pull_request")
  .sort((a, b) => b.id - a.id);
if (!runs.length || runs[0].status !== "completed" || runs[0].conclusion !== "success") {
  console.log("Quality workflow has not passed for this revision.");
  process.exit(0);
}
const mergeState = gh(["pr", "view", String(number), "--json", "mergeStateStatus", "--jq", ".mergeStateStatus"]);
if (mergeState !== "CLEAN") {
  console.log(`Merge state is ${mergeState}; waiting for an up-to-date, verified revision.`);
  process.exit(0);
}
gh(["pr", "merge", String(number), "--squash", "--match-head-commit", sha]);
// Token-triggered merges do not trigger push workflows.
gh(["workflow", "run", "quality.yml", "--ref", "beta/next"]);
console.log(`Merged verified Dependabot PR #${number} and dispatched Pages.`);
