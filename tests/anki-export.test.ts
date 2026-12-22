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

test("Anki question cards credit the original pack and keep notes opt-in", async () => {
  const { questionCard } = await import("../src/anki-export.ts");
  const question = {
    id: "example", certificationId: "aif-c01", packId: "original", domainId: 1,
    objective: "1.1", type: "multiple_choice", difficulty: "application", stem: "Prompt",
    options: [{ id: "a", text: "Correct text" }], explanation: "Reason", sources: [],
    verifiedAt: "2026-01-01", flagged: false, position: 1, response: null, confidence: null,
    note: "Private note", feedback: { correct: false, correctAnswer: ["a"], explanation: "Reason", distractorExplanations: {} },
  } satisfies import("../shared/types.ts").SafeQuestion;
  const original = questionCard(question, "en", false);
  assert.doesNotMatch(original.back.join(" "), /Private note|CloudCertPrep/);
  assert.match(original.back.join(" "), /Correct text/);
  const upstream = questionCard({ ...question, packId: "cloudcertprep-aif-c01" }, "en", true);
  assert.match(upstream.back.join(" "), /CloudCertPrep/);
  assert.match(upstream.back.join(" "), /Private note/);
});
