import generatedAifTranslations from "./generated/cloudcertprep-aif-c01.pt-BR.json" with { type: "json" };
import generatedClfTranslations from "./generated/cloudcertprep-clf-c02.pt-BR.json" with { type: "json" };
import type { QuestionCopy } from "./questions.pt-BR.ts";

export function generatedQuestionTranslations(): Record<string, QuestionCopy> {
  return {
    ...Object.fromEntries(Object.entries(generatedAifTranslations).map(([id, copy]) => [`cloudcertprep:aif-c01:${id}`, copy])),
    ...Object.fromEntries(Object.entries(generatedClfTranslations).map(([id, copy]) => [`cloudcertprep:clf-c02:${id}`, copy])),
  } as Record<string, QuestionCopy>;
}
