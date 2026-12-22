import { certificationById } from "../shared/constants.ts";
import type { SafeQuestion, QuestionFeedback, StudyLocale } from "../shared/types.ts";
import type { LearnerContentSection } from "./api.ts";
import { localizedDomainName } from "./localization/content.pt-BR.ts";
import { localizeSafeQuestion } from "./localization/questions.pt-BR.ts";

export interface AnkiCard {
  id: string;
  front: string;
  back: string[];
  links: string[];
  tags: string[];
}

function html(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replace(/\r\n?|\n/g, "<br>").replaceAll("\t", " ");
}

function sourceLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch { return null; }
}

export function buildAnkiTsv(cards: AnkiCard[]) {
  const rows = cards.map((card) => {
    const links = [...new Set(card.links.map(sourceLink).filter((url): url is string => Boolean(url)))];
    const body = [...card.back.map(html), ...links.map((url) => `<a href="${html(url)}">${html(url)}</a>`)].join("<br>");
    return [html(card.id), html(card.front), body, card.tags.join(" ")]
      .map((field) => `"${field.replaceAll('"', '""')}"`).join("\t");
  });
  return ["#separator:Tab", "#html:true", "#tags column:4", "#columns:ID\tFront\tBack\tTags", ...rows].join("\n") + "\n";
}

export function questionCard(input: SafeQuestion & { feedback: QuestionFeedback }, locale: StudyLocale, includeNotes: boolean): AnkiCard {
  const question = localizeSafeQuestion(input, locale);
  const pt = locale === "pt-BR";
  const certification = certificationById(question.certificationId);
  const domain = certification.domains.find((item) => item.id === question.domainId);
  const domainTitle = domain && (pt ? localizedDomainName(certification.id, domain.id, domain.title) : domain.title);
  const answer = question.feedback?.correctAnswer ?? input.feedback.correctAnswer;
  const optionName = (id: string) => question.options.find((option) => option.id === id)?.text ?? id;
  const correct = Array.isArray(answer) ? answer.map(optionName).join(question.type === "ordering" ? " → " : "\n")
    : Object.entries(answer).map(([id, choice]) => [
      question.matchPrompts?.find((prompt) => prompt.id === id)?.text ?? id,
      question.matchChoices?.find((option) => option.id === choice)?.text ?? choice,
    ].join(" → ")).join("\n");
  const material = question.type === "matching"
    ? [...(question.matchPrompts?.map((prompt) => prompt.text) ?? []), "", ...(question.matchChoices?.map((choice) => choice.text) ?? [])]
    : question.options.map((option) => option.text);
  const attribution = question.provenance
    ? `${question.provenance.repository} · ${question.provenance.license} · ${question.provenance.commitSha}`
    : certification.id === "aif-c01" || certification.id === "clf-c02" ? "CloudCertPrep · Copyright 2026 Alex Santonastaso · MIT" : "";
  const credits = "https://github.com/rezendehugo/cloudcert-journey/blob/main/docs/CONTENT-LICENSING.md";
  return {
    id: `cloudcert:${locale}:question:${certification.id}:${question.id}`,
    front: [question.stem, "", ...material].join("\n"),
    back: [correct, question.feedback?.explanation ?? input.feedback.explanation,
      [certification.shortName, domainTitle, question.objective].filter(Boolean).join(" · "),
      attribution, includeNotes && question.note?.trim() ? `${pt ? "Minha anotação" : "My note"} — ${question.note}` : ""].filter(Boolean),
    links: [...question.sources, ...(attribution ? [credits] : [])],
    tags: [certification.id, `domain-${question.domainId}`, "question"],
  };
}

export function topicCards(section: LearnerContentSection, domainTitle: string, locale: StudyLocale): AnkiCard[] {
  return section.theory.filter((topic) => Boolean(topic.summary.trim())).map((topic) => ({
    id: `cloudcert:${locale}:topic:${section.certificationId}:${section.id}:${topic.id}`,
    front: locale === "pt-BR" ? `Como você explicaria ${topic.title}?` : `How would you explain ${topic.title}?`,
    back: [topic.summary, ...topic.keyPoints, `${section.certificationId.toUpperCase()} · ${domainTitle}`],
    links: section.sources,
    tags: [section.certificationId, `domain-${section.domainId}`, "topic"],
  }));
}
