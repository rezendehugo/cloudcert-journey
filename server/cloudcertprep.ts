import { VENDOR_DOMAINS } from "../shared/vendor-domains.ts";
import { certificationById } from "../shared/constants.ts";
import type { CertificationId, Question } from "../shared/types.ts";

const REPOSITORY = "https://github.com/nastaso/cloudcertprep";
export const CLOUDCERTPREP_COMMIT = "9367b00d9f5b39676f4ec3413304d91a7dccbbfb";
const IMPORTED_AT = "2026-09-24";

interface UpstreamQuestion {
  id: string;
  type?: "ordering" | "matching";
  question: string;
  options: Record<string, string>;
  answer: string | string[];
  isMultiAnswer: boolean;
  explanation: string;
  correctOrder?: string[];
  targets?: Record<string, string>;
  correctMatches?: Record<string, string>;
  taskStatement?: string;
  lastVerified?: string;
}

function loadDomain(certificationId: CertificationId, domainId: number): UpstreamQuestion[] {
  const path = `vendor/cloudcertprep/${certificationId}/domain${domainId}.json`;
  const domain = VENDOR_DOMAINS[path] as UpstreamQuestion[] | undefined;
  if (!domain) throw new Error(`Missing bank ${path}`);
  return domain;
}

function convert(upstream: UpstreamQuestion, certificationId: CertificationId, domainId: number): Question {
  const type = upstream.type === "ordering"
    ? "ordering"
    : upstream.type === "matching"
      ? "matching"
      : upstream.isMultiAnswer ? "multiple_response" : "multiple_choice";
  const sourcePath = `src/data/${certificationId}/domain${domainId}.json`;
  const options = Object.entries(upstream.options).map(([id, text]) => ({ id, text }));
  const answer = type === "ordering"
    ? upstream.correctOrder ?? []
    : type === "matching"
      ? upstream.correctMatches ?? {}
      : Array.isArray(upstream.answer) ? upstream.answer : [upstream.answer];
  return {
    id: `cloudcertprep:${certificationId}:${upstream.id}`,
    certificationId,
    packId: `cloudcertprep-${certificationId}`,
    domainId,
    objective: upstream.taskStatement ?? `${domainId}.all`,
    type,
    difficulty: "application",
    stem: upstream.question,
    options,
    matchPrompts: type === "matching" ? options : undefined,
    matchChoices: type === "matching"
      ? Object.entries(upstream.targets ?? {}).map(([id, text]) => ({ id, text }))
      : undefined,
    correctAnswer: answer,
    explanation: upstream.explanation,
    distractorExplanations: {},
    sources: [`${REPOSITORY}/blob/${CLOUDCERTPREP_COMMIT}/${sourcePath}`],
    verifiedAt: upstream.lastVerified ?? IMPORTED_AT,
    provenance: {
      upstreamId: upstream.id,
      repository: REPOSITORY,
      sourcePath,
      commitSha: CLOUDCERTPREP_COMMIT,
      license: "MIT, Copyright (c) 2026 Alex Santonastaso",
      importedAt: IMPORTED_AT,
      validationStatus: "upstream-maintained",
    },
  };
}

export function cloudCertPrepQuestions(certificationId: CertificationId): Question[] {
  const certification = certificationById(certificationId);
  return certification.domains.flatMap((domain) =>
    loadDomain(certificationId, domain.id).map((question) => {
      const converted = convert(question, certificationId, domain.id);
      if (certificationId !== "aif-c01" || question.id !== "aif-q009") return converted;

      // The pinned upstream revision pairs SSE-S3 with a KMS decrypt permission. AWS documents that
      // SSE-S3 needs no extra permission, so keep the answer ID but correct this local presentation.
      return {
        ...converted,
        stem: "A startup runs a chatbot built on an Amazon Bedrock foundation model (FM). The chatbot needs to read files in an Amazon S3 bucket that is protected with Amazon S3 managed keys (SSE-S3), yet every attempt to read them fails. What will resolve the issue?",
        options: converted.options.map((option) => option.id === "C"
          ? { ...option, text: "Grant the IAM role assumed by Amazon Bedrock permission to read the S3 objects" }
          : option),
        explanation: "Amazon Bedrock must access the objects through its configured service role. Ensure that the role—and the bucket policy, when applicable—allows the required object-read permission, including s3:GetObject. With SSE-S3, Amazon S3 decrypts objects transparently; no additional AWS KMS decrypt permission is required.\nPrompt engineering cannot grant file access. Removing sensitive details does not fix authorization. Making the bucket public is an unsafe and unnecessary change.",
        sources: [
          ...converted.sources,
          "https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html",
        ],
      };
    }),
  );
}
