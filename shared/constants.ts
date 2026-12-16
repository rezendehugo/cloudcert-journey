import type { Certification, CertificationId, Domain, ExamGuideUpdate, ObjectiveCoverage } from "./types.ts";

export const VERIFIED_AT = "2026-07-22";
export const EXAM_QUESTION_COUNT = 65;
export const EXAM_DURATION_MINUTES = 90;
export const READINESS_PERCENT = 80;
export const OFFICIAL_GUIDE =
  "https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html";
export const OFFICIAL_REVISIONS =
  "https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/aif-01-revisions.html";
export const AIB_C01_COMMUNITY_REPOSITORY = "https://github.com/zghanw/aws-ai-business-strategist";
export const AIB_C01_COMMUNITY_COMMIT = "233c7725dc9ff2e6e04158337d52632b80afa8f9";

export const DOMAINS: Domain[] = [
  {
    id: 1,
    title: "Fundamentals of AI and ML",
    weight: 20,
    color: "#5B5BD6",
    summary: "Core AI terms, learning methods, use cases, lifecycle, metrics, and managed AWS AI services.",
  },
  {
    id: 2,
    title: "Fundamentals of GenAI",
    weight: 24,
    color: "#0F8A77",
    summary: "Foundation models, tokens, embeddings, context, agents, capabilities, limitations, and economics.",
  },
  {
    id: 3,
    title: "Applications of Foundation Models",
    weight: 28,
    color: "#C06C32",
    summary: "Model selection, RAG, prompting, agents, customization, evaluation, and vector stores.",
  },
  {
    id: 4,
    title: "Guidelines for Responsible AI",
    weight: 14,
    color: "#A64873",
    summary: "Fairness, transparency, explainability, robustness, human oversight, and responsible design.",
  },
  {
    id: 5,
    title: "Security, Compliance, and Governance",
    weight: 14,
    color: "#4076A8",
    summary: "IAM, encryption, privacy, governance, auditability, guardrails, and hallucination mitigation.",
  },
];

const CLF_DOMAINS: Domain[] = [
  { id: 1, title: "Cloud Concepts", weight: 24, color: "#5B5BD6", summary: "Cloud value, migration, architecture principles, elasticity, availability, and cloud economics." },
  { id: 2, title: "Security and Compliance", weight: 30, color: "#0F8A77", summary: "Shared responsibility, IAM, security, governance, compliance, encryption, and protection services." },
  { id: 3, title: "Cloud Technology and Services", weight: 34, color: "#C06C32", summary: "AWS infrastructure, compute, storage, databases, networking, analytics, AI/ML, deployment, and operations." },
  { id: 4, title: "Billing, Pricing, and Support", weight: 12, color: "#A64873", summary: "Pricing models, cost tools, budgets, support plans, technical resources, and account assistance." },
];

const AIB_DOMAINS: Domain[] = [
  { id: 1, title: "AI Fundamentals and Literacy", weight: 24, color: "#5B5BD6", summary: "Apply AI concepts, solution types, generative AI techniques, and AWS capabilities at a strategic level." },
  { id: 2, title: "AI Strategy and Business Value Creation", weight: 28, color: "#0F8A77", summary: "Prioritize opportunities, build business cases, measure ROI, and connect AI investments to business outcomes." },
  { id: 3, title: "AI Governance and Responsible AI Leadership", weight: 24, color: "#C06C32", summary: "Establish governance, manage risk, meet regulatory obligations, and lead responsible AI decisions." },
  { id: 4, title: "Business Readiness, Leadership, and AI Transformation", weight: 24, color: "#A64873", summary: "Assess organizational readiness, lead change, develop workforce capability, and scale successful pilots." },
];

const SAA_DOMAINS: Domain[] = [
  { id: 1, title: "Design Secure Architectures", weight: 30, color: "#5B5BD6", summary: "Design secure access, workloads, and data protection." },
  { id: 2, title: "Design Resilient Architectures", weight: 26, color: "#0F8A77", summary: "Design resilient, highly available, and decoupled architectures." },
  { id: 3, title: "Design High-Performing Architectures", weight: 24, color: "#C06C32", summary: "Choose high-performing compute, storage, networking, and databases." },
  { id: 4, title: "Design Cost-Optimized Architectures", weight: 20, color: "#A64873", summary: "Select cost-effective storage, compute, databases, and network services." },
];

