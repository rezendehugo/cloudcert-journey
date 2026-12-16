import {
  OFFICIAL_GUIDE,
  OFFICIAL_REVISIONS,
  VERIFIED_AT,
} from "../shared/constants.ts";
import type { Difficulty, Question, QuestionType } from "../shared/types.ts";

const PACK_ID = "official-aif-c01-v1-1";
const SOURCES = [OFFICIAL_GUIDE, OFFICIAL_REVISIONS];
const LETTERS = ["a", "b", "c", "d", "e"];

interface ChoiceSpec {
  text: string;
  correct: boolean;
  why: string;
}

interface QuestionSpec {
  id: string;
  domainId: number;
  objective: string;
  type: QuestionType;
  difficulty: Difficulty;
  stem: string;
  choices: ChoiceSpec[];
  explanation: string;
}

function question(spec: QuestionSpec): Question {
  const options = spec.choices.map((choice, index) => ({
    id: LETTERS[index] ?? String(index),
    text: choice.text,
  }));
  return {
    id: `official:aif-c01:v1.1:${spec.id}`,
    certificationId: "aif-c01",
    packId: PACK_ID,
    domainId: spec.domainId,
    objective: spec.objective,
    type: spec.type,
    difficulty: spec.difficulty,
    stem: spec.stem,
    options,
    correctAnswer: options
      .filter((_, index) => spec.choices[index]?.correct)
      .map((option) => option.id),
    explanation: spec.explanation,
    distractorExplanations: Object.fromEntries(
      options.map((option, index) => [option.id, spec.choices[index]?.why ?? "Review the AWS exam guide wording."]),
    ),
    sources: SOURCES,
    verifiedAt: VERIFIED_AT,
    provenance: {
      upstreamId: spec.id,
      repository: "local-authored-official-aws-docs",
      sourcePath: "server/aif-v11-questions.ts",
      commitSha: "local",
      license: "Original study material; AWS documentation referenced",
      importedAt: VERIFIED_AT,
      validationStatus: "aws-verified",
    },
  };
}

function mc(id: string, domainId: number, objective: string, stem: string, choices: ChoiceSpec[], explanation: string): Question {
  return question({ id, domainId, objective, type: "multiple_choice", difficulty: "application", stem, choices, explanation });
}

function mr(id: string, domainId: number, objective: string, stem: string, choices: ChoiceSpec[], explanation: string): Question {
  return question({ id, domainId, objective, type: "multiple_response", difficulty: "discrimination", stem, choices, explanation });
}

