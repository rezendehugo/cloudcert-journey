import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { join, sep } from "node:path";

const maxFileBytes = 8 * 1024 * 1024;
const patterns = [
  ["AWS access key ID", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ["GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{30,})\b/],
  ["Stripe secret", /\b(?:(?:sk|rk)_(?:live|test)_|whsec_)[A-Za-z0-9_-]{16,}\b/],
  ["OpenAI API key", /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ["PEM private key", /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
];
const credentialNames = new Set([
  "awsaccesskeyid", "awssecretaccesskey", "awssessiontoken",
  "stripesecretkey", "stripewebhooksecret", "supabaseservicerolekey", "supabaseanonkey",
  "openaiapikey", "githubtoken", "ghtoken", "clabtranslationapitoken",
]);
const quotedAssignments = /(?:^|[^\w$])([A-Za-z_]\w*)["']?\]?\s*[:=]\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|\x60((?:\\.|[^\x60\\])*)\x60)/g;
const bareAssignment = /^\s*(?:export\s+)?(["']?)([A-Za-z_]\w*)\1\s*[:=]\s*([^"'\x60\s#;,{}\[\]]+)(?:\s*;)?\s*(?:#.*)?$/;
const quotedMappingKey = /^[ \t]*(?:"(?:\\.|[^"\\])*"|'(?:''|[^'])*')[ \t]*:/;
const placeholder = /^(?:<[^>]*>|\$\{[^}]*\}|\$[A-Z_][A-Z0-9_]*|\$?\{\{.*\}\})$/i;

function git(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    maxBuffer: maxFileBytes,
    stdio: ["ignore", "pipe", "ignore"],
  });
}

function gitPaths(args, cwd) {
  return git(args, cwd).toString("utf8").split("\0").filter(Boolean);
}

function containsCredentialAssignment(line, nextLine) {
  function isCredential(name, value) {
    const normalizedName = name.replaceAll("_", "").toLowerCase();
    const literal = value.trim();
    return credentialNames.has(normalizedName) && literal !== "" && !placeholder.test(literal);
  }

  const operator = line.trimEnd().at(-1);
  const continues = nextLine !== undefined &&
    (operator === "=" || (operator === ":" && !quotedMappingKey.test(nextLine)));
  const source = continues ? `${line}\n${nextLine}` : line;
  for (const match of source.matchAll(quotedAssignments)) {
    if (match.index >= line.length) break;
    const [, name, doubleQuoted, singleQuoted, backtickQuoted] = match;
    if (isCredential(name, doubleQuoted ?? singleQuoted ?? backtickQuoted)) return true;
  }
  const bare = bareAssignment.exec(line);
  return bare ? isCredential(bare[2], bare[3]) : false;
}

function scanFile(fileId, contents) {
  if (!contents || contents.subarray(0, 8000).includes(0)) return [];
  const findings = [];
  const lines = contents.toString("utf8").split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    const location = `file #${fileId}:${index + 1}`;
    for (const [kind, pattern] of patterns) {
      if (pattern.test(line)) findings.push(`${location}: ${kind}`);
    }
    if (containsCredentialAssignment(line, lines[index + 1])) findings.push(`${location}: credential assignment`);
  }
  return findings;
}

function scanRepository() {
  const root = realpathSync(git(["rev-parse", "--show-toplevel"]).toString("utf8").replace(/\r?\n$/, ""));
  const paths = new Set(gitPaths(["ls-files", "-z", "--cached", "--others", "--exclude-standard"], root));
  const staged = gitPaths(["diff", "--cached", "--name-only", "--diff-filter=ACMRT", "--no-renames", "--ignore-submodules=all", "-z"], root);
  const fileIds = new Map([...new Set([...paths, ...staged])].sort().map((path, index) => [path, index + 1]));
  const findings = new Map();

  for (const path of paths) {
    const absolute = join(root, path);
    const file = lstatSync(absolute, { throwIfNoEntry: false });
    if (!file?.isFile() || file.size > maxFileBytes || !realpathSync(absolute).startsWith(root + sep)) continue;
    for (const finding of scanFile(fileIds.get(path), readFileSync(absolute))) findings.set(finding, "");
  }
  for (const path of staged) {
    const object = `:${path}`;
    if (Number(git(["cat-file", "-s", object], root)) > maxFileBytes) continue;
    for (const finding of scanFile(fileIds.get(path), git(["cat-file", "blob", object], root))) {
      if (!findings.has(finding)) findings.set(finding, " (staged)");
    }
  }
  return findings;
}

try {
  const findings = scanRepository();
  if (findings.size) {
    for (const [finding, source] of findings) console.error(`[secret-scan] ${finding}${source}`);
    process.exitCode = 1;
  } else {
    console.log("[secret-scan] No potential secrets found.");
  }
} catch {
  console.error("[secret-scan] Could not complete the scan. Run from a readable Git worktree with Git available.");
  process.exitCode = 2;
}
