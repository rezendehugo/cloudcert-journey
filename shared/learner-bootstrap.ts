import type { Certification, ContentSection, ObjectiveCoverage } from "./types.ts";

export type LearnerCertification = Omit<Certification, "guideVersion" | "verifiedAt">;
export type LearnerContentSection = Omit<ContentSection, "verifiedAt" | "theory"> & {
  theory: Array<Omit<ContentSection["theory"][number], "objective">>;
};
export type LearnerCoverage = Omit<ObjectiveCoverage, "objective" | "verifiedAt">;

export function learnerCertifications(certifications: Certification[]): LearnerCertification[] {
  return certifications.map(({ guideVersion: _guideVersion, verifiedAt: _verifiedAt, ...certification }) => certification);
}

export function learnerContent(content: ContentSection[]): LearnerContentSection[] {
  return content.map(({ verifiedAt: _verifiedAt, theory, ...section }) => ({
    ...section,
    theory: theory.map(({ objective: _objective, ...item }) => item),
  }));
}

export function learnerCoverage(coverage: ObjectiveCoverage[]): LearnerCoverage[] {
  return coverage.map(({ objective: _objective, verifiedAt: _verifiedAt, ...item }) => item);
}

const hiddenKeys = new Set([
  "guideVersion", "verifiedAt", "publishedAt", "importedAt", "createdAt", "updatedAt",
  "objective", "provenance",
]);

/** Removes maintenance metadata from every learner-facing bootstrap branch. */
export function learnerPresentation<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => learnerPresentation(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .filter(([key]) => !hiddenKeys.has(key))
      .map(([key, item]) => [key, learnerPresentation(item)])) as T;
  }
  if (typeof value === "string") {
    return value.replace(/\bv\d+(?:\.\d+)+\b/gi, "").replace(/\s{2,}/g, " ").trim() as T;
  }
  return value;
}
