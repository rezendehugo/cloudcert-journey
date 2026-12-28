export type CertificationId = "aif-c01" | "clf-c02" | "aib-c01" | "saa-c03";
export type DomainId = number;
export type QuestionType =
  | "multiple_choice"
  | "multiple_response"
  | "ordering"
  | "matching";
export type Difficulty = "recall" | "application" | "discrimination";
export type AttemptMode = "practice" | "simulation";
export type AttemptStatus = "active" | "submitted" | "expired";

export interface Domain {
  id: DomainId;
  title: string;
  weight: number;
  summary: string;
  color: string;
}

export interface ExamGuideUpdate {
  id: string;
  certificationId: CertificationId;
  guideVersion: string;
  publishedAt: string;
  verifiedAt: string;
  source: string;
  summary: string;
  domains: Array<{
    domainId: DomainId;
    addedFocus: string[];
    removedFocus: string[];
    studyActions: string[];
  }>;
}

export interface ObjectiveCoverage {
  certificationId: CertificationId;
  domainId: DomainId;
  objective: string;
  label: string;
  status: "added" | "updated";
  learnSections: number;
  questionCount: number;
  source: string;
  verifiedAt: string;
}

export interface Certification {
  id: CertificationId;
  name: string;
  shortName: string;
  level: "foundational" | "associate" | "professional" | "specialty" | "business";
  examQuestionCount: number;
  examDurationMinutes: number;
  passingScore: number;
  scoringScale: string;
  scoredQuestionCount: number | null;
  domains: Domain[];
  officialGuide: string;
  guideVersion: string;
  verifiedAt: string;
}

export interface ContentSection {
  id: string;
  certificationId: CertificationId;
  domainId: DomainId;
  title: string;
  overview: string;
  topics: string[];
  theory: TheorySection[];
  comparisons: Array<{ label: string; value: string }>;
  traps: string[];
  recall: string[];
  sources: string[];
  verifiedAt: string;
}

export interface TheorySection {
  id: string;
  title: string;
  objective: string;
  summary: string;
  paragraphs: string[];
  keyPoints: string[];
  examFocus: string;
}

export interface Option {
  id: string;
  text: string;
}

export interface MatchPrompt {
  id: string;
  text: string;
}

export interface MatchChoice {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  certificationId: CertificationId;
  packId: string;
  domainId: DomainId;
  objective: string;
  type: QuestionType;
  difficulty: Difficulty;
  stem: string;
  options: Option[];
  matchPrompts?: MatchPrompt[];
  matchChoices?: MatchChoice[];
  correctAnswer: string[] | Record<string, string>;
  explanation: string;
  distractorExplanations: Record<string, string>;
  sources: string[];
  verifiedAt: string;
  provenance?: {
    upstreamId: string;
    repository: string;
    sourcePath: string;
    commitSha: string;
    license: string;
    importedAt: string;
    validationStatus: "upstream-maintained" | "aws-verified";
  };
}

export interface SafeQuestion extends Omit<Question, "correctAnswer" | "distractorExplanations"> {
  note?: string;
  position: number;
  flagged: boolean;
  response: string[] | Record<string, string> | null;
  confidence: "low" | "medium" | "high" | null;
  checked?: boolean;
  feedback?: QuestionFeedback;
}

export interface QuestionFeedback {
  correct: boolean;
  correctAnswer: Question["correctAnswer"];
  explanation: string;
  distractorExplanations: Record<string, string>;
}

export interface Attempt {
  id: string;
  certificationId: CertificationId;
  mode: AttemptMode;
  status: AttemptStatus;
  questionCount: number;
  durationSeconds: number | null;
  startedAt: string;
  deadlineAt: string | null;
  submittedAt: string | null;
  questions: SafeQuestion[];
}

export interface AttemptResult {
  attemptId: string;
  certificationId: CertificationId;
  mode: AttemptMode;
  score: number;
  scoredTotal: number;
  percentage: number;
  unanswered: number;
  elapsedSeconds: number;
  readiness: "strong" | "developing" | "review";
  domainScores: Array<{
    domainId: DomainId;
    correct: number;
    total: number;
    percentage: number;
  }>;
  recommendations: string[];
  questions: Array<SafeQuestion & { feedback: QuestionFeedback; scored: boolean }>;
}

export interface StartAttemptInput {
  mode: AttemptMode;
  certificationId: CertificationId;
  domainIds?: DomainId[];
  questionCount?: number;
  timed?: boolean;
  mixed?: boolean;
  durationMinutes?: number;
}

export interface SaveResponseInput {
  questionId: string;
  response: string[] | Record<string, string> | null;
  confidence?: "low" | "medium" | "high";
  flagged?: boolean;
}

export interface BankImport {
  version: 1;
  exportedAt?: string;
  questions: Question[];
}

export interface SourcePack {
  id: string;
  certificationId: CertificationId;
  name: string;
  enabled: boolean;
  questionCount: number;
  repository?: string;
  commitSha?: string;
  license?: string;
}

export type StudyLocale = "en" | "pt-BR";
export type MappingEvidence = "aws-documented" | "architecture-level" | "representative-family";
export type ProgressItem = "theory" | "lab" | "quiz" | "metrics" | "awsMapping";

export interface LocalizedText { en: string; "pt-BR": string }
export interface AwsCapabilityMapping {
  service: string;
  capability: LocalizedText;
  evidence: MappingEvidence;
  limitation: LocalizedText;
  source: string;
}
export interface AlgorithmLab {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  concepts: string[];
  available: boolean;
}
export interface AlgorithmChallenge {
  id:string; moduleId:string; difficulty:"easy"|"medium"|"hard"; title:LocalizedText; prompt:LocalizedText;
  starterCode:string; referenceSolution:string; hints:LocalizedText[]; sampleInput:string; sampleOutput:string;
  mathQuestion:LocalizedText; expectedAnswer:number; tolerance:number; concepts:string[];
}
export interface AlgorithmModule {
  id: string;
  week: number;
  family: string;
  title: LocalizedText;
  summary: LocalizedText;
  prerequisites: LocalizedText[];
  intuition: LocalizedText;
  equations: Array<{ label: string; expression: string; explanation: LocalizedText }>;
  pseudocode: string[];
  complexity: LocalizedText;
  assumptions: LocalizedText[];
  failureModes: LocalizedText[];
  metrics: string[];
  labs: AlgorithmLab[];
  mappings: AwsCapabilityMapping[];
  recall: LocalizedText[];
  sources: string[];
  verifiedAt: string;
}
export interface ModuleProgress {
  moduleId: string;
  completed: ProgressItem[];
  reflection: string;
  quizScore: number | null;
  updatedAt: string;
}
export interface LabRun {
  id: string;
  moduleId: string;
  labId: string;
  status: "passed" | "failed" | "error";
  metrics: Record<string, number>;
  assertions: Array<{ label: string; passed: boolean }>;
  output: string;
  durationMs: number;
  seed: number;
  runtime: string;
  createdAt: string;
}
export interface StudyRoadmap {
  version: 1;
  weeklyHours: "6-8";
  modules: AlgorithmModule[];
  challenges: AlgorithmChallenge[];
  progress: ModuleProgress[];
  recentLabRuns: LabRun[];
}