export const CERTIFICATIONS: Certification[] = [
  {
    id: "aif-c01", name: "AWS Certified AI Practitioner", shortName: "AIF-C01", level: "foundational",
    examQuestionCount: 65, examDurationMinutes: 90, passingScore: 700, scoringScale: "100–1,000",
    scoredQuestionCount: 50, domains: DOMAINS, officialGuide: OFFICIAL_GUIDE,
    guideVersion: "AIF-C01 v1.1", verifiedAt: VERIFIED_AT,
  },
  {
    id: "clf-c02", name: "AWS Certified Cloud Practitioner", shortName: "CLF-C02", level: "foundational",
    examQuestionCount: 65, examDurationMinutes: 90, passingScore: 700, scoringScale: "100–1,000",
    scoredQuestionCount: 50, domains: CLF_DOMAINS,
    officialGuide: "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
    guideVersion: "CLF-C02", verifiedAt: "2026-08-03",
  },
  {
    id: "saa-c03", name: "AWS Certified Solutions Architect – Associate", shortName: "SAA-C03", level: "associate",
    examQuestionCount: 65, examDurationMinutes: 130, passingScore: 720, scoringScale: "100–1,000",
    scoredQuestionCount: 50, domains: SAA_DOMAINS,
    officialGuide: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html",
    guideVersion: "SAA-C03 v1.1", verifiedAt: "2026-12-15",
  },
  {
    id: "aib-c01", name: "AWS Certified AI Business Strategist", shortName: "AIB-C01", level: "business",
    examQuestionCount: 85, examDurationMinutes: 170, passingScore: 700, scoringScale: "100–1,000",
    scoredQuestionCount: null, domains: AIB_DOMAINS,
    officialGuide: "https://docs.aws.amazon.com/aws-certification/latest/ai-business-strategist-01/ai-business-strategist-01.html",
    guideVersion: "AIB-C01 beta exam guide", verifiedAt: "2026-12-01",
  },
];

export const EXAM_GUIDE_UPDATES: ExamGuideUpdate[] = [
  {
    id: "aif-c01-v1-1-2026-04-30",
    certificationId: "aif-c01",
    guideVersion: "AIF-C01 v1.1",
    publishedAt: "2026-04-30",
    verifiedAt: VERIFIED_AT,
    source: OFFICIAL_REVISIONS,
    summary:
      "AWS expanded AIF-C01 coverage around agentic AI, context engineering, model evaluation, inference patterns, and newer AWS AI services. The exam remains 65 questions in 90 minutes with scaled scoring.",
    domains: [
      {
        domainId: 1,
        addedFocus: [
          "Agentic AI as a distinct pattern from traditional ML and basic chatbots",
          "Traditional ML compared with foundation-model applications",
          "Async and serverless inference as deployment patterns",
          "Business alignment metrics beyond pure model accuracy",
        ],
        removedFocus: [],
        studyActions: [
          "Practice deciding when a simpler ML model is preferable to a foundation model.",
          "Review batch, real-time, async, and serverless inference tradeoffs.",
          "Tie every metric to a business consequence such as cost, latency, risk, or user satisfaction.",
        ],
      },
      {
        domainId: 2,
        addedFocus: [
          "Agent memory, tool use, workflow orchestration, and multi-agent coordination",
          "Model Context Protocol as an agent-tool integration concept",
          "Context engineering as broader than prompt wording",
          "Token pricing and context-window cost behavior",
        ],
        removedFocus: [],
        studyActions: [
          "Explain the difference between prompt engineering, context engineering, RAG, and agent orchestration.",
          "Connect long context, retrieved documents, and verbose responses to token cost.",
          "Use agentic AI only when the scenario needs planning, tools, memory, or workflows.",
        ],
      },
      {
        domainId: 3,
        addedFocus: [
          "Bedrock Prompt Management and prompt versioning",
          "Bedrock AgentCore identity, policy, runtime, and operating controls",
          "Model distillation, LLM-as-a-judge, and human evaluation",
          "Amazon Q, Kiro, Strands Agents, JumpStart, AWS Transform, and Aurora mentions",
        ],
        removedFocus: [],
        studyActions: [
          "Build service-selection flashcards for Bedrock, SageMaker AI, Amazon Q, Kiro, and Knowledge Bases.",
          "Separate model customization from prompt templates, RAG, and continued pre-training.",
          "Review evaluation scenarios: automated metric, human review, LLM judge, and business KPI.",
        ],
      },
      {
        domainId: 4,
        addedFocus: [
          "Human-centered responsible AI for agentic and foundation-model applications",
          "Grounding, validation, and confidence scoring as hallucination controls",
          "Responsible behavior as a monitored lifecycle rather than a launch checklist",
        ],
        removedFocus: [],
        studyActions: [
          "Practice scenarios where a human approval step is required before high-impact action.",
          "Distinguish fairness, explainability, transparency, robustness, and governance.",
          "Treat hallucination risk as a system problem involving sources, retrieval, prompts, and monitoring.",
        ],
      },
      {
        domainId: 5,
        addedFocus: [
          "AgentCore Identity and Policy as agent security and authorization concerns",
          "Prompt injection, tool permissions, data boundaries, and auditability for AI systems",
          "Private connectivity and governance for managed AI applications",
        ],
        removedFocus: ["Amazon MemoryDB is no longer listed as an in-scope AIF-C01 topic."],
        studyActions: [
          "Map AI security scenarios to IAM, least privilege, encryption, audit logs, and network controls.",
          "Do not rely on guardrails alone for authorization or data protection.",
          "Remove MemoryDB from AIF-C01 memorization drills unless it appears in a broader architecture context.",
        ],
      },
    ],
  },
];

