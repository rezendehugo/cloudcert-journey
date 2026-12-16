import { pathToFileURL } from "node:url";

export function eligibleForMerge(updateType, maintainerChanges) {
  return maintainerChanges === "false" &&
    ["version-update:semver-patch", "version-update:semver-minor"].includes(updateType);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = eligibleForMerge(process.env.UPDATE_TYPE, process.env.MAINTAINER_CHANGES) ? 0 : 1;
}
