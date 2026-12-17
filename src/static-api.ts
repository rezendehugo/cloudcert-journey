import { createStudyService } from "../shared/study-service.ts";
import { staticQuestions } from "../shared/static-bank.ts";
import { PUBLIC_CONTENT } from "../server/public-content.ts";
import { indexedStudyStore } from "./study-store.ts";
import { clearNoteDrafts, forgetNoteDraft, noteDrafts } from "./note-recovery.ts";

const deploymentPath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
const service = createStudyService(
  indexedStudyStore(`cloud-certification-lab:${deploymentPath}:v1`),
  staticQuestions,
  Date.now,
  PUBLIC_CONTENT,
);

export const staticApi = {
  ...service,
  async bootstrap() {
    for (const draft of noteDrafts()) {
      try {
        const attempt = await service.getAttempt(draft.attemptId);
        if (attempt.status === "submitted") {
          forgetNoteDraft(draft.attemptId, draft.questionId, draft.note);
          continue;
        }
        await service.saveNote(draft.attemptId, draft.questionId, draft.note);
        forgetNoteDraft(draft.attemptId, draft.questionId, draft.note);
      } catch {
        // Keep the draft available for a later recovery attempt.
      }
    }
    return service.bootstrap();
  },
  async saveNote(id: string, questionId: string, note: string) {
    const result = await service.saveNote(id, questionId, note);
    forgetNoteDraft(id, questionId, note);
    return result;
  },
  async clearGuestData() {
    const result = await service.clearGuestData();
    clearNoteDrafts();
    return result;
  },
};