export const AIF_V11_QUESTIONS: Question[] = [
  mc("agentic-ai-definition", 1, "1.1.1", "A system plans steps, calls tools, remembers relevant state, and checks progress toward a user goal. Which term best fits?",
    [
      { text: "Agentic AI", correct: true, why: "Agentic AI adds planning, tool use, memory, and workflow behavior around model calls." },
      { text: "Batch inference", correct: false, why: "Batch inference is an offline scoring pattern, not goal-directed orchestration." },
      { text: "Model distillation", correct: false, why: "Distillation transfers behavior from one model to a smaller or cheaper model." },
      { text: "Tokenization", correct: false, why: "Tokenization splits input or output into model-processing units." },
    ], "Agentic AI describes systems that can plan, use tools, manage memory, and orchestrate steps."),
  mr("compare-ai-families", 1, "1.1.2", "Which TWO distinctions are most accurate for the AI Practitioner exam?",
    [
      { text: "Deep learning is a subset of machine learning.", correct: true, why: "Deep learning uses multilayer neural networks within ML." },
      { text: "Agentic AI coordinates actions around one or more model calls.", correct: true, why: "Planning, memory, tools, and workflow control are agentic signals." },
      { text: "Every GenAI application is automatically an autonomous agent.", correct: false, why: "A GenAI model can generate content without planning or tool use." },
      { text: "Traditional ML is always out of scope for AI applications.", correct: false, why: "AIF-C01 still expects traditional ML versus FM decisions." },
      { text: "Foundation models are only used for tabular regression.", correct: false, why: "FMs are broad models used across language, image, code, and multimodal tasks." },
    ], "The exam compares AI, ML, deep learning, GenAI, and agentic AI."),
  mc("async-inference", 1, "1.1.3", "A model request can take several minutes and should not keep the client connection open. Which inference pattern is most appropriate?",
    [
      { text: "Asynchronous inference", correct: true, why: "Asynchronous inference fits longer-running work where the client can check results later." },
      { text: "Real-time inference", correct: false, why: "Real-time inference emphasizes low-latency synchronous responses." },
      { text: "Unsupervised learning", correct: false, why: "This is a learning method, not an inference serving pattern." },
      { text: "Few-shot prompting", correct: false, why: "Few-shot prompting supplies examples in the prompt; it does not define serving mode." },
    ], "Asynchronous and serverless inference are important serving patterns."),
  mc("traditional-ml-vs-fm", 1, "1.2.6", "A regulated workflow needs a narrow, explainable approval prediction from structured historical records. Which direction usually fits best?",
    [
      { text: "A traditional supervised ML model", correct: true, why: "Structured data, narrow prediction, and explainability often favor traditional ML." },
      { text: "A large foundation model with no grounding", correct: false, why: "This adds nondeterminism and governance burden without matching the narrow structured task." },
      { text: "A diffusion model", correct: false, why: "Diffusion models are associated with generation, especially media generation." },
      { text: "A vector database alone", correct: false, why: "A vector database supports retrieval; it does not by itself learn an approval predictor." },
    ], "The new objective asks when traditional ML or FMs are appropriate for a use case."),
  mc("token-cost", 2, "2.1.4", "Why can a longer prompt increase GenAI inference cost?",
    [
      { text: "Many FM pricing models account for input and output token volume.", correct: true, why: "Token-based pricing makes prompt length and response length cost drivers." },
      { text: "Longer prompts always require model fine-tuning.", correct: false, why: "Prompt length affects inference; it does not automatically train model weights." },
      { text: "A longer prompt disables guardrails.", correct: false, why: "Prompt length and guardrail configuration are separate concerns." },
      { text: "A longer prompt converts batch inference into real-time inference.", correct: false, why: "Serving mode is not determined only by prompt length." },
    ], "Token-based pricing affects both cost and performance."),
  mr("context-engineering", 2, "2.1.5", "Which TWO items belong to context engineering rather than only wording a single prompt?",
    [
      { text: "Selecting retrieved documents and tool outputs supplied to the model", correct: true, why: "Context engineering manages all information the model receives." },
      { text: "Designing memory and workflow state available to an agent", correct: true, why: "Memory and orchestration are part of the model's operating context." },
      { text: "Assuming a larger context window guarantees factual accuracy", correct: false, why: "More context can still contain irrelevant or wrong information." },
      { text: "Replacing IAM permissions with prompt instructions", correct: false, why: "Security controls cannot be replaced by prompt wording." },
      { text: "Changing the model's weights every time a user asks a question", correct: false, why: "That describes training/customization, not runtime context design." },
    ], "Context engineering covers retrieved evidence, system instructions, memory, tools, and workflow state."),
  mr("agentic-concepts", 2, "2.1.6", "Which TWO concepts are part of the agentic AI focus?",
    [
      { text: "Tool usage", correct: true, why: "Agents can invoke tools or APIs to complete steps." },
      { text: "Memory management", correct: true, why: "Memory lets an agent preserve useful state across steps or sessions." },
      { text: "A guarantee that all generated answers are correct", correct: false, why: "Agents still require grounding, validation, and oversight." },
      { text: "A requirement to train a custom neural network for every task", correct: false, why: "Agentic systems often orchestrate managed models and tools." },
      { text: "Only offline batch scoring", correct: false, why: "Agentic AI is about goal-directed orchestration, not only offline inference." },
    ], "The revision calls out multi-agent patterns, MCP, memory, tool use, communication, and workflow orchestration."),
  mc("model-selection-cost-latency", 2, "2.2.3", "Two models both meet quality needs. One is slower and much more expensive. Which model-selection factor does this illustrate?",
    [
      { text: "Cost and latency tradeoff", correct: true, why: "The revised guide explicitly adds cost, latency, and complexity to model selection." },
      { text: "Unsupervised clustering", correct: false, why: "The scenario compares GenAI model operating constraints." },
      { text: "Data labeling strategy", correct: false, why: "No labeled training data decision is described." },
      { text: "Out-of-scope MemoryDB memorization", correct: false, why: "MemoryDB was removed from the AIF-C01 in-scope list." },
    ], "For AIF-C01, choose the model that meets business needs within cost, latency, compliance, and complexity constraints."),
  mc("distillation", 3, "3.1.5", "A team wants a smaller model to approximate a larger model's behavior for lower-latency, lower-cost inference. Which customization tradeoff is this?",
    [
      { text: "Model distillation", correct: true, why: "Distillation uses a larger model to guide a smaller model." },
      { text: "Prompt versioning", correct: false, why: "Prompt versioning manages prompt changes, not model compression." },
      { text: "RAG", correct: false, why: "RAG retrieves external context at inference rather than compressing a model." },
      { text: "BLEU", correct: false, why: "BLEU is an evaluation metric, not a customization method." },
    ], "Model distillation can reduce inference cost and latency while preserving useful behavior."),
  mc("prompt-management", 3, "3.2.5", "A product team needs to reuse, test, and roll back prompt changes across a Bedrock application. Which capability is the best fit?",
    [
      { text: "Amazon Bedrock Prompt Management", correct: true, why: "Prompt Management supports prompt lifecycle and versioning strategies." },
      { text: "Amazon Macie", correct: false, why: "Macie discovers sensitive data in S3." },
      { text: "AWS Artifact", correct: false, why: "Artifact provides compliance reports and agreements." },
      { text: "Amazon Polly", correct: false, why: "Polly converts text to speech." },
    ], "Prompt versioning and management support reproducible prompt workflows."),
  mc("llm-as-judge", 3, "3.4.2", "A team uses a separate language model to rate generated answers against a rubric before human sampling. Which evaluation approach is this?",
    [
      { text: "LLM-as-a-judge", correct: true, why: "A model is being used as an evaluator against criteria." },
      { text: "Serverless inference", correct: false, why: "Serverless inference is a deployment pattern, not an evaluation metric." },
      { text: "Context windowing", correct: false, why: "Context window refers to token limits." },
      { text: "Prompt injection", correct: false, why: "Prompt injection is a security risk, not an evaluation method." },
    ], "The revised guide adds LLM-as-a-judge as an FM performance assessment concept."),
  mr("business-alignment", 3, "3.4.5", "Which TWO metrics best show business objective alignment for an AI support assistant?",
    [
      { text: "Task completion rate", correct: true, why: "It measures whether users actually finish the intended job." },
      { text: "Cost per interaction", correct: true, why: "It connects model behavior to operating cost." },
      { text: "The number of parameters in the model", correct: false, why: "Parameter count is not itself a business outcome." },
      { text: "Whether every answer uses the longest possible context", correct: false, why: "More context can increase cost without improving value." },
      { text: "The color of the chat widget", correct: false, why: "Visual styling alone is not an AI business alignment metric." },
    ], "Useful business metrics include task completion, satisfaction, and cost per interaction."),
  mc("explainability-tools", 4, "4.2.2", "Which service is directly associated with bias detection and feature attribution for SageMaker models?",
    [
      { text: "SageMaker Clarify", correct: true, why: "Clarify is the AWS service associated with bias detection and explainability for SageMaker models." },
      { text: "Amazon Translate", correct: false, why: "Translate provides language translation." },
      { text: "Amazon Polly", correct: false, why: "Polly provides text-to-speech." },
      { text: "AWS PrivateLink", correct: false, why: "PrivateLink provides private network connectivity." },
    ], "The revision emphasizes tools such as SageMaker Model Cards, SageMaker Clarify, and Bedrock Model Evaluations."),
  mr("human-centered-xai", 4, "4.2.4", "Which TWO practices support human-centered explainable AI?",
    [
      { text: "Give users understandable reasons and limitations for AI decisions.", correct: true, why: "Decision transparency helps people interpret and challenge AI output." },
      { text: "Collect user feedback when AI output affects the user experience.", correct: true, why: "Feedback mechanisms are included in the revised objective examples." },
      { text: "Hide uncertainty to make the system seem more confident.", correct: false, why: "Hiding uncertainty weakens transparency and user trust." },
      { text: "Use a decorative approval button without real review authority.", correct: false, why: "Human oversight must be meaningful." },
      { text: "Assume open source licensing proves model fairness.", correct: false, why: "Licensing transparency does not by itself prove fairness." },
    ], "Human-centered design makes explanations usable by people, not just available in logs."),
  mc("agentcore-security", 5, "5.1.1", "An agent must call business tools only with permissions appropriate to the current user and action. Which security focus is most relevant?",
    [
      { text: "Agent identity and policy controls", correct: true, why: "Identity and policy controls restrict tools and actions to authorized use." },
      { text: "BLEU scoring", correct: false, why: "BLEU evaluates generated text overlap, not authorization." },
      { text: "Model distillation", correct: false, why: "Distillation is a model customization technique." },
      { text: "Temperature tuning", correct: false, why: "Temperature changes output randomness; it does not enforce authorization." },
    ], "Agent security requires identity, policy, least privilege, validation, and auditability."),
  mr("ai-security-privacy", 5, "5.1.4", "Which TWO controls address AI-specific security and privacy risks?",
    [
      { text: "Validate outputs before using them in downstream actions.", correct: true, why: "Output validation is named in the revised security and privacy objective." },
      { text: "Log AI interactions enough to support audit requirements.", correct: true, why: "Audit trails help investigate actions and support governance requirements." },
      { text: "Give every agent administrator permissions for simplicity.", correct: false, why: "Least privilege is still required." },
      { text: "Assume encryption prevents prompt injection.", correct: false, why: "Encryption protects data confidentiality; prompt injection is an input/control risk." },
      { text: "Ignore toxicity because it is only a model-quality issue.", correct: false, why: "Toxicity is listed as a security/privacy consideration in the revised guide." },
    ], "The revised guide adds data leakage prevention, output filtering and validation, audit logs, and toxicity."),
  mc("hallucination-grounding", 5, "5.1.5", "A chatbot should answer using approved policy documents and cite the retrieved source before responding. Which hallucination-control technique is this?",
    [
      { text: "RAG grounding", correct: true, why: "RAG grounding supplies trusted retrieved context to improve output accuracy." },
      { text: "Removing all IAM controls", correct: false, why: "IAM remains necessary and unrelated to grounding quality." },
      { text: "Increasing temperature", correct: false, why: "Higher temperature usually increases variation, not factual grounding." },
      { text: "Deleting audit logs", correct: false, why: "Audit logs support governance and investigation." },
    ], "Hallucination controls include grounding, validation, and confidence scoring."),
];
