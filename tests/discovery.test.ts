import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("public page has descriptive search metadata and a canonical URL", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<title>[^<]*AWS Certification[^<]*<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/rezendehugo\.github\.io\/cloudcert-journey\/"/);
  assert.match(html, /name="description" content="[^"]*CLF-C02[^"]*AIB-C01/);
});
