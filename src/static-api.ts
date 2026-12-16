import { createStudyService } from "../shared/study-service.ts";
import { staticQuestions } from "../shared/static-bank.ts";
import { PUBLIC_CONTENT } from "../server/public-content.ts";
import { indexedStudyStore } from "./study-store.ts";

const deploymentPath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
export const staticApi = createStudyService(
  indexedStudyStore(`cloud-certification-lab:${deploymentPath}:v1`),
  staticQuestions,
  Date.now,
  PUBLIC_CONTENT,
);
