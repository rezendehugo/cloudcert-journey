import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const testDirectory = await mkdtemp(join(tmpdir(), "study-static-cypress-"));
const probe = createServer();
await new Promise((resolve, reject) => { probe.once("error", reject); probe.listen(0, "127.0.0.1", resolve); });
const address = probe.address();
if (!address || typeof address === "string") throw new Error("Could not reserve a local test port");
const port = String(address.port);
await new Promise((resolve, reject) => probe.close((error) => error ? reject(error) : resolve()));
const viteCli = fileURLToPath(new URL("./bin/vite.js", import.meta.resolve("vite/package.json")));
const cypressCli = fileURLToPath(new URL("./bin/cypress", import.meta.resolve("cypress/package.json")));
const server = spawn(process.execPath, [viteCli, "preview", "--host", "127.0.0.1", "--port", port, "--strictPort"], { stdio: ["ignore", "pipe", "inherit"] });

try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Preview server did not start within 15 seconds")), 15_000);
    server.once("error", (error) => { clearTimeout(timer); reject(error); });
    server.once("exit", (code) => { clearTimeout(timer); reject(new Error(`Preview server exited before readiness (${code})`)); });
    let output = "";
    server.stdout.on("data", (chunk) => {
      process.stdout.write(chunk);
      output += String(chunk);
      if (stripVTControlCharacters(output).includes(`127.0.0.1:${port}`)) { clearTimeout(timer); resolve(); }
    });
  });
  const cypress = spawn(process.execPath, [cypressCli, "run", "--browser", "electron", "--config-file", "cypress.static.config.ts", ...process.argv.slice(2)], {
    env: { ...process.env, CYPRESS_BASE_URL: `http://127.0.0.1:${port}${process.env.STUDY_BASE_PATH || "/"}`, CYPRESS_DOWNLOADS_FOLDER: join(testDirectory, "downloads"), CYPRESS_SCREENSHOTS_FOLDER: process.env.CYPRESS_SCREENSHOTS_FOLDER || join(testDirectory, "screenshots") },
    stdio: "inherit",
  });
  process.exitCode = await new Promise((resolve, reject) => { cypress.once("error", reject); cypress.once("exit", (code) => resolve(code ?? 1)); });
} finally {
  server.kill("SIGTERM");
  await rm(testDirectory, { recursive: true, force: true });
}
