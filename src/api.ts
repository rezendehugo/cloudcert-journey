import type {
  Attempt,
  AttemptResult,
  ContentSection,
  StartAttemptInput,
  SaveResponseInput,
  Certification,
  CertificationId,
  ObjectiveCoverage,
} from "../shared/types.ts";

export type LearnerCertification = Omit<Certification, "guideVersion" | "verifiedAt">;
export type LearnerContentSection = Omit<ContentSection, "verifiedAt" | "theory"> & {
  theory: Array<Omit<ContentSection["theory"][number], "objective">>;
};
export type LearnerCoverage = Omit<ObjectiveCoverage, "objective" | "verifiedAt">;
export interface BootstrapData {
  certifications: LearnerCertification[];
  content: LearnerContentSection[];
  banks: Record<CertificationId, {
    total: number;
    domains: Array<{ domainId: number; count: number }>;
  }>;
  activeAttempt: Attempt | null;
  recentResults: AttemptResult[];
}

type StudyApi = typeof import("./static-api.ts").staticApi;
async function loadStudyApi(): Promise<StudyApi> {
  return (await import("./static-api.ts")).staticApi;
}

const localApi: StudyApi = {
  listReviews: async (...args) => (await loadStudyApi()).listReviews(...args),
  reviewExportQuestions: async (...args) => (await loadStudyApi()).reviewExportQuestions(...args),
  reviewBatch: async (...args) => (await loadStudyApi()).reviewBatch(...args),
  addReview: async (...args) => (await loadStudyApi()).addReview(...args),
  gradeReview: async (...args) => (await loadStudyApi()).gradeReview(...args),
  bootstrap: async () => (await loadStudyApi()).bootstrap(),
  clearGuestData: async () => (await loadStudyApi()).clearGuestData(),
  startAttempt: async (input: StartAttemptInput) => (await loadStudyApi()).startAttempt(input),
  getAttempt: async (id: string) => (await loadStudyApi()).getAttempt(id),
  saveResponse: async (id: string, input: SaveResponseInput) => (await loadStudyApi()).saveResponse(id, input),
  saveNote: async (id: string, questionId: string, note: string) => (await loadStudyApi()).saveNote(id, questionId, note),
  checkAnswer: async (id: string, questionId: string) => (await loadStudyApi()).checkAnswer(id, questionId),
  submit: async (id: string) => (await loadStudyApi()).submit(id),
  getResult: async (id: string) => (await loadStudyApi()).getResult(id),
};

export const api: StudyApi = localApi;
