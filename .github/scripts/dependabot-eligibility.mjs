export function eligibleForMerge(updateType, maintainerChanges) {
  return maintainerChanges === "false" &&
    ["version-update:semver-patch", "version-update:semver-minor"].includes(updateType);
}

function compatibleCommit(commit) {
  if (commit?.author?.login !== "dependabot[bot]" || !commit?.commit?.verification?.verified) return false;
  const message = commit.commit.message;
  if (typeof message !== "string") return false;
  const block = message.match(/\n---\nupdated-dependencies:\n([\s\S]*?)\n\.\.\./)?.[1];
  if (!block) return false;
  const entries = block.split(/(?=^- dependency-name:)/m).filter(Boolean);
  return entries.length > 0 && entries.every(entry => {
    const types = [...entry.matchAll(/^  update-type: (\S+)$/gm)];
    return entry.startsWith("- dependency-name:") && types.length === 1 && eligibleForMerge(types[0][1], "false");
  });
}

export function eligiblePullRequest(pr, commits, files, repo, sha) {
  if (!pr || pr.state !== "open" || pr.draft || pr.user?.login !== "dependabot[bot]" ||
      pr.base?.ref !== "beta/next" || pr.head?.repo?.full_name !== repo || pr.head?.sha !== sha) return false;
  if (!Array.isArray(commits) || !commits.length || commits.at(-1)?.sha !== sha || !commits.every(compatibleCommit)) return false;
  return Array.isArray(files) && files.length > 0 && files.every(file =>
    file.status === "modified" &&
    (/^package(-lock)?\.json$/.test(file.filename) || /^\.github\/workflows\/[^/]+\.ya?ml$/.test(file.filename)));
}
