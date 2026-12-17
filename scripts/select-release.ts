import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export interface ReleaseRef {
  ref: string;
  timestamp: number;
  sha: string;
}

export function selectLatestBeta(refs: ReleaseRef[]): ReleaseRef | null {
  return refs.filter((item) => item.ref.startsWith("refs/remotes/origin/beta/"))
    .sort((a, b) => b.timestamp - a.timestamp || a.ref.localeCompare(b.ref, "en"))[0] ?? null;
}

function git(...args: string[]) {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const stable = git("rev-parse", "refs/remotes/origin/main");
  const refs = git("for-each-ref", "--format=%(refname)%09%(committerdate:unix)%09%(objectname)", "refs/remotes/origin/beta/")
    .split("\n").filter(Boolean).map((line) => {
      const [ref, timestamp, sha] = line.split("\t");
      if (!ref || !timestamp || !sha || !/^[a-f0-9]{40}$/.test(sha)) throw new Error("Invalid release ref");
      return { ref, timestamp: Number(timestamp), sha };
    });
  const beta = selectLatestBeta(refs);
  const output = `stable_sha=${stable}\nbeta_sha=${beta?.sha ?? stable}\nbeta_ref=${beta?.ref ?? "refs/remotes/origin/main"}\n`;
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, output);
  else process.stdout.write(output);
}
