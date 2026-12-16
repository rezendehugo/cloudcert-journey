import type { SafeQuestion, StudyLocale } from "../../shared/types.ts";
export interface QuestionCopy { stem: string; options: Record<string, string>; explanation: string; matchChoices?: Record<string, string> }
let translations: Record<string, QuestionCopy> = {};
export function registerGeneratedQuestionTranslations(copy: Record<string, QuestionCopy>) { translations = copy; }
export function hasLocalizedSafeQuestion(question: Pick<SafeQuestion, "id">) { return Boolean(translations[question.id]); }
export function localizeSafeQuestion(question: SafeQuestion, locale: StudyLocale): SafeQuestion {
  const copy = locale === "pt-BR" ? translations[question.id] : undefined;
  if (!copy) return question;
  return { ...question, stem: copy.stem,
    options: question.options.map(option => ({ ...option, text: copy.options[option.id] ?? option.text })),
    matchPrompts: question.matchPrompts?.map(prompt => ({ ...prompt, text: copy.options[prompt.id] ?? prompt.text })),
    matchChoices: question.matchChoices?.map(choice => ({ ...choice, text: copy.matchChoices?.[choice.id] ?? choice.text })),
    feedback: question.feedback ? { ...question.feedback, explanation: copy.explanation } : undefined };
}
