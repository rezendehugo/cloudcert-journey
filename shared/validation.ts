import type {
  BankImport,
  DomainId,
  Question,
  SaveResponseInput,
  StartAttemptInput,
} from "./types.ts";
import { CERTIFICATIONS } from "./constants.ts";
import { RequestError } from "./request-error.ts";

const DOMAIN_IDS = new Set([1, 2, 3, 4, 5]);
const QUESTION_TYPES = new Set([
  "multiple_choice",
  "multiple_response",
  "ordering",
  "matching",
]);
const DIFFICULTIES = new Set(["recall", "application", "discrimination"]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} must be a non-empty string`);
  }
  return value;
}

export function validateQuestion(value: unknown): Question {
  if (!isObject(value)) throw new Error("Question must be an object");
  const id = requireString(value.id, "id");
  if (value.certificationId === undefined) value.certificationId = "aif-c01";
  if (value.packId === undefined) value.packId = "built-in-aif-c01";
  if (!CERTIFICATIONS.some((certification) => certification.id === value.certificationId)) {
    throw new Error(`${id}: unsupported certification`);
  }
  const domainId = Number(value.domainId);
  if (!DOMAIN_IDS.has(domainId)) throw new Error(`${id}: unsupported domain`);
  if (!QUESTION_TYPES.has(String(value.type))) {
    throw new Error(`${id}: unsupported question type`);
  }
  if (!DIFFICULTIES.has(String(value.difficulty))) {
    throw new Error(`${id}: unsupported difficulty`);
  }
  if (!Array.isArray(value.sources) || value.sources.length === 0) {
    throw new Error(`${id}: at least one source is required`);
  }
  value.sources.forEach((source, index) =>
    requireString(source, `${id}.sources[${index}]`),
  );
  if (!Array.isArray(value.options)) throw new Error(`${id}: options are required`);
  const options = value.options.map((option, index) => {
    if (!isObject(option)) throw new Error(`${id}: invalid option ${index}`);
    return {
      id: requireString(option.id, `${id}.options[${index}].id`),
      text: requireString(option.text, `${id}.options[${index}].text`),
    };
  });
  const optionIds = new Set(options.map((option) => option.id));
  if (optionIds.size !== options.length) throw new Error(`${id}: duplicate option IDs`);
  const type = String(value.type) as Question["type"];
  if (type === "matching") {
    if (!isObject(value.correctAnswer)) {
      throw new Error(`${id}: matching answer must be a mapping`);
    }
    if (!Array.isArray(value.matchPrompts) || !Array.isArray(value.matchChoices)) {
      throw new Error(`${id}: matching prompts and choices are required`);
    }
  } else {
    if (!Array.isArray(value.correctAnswer) || value.correctAnswer.length === 0) {
      throw new Error(`${id}: answer must contain at least one option`);
    }
    for (const answer of value.correctAnswer) {
      if (typeof answer !== "string" || !optionIds.has(answer)) {
        throw new Error(`${id}: answer references an unknown option`);
      }
    }
  }
  return value as unknown as Question;
}

export function validateBankImport(value: unknown): BankImport {
  if (!isObject(value) || value.version !== 1 || !Array.isArray(value.questions)) {
    throw new Error("Expected a version 1 question bank");
  }
  const questions = value.questions.map(validateQuestion);
  const ids = new Set(questions.map((question) => question.id));
  if (ids.size !== questions.length) throw new Error("Question IDs must be unique");
  return { version: 1, questions };
}

function numberFromInput(value: unknown): number {
  return typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
}

export function validateStartAttempt(value: unknown): StartAttemptInput {
  if (!isObject(value)) throw new RequestError("Invalid attempt settings");
  if (value.mode !== "practice" && value.mode !== "simulation") {
    throw new RequestError("Mode must be practice or simulation");
  }
  const certification = CERTIFICATIONS.find((item) => item.id === value.certificationId);
  if (!certification) throw new RequestError("Unsupported certification");
  const certificationId = certification.id;
  if (value.mode === "simulation") return { mode: "simulation", certificationId };
  const questionCount = numberFromInput(value.questionCount);
  if (!Number.isInteger(questionCount) || questionCount < 10 || questionCount > certification.examQuestionCount) {
    throw new RequestError(`Practice question count must be between 10 and ${certification.examQuestionCount}`);
  }
  if (!Array.isArray(value.domainIds) || value.domainIds.length === 0) {
    throw new RequestError("Select at least one domain");
  }
  const domainIds = value.domainIds.map(numberFromInput);
  if (domainIds.some((id) => !certification.domains.some((domain) => domain.id === id))) {
    throw new RequestError("Unsupported domain selection");
  }
  const durationMinutes =
    value.timed === true ? numberFromInput(value.durationMinutes ?? 30) : undefined;
  if (
    durationMinutes !== undefined &&
    (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 180)
  ) {
    throw new RequestError("Duration must be between 1 and 180 minutes");
  }
  return {
    mode: "practice",
    certificationId,
    questionCount,
    domainIds: [...new Set(domainIds)] as DomainId[],
    timed: value.timed === true,
    mixed: value.mixed === true,
    durationMinutes,
  };
}

export function validateSaveResponse(value: unknown): SaveResponseInput {
  if (!isObject(value)) throw new RequestError("Invalid response");
  const questionId = value.questionId;
  if (typeof questionId !== "string" || questionId.trim() === "") {
    throw new RequestError("questionId must be a non-empty string");
  }
  if (value.response !== null && !Array.isArray(value.response) && !isObject(value.response)) {
    throw new RequestError("Response must be a selection, order, or mapping");
  }
  const confidence =
    value.confidence === "low" ||
    value.confidence === "medium" ||
    value.confidence === "high"
      ? value.confidence
      : undefined;
  return {
    questionId,
    response: value.response as SaveResponseInput["response"],
    confidence,
    flagged: value.flagged === true,
  };
}
