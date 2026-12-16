import { CERTIFICATIONS } from "../shared/constants.ts";
import type { ContentSection } from "../shared/types.ts";
import { AIB_CONTENT } from "./aib-content.ts";
import { SAA_CONTENT } from "./saa-content.ts";

export const PUBLIC_CONTENT: ContentSection[] = [...CERTIFICATIONS.filter((certification) => certification.id !== "aib-c01" && certification.id !== "saa-c03").flatMap((certification) =>
  certification.domains.map((domain) => ({
    id: `public-${certification.id}-domain-${domain.id}`,
    certificationId: certification.id,
    domainId: domain.id,
    title: domain.title,
    overview: domain.summary,
    topics: ["Understand the domain's task statements", "Match business requirements to AWS capabilities", "Recognize responsibility, cost, security, and operational tradeoffs"],
    theory: [{
      id: `public-${certification.id}-${domain.id}-decisions`, title: "Exam decision framework", objective: `${domain.id}.overview`,
      summary: "A newly authored outline for reasoning from requirements to the best AWS answer.",
      paragraphs: [
        "Start with the requested outcome. Identify whether the question emphasizes business value, responsibility, security, resilience, performance, cost, governance, or a specific technical capability. Eliminate answers that solve a different problem even when they are valid AWS services.",
        "Compare the remaining options by management responsibility, scope, integration, pricing model, and operational burden. Prefer the answer that directly satisfies the stated requirement without adding assumptions that the scenario does not provide.",
      ],
      keyPoints: ["Read the requirement before the service names", "Separate AWS responsibilities from customer responsibilities", "Treat words such as managed, global, real-time, durable, and least privilege as decision cues"],
      examFocus: "Choose the most direct AWS answer for the stated constraint, not every technically possible answer.",
    }],
    comparisons: [{ label: "Decision sequence", value: "Outcome → constraint → responsibility → AWS capability → tradeoff" }],
    traps: ["Selecting a familiar service that does not satisfy the dominant requirement", "Assuming features, scale, or permissions not stated in the scenario"],
    recall: ["Summarize this domain in one minute", "Give one scenario for each major concept", "Explain why two plausible alternatives are wrong"],
    sources: [certification.officialGuide],
    verifiedAt: certification.verifiedAt,
  }))), ...AIB_CONTENT, ...SAA_CONTENT];
