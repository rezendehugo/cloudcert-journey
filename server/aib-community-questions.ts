import { VENDOR_DOMAINS } from "../shared/vendor-domains.ts";
import { AIB_C01_COMMUNITY_COMMIT, AIB_C01_COMMUNITY_REPOSITORY, certificationById } from "../shared/constants.ts";
import type { Question } from "../shared/types.ts";
import { validateQuestion } from "../shared/validation.ts";

export const AIB_COMMUNITY_PACK_ID = `community-aib-c01-${AIB_C01_COMMUNITY_COMMIT.slice(0, 7)}`;
const IMPORTED_AT = "2026-12-01";
const GUIDE = certificationById("aib-c01").officialGuide;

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
  const path = `vendor/zghanw/aib-c01/domain${domainId}.json`;
  const imported = VENDOR_DOMAINS[path] as ImportedDomain;
  if (!imported) throw new Error(`Missing bank ${path}`);
  if (imported.repository !== AIB_C01_COMMUNITY_REPOSITORY || imported.commit !== AIB_C01_COMMUNITY_COMMIT || imported.domainId !== domainId) {
    throw new Error(`Unexpected AIB-C01 community bank provenance in ${path}`);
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
    id: `zghanw:aib-c01:${upstream.id}`,
    certificationId: "aib-c01",
    packId: AIB_COMMUNITY_PACK_ID,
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
      `${AIB_C01_COMMUNITY_REPOSITORY}/blob/${AIB_C01_COMMUNITY_COMMIT}/${sourcePath}`,
      GUIDE,
    ],
    verifiedAt: imported.verifiedAt,
    provenance: {
      upstreamId: upstream.id,
      repository: AIB_C01_COMMUNITY_REPOSITORY,
      sourcePath,
      commitSha: AIB_C01_COMMUNITY_COMMIT,
      license: "MIT, Copyright © 2026 zghanw",
      importedAt: IMPORTED_AT,
      validationStatus: "upstream-maintained",
    },
  });
}

export const AIB_COMMUNITY_QUESTIONS: Question[] = certificationById("aib-c01").domains
  .flatMap((domain) => {
    const imported = loadDomain(domain.id);
    if (imported.questions.length !== 85) throw new Error(`AIB-C01 community domain ${domain.id} must contain 85 questions`);
    return imported.questions.map((question) => convert(question, imported));
  });
