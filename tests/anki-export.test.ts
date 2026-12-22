import assert from "node:assert/strict";
import test from "node:test";
import { buildAnkiTsv } from "../src/anki-export.ts";

test("Anki export preserves stable IDs, accents, and links while escaping HTML and TSV", () => {
  const text = buildAnkiTsv([{
    id: "cloudcert:pt-BR:question:aib-c01:q1",
    front: "Questão \t \"teste\"\n<script>",
    back: ["Explicação"],
    links: ["https://docs.aws.amazon.com/?a=1&b=2", "javascript:alert(1)"],
    tags: ["aib-c01", "domain-1"],
  }]);
  assert.match(text, /#separator:Tab/);
  assert.match(text, /#tags column:4/);
  assert.match(text, /cloudcert:pt-BR:question:aib-c01:q1/);
  assert.match(text, /Questão/);
  assert.match(text, /<br>&lt;script&gt;/);
  assert.match(text, /a=1&amp;b=2/);
  assert.doesNotMatch(text, /javascript:/);
  assert.equal(text.trim().split("\n").at(-1)?.split("\t").length, 4);
});
