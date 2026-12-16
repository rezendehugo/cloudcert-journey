import { VENDOR_DOMAINS } from "../shared/vendor-domains.ts";
import { certificationById } from "../shared/constants.ts";
export const SAA_C03_COMMUNITY_COMMIT = "68976650414b8465af0383ef51fc88d5618310ae";
export const SAA_C03_COMMUNITY_REPOSITORY = "https://github.com/zghanw/aws-solutions-architect-associate";
import type { Question } from "../shared/types.ts";
import { validateQuestion } from "../shared/validation.ts";

export const SAA_COMMUNITY_PACK_ID = `community-saa-c03-${SAA_C03_COMMUNITY_COMMIT.slice(0, 7)}`;
const IMPORTED_AT = "2026-12-15";
const GUIDE = certificationById("saa-c03").officialGuide;

interface UpstreamQuestion {
  id: string;
  d: number;
  q: string;
  o: string[];
  a: number[];
  r: string[];
}

interface ImportedDomain {
  repository: string;
  commit: string;
  domainId: number;
  sourcePath: string;
  verifiedAt: string;
  questions: UpstreamQuestion[];
}

function loadDomain(domainId: number): ImportedDomain {
  const path = `vendor/zghanw/saa-c03/domain${domainId}.json`;
  const imported = VENDOR_DOMAINS[path] as ImportedDomain;
  if (!imported) throw new Error(`Missing bank ${path}`);
  if (imported.repository !== SAA_C03_COMMUNITY_REPOSITORY || imported.commit !== SAA_C03_COMMUNITY_COMMIT || imported.domainId !== domainId) {
    throw new Error(`Unexpected SAA-C03 community bank provenance in ${path}`);
  }
  return imported;
}

function convert(upstream: UpstreamQuestion, imported: ImportedDomain): Question {
  const options = upstream.o.map((text, index) => ({ id: `o${index + 1}`, text }));
  const answerIds = upstream.a.map((index) => options[index]?.id);
  if (answerIds.some((id) => !id) || upstream.r.length !== options.length) {
    throw new Error(`Invalid upstream question data: ${upstream.id}`);
  }
  const correct = new Set(upstream.a);
  const sourcePath = imported.sourcePath;
  return validateQuestion({
    id: `zghanw:saa-c03:${upstream.id}`,
    certificationId: "saa-c03",
    packId: SAA_COMMUNITY_PACK_ID,
    domainId: upstream.d,
    objective: `domain-${upstream.d}`,
    type: answerIds.length > 1 ? "multiple_response" : "multiple_choice",
    difficulty: answerIds.length > 1 ? "discrimination" : "application",
    stem: upstream.q,
    options,
    correctAnswer: answerIds,
    explanation: upstream.a.map((index) => upstream.r[index]).join("\n\n"),
    distractorExplanations: Object.fromEntries(options.flatMap((option, index) => correct.has(index) ? [] : [[option.id, upstream.r[index]]])),
    sources: [
      `${SAA_C03_COMMUNITY_REPOSITORY}/blob/${SAA_C03_COMMUNITY_COMMIT}/${sourcePath}`,
      GUIDE,
    ],
    verifiedAt: imported.verifiedAt,
    provenance: {
      upstreamId: upstream.id,
      repository: SAA_C03_COMMUNITY_REPOSITORY,
      sourcePath,
      commitSha: SAA_C03_COMMUNITY_COMMIT,
      license: "MIT, Copyright © 2026 zghanw",
      importedAt: IMPORTED_AT,
      validationStatus: "upstream-maintained",
    },
  });
}

export const SAA_COMMUNITY_QUESTIONS: Question[] = certificationById("saa-c03").domains
  .flatMap((domain) => {
    const imported = loadDomain(domain.id);
    if (imported.questions.length !== [60, 52, 48, 40][domain.id - 1]) throw new Error(`Invalid SAA-C03 community domain ${domain.id} count`);
    return imported.questions.map((question) => convert(question, imported));
  });