export const AIF_C01_V11_FOCUS_OBJECTIVES: Array<
  Pick<ObjectiveCoverage, "certificationId" | "domainId" | "objective" | "label" | "status" | "source" | "verifiedAt">
> = [
  { certificationId: "aif-c01", domainId: 1, objective: "1.1.1", label: "Basic AI terms include GenAI and agentic AI", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 1, objective: "1.1.2", label: "Compare AI, ML, GenAI, deep learning, and agentic AI", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 1, objective: "1.1.3", label: "Batch, real-time, asynchronous, and serverless inference", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 1, objective: "1.2.6", label: "Choose traditional ML versus foundation models", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 2, objective: "2.1.4", label: "Token-based pricing and inference cost/performance", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 2, objective: "2.1.5", label: "Context engineering in foundation-model applications", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 2, objective: "2.1.6", label: "Agentic AI, MCP, memory, tools, and orchestration", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 2, objective: "2.2.3", label: "Model selection includes cost, latency, and complexity", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 3, objective: "3.1.5", label: "Customization cost tradeoffs include model distillation", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 3, objective: "3.2.5", label: "Prompt versioning and Bedrock Prompt Management", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 3, objective: "3.4.2", label: "FM metrics include LLM-as-a-judge", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 3, objective: "3.4.5", label: "Business objective alignment metrics", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 4, objective: "4.2.2", label: "Explainability tools include Clarify and Bedrock Model Evaluations", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 4, objective: "4.2.4", label: "Human-centered design for explainable AI", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 5, objective: "5.1.1", label: "Secure AI systems with AgentCore Identity, Policy, and Guardrails", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 5, objective: "5.1.4", label: "AI security includes data leakage, validation, audit trails, and toxicity", status: "updated", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
  { certificationId: "aif-c01", domainId: 5, objective: "5.1.5", label: "Hallucination detection, grounding, validation, and confidence scoring", status: "added", source: OFFICIAL_REVISIONS, verifiedAt: VERIFIED_AT },
];

export function certificationById(id: CertificationId): Certification {
  const found = CERTIFICATIONS.find((certification) => certification.id === id);
  if (!found) throw new Error(`Unsupported certification: ${id}`);
  return found;
}

export const SCORED_DISTRIBUTION: Record<number, number> = {
  1: 10,
  2: 12,
  3: 14,
  4: 7,
  5: 7,
};

export const EXPERIMENTAL_PER_DOMAIN = 3;
