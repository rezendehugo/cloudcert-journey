import { useEffect, useRef } from "react";
import type { SafeQuestion, StudyLocale } from "../../shared/types.ts";

export function isQuestionAnswered(question: SafeQuestion): boolean {
  const response = question.response;
  if (response === null) return false;
  if (question.type === "matching") {
    return !Array.isArray(response) &&
      Boolean(question.matchPrompts?.length) &&
      Boolean(question.matchPrompts?.every((prompt) => Boolean(response[prompt.id])));
  }
  return Array.isArray(response) && response.length > 0;
}

const COPY = {
  en: {
    title: "Question map", close: "Close question map", answered: "Answered", unanswered: "Unanswered",
    flagged: "Flagged", current: "Current", question: "Question", hint: "Choose a question to return to it.",
  },
  "pt-BR": {
    title: "Mapa de questões", close: "Fechar mapa de questões", answered: "Respondida", unanswered: "Sem resposta",
    flagged: "Marcada", current: "Atual", question: "Questão", hint: "Selecione uma questão para voltar a ela.",
  },
} as const;

export function QuestionMapDrawer({ questions, position, locale, onClose, onNavigate }: {
  questions: SafeQuestion[];
  position: number;
  locale: StudyLocale;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const copy = COPY[locale];

  function dismiss() {
    if (dialogRef.current?.open) dialogRef.current.close();
    onClose();
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    closeRef.current?.focus();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="question-map-drawer"
      lang={locale}
      aria-labelledby="question-map-title"
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          dismiss();
          return;
        }
        if (event.key !== "Tab") return;
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
        }
      }}
    >
      <div className="map-drawer-header">
        <h2 id="question-map-title">{copy.title}</h2>
        <button ref={closeRef} type="button" className="map-close" aria-label={copy.close} onClick={dismiss}>×</button>
      </div>
      <p className="map-hint">{copy.hint}</p>
      <div className="map-legend">
        <span><i className="map-swatch answered" />{copy.answered}</span>
        <span><i className="map-swatch unanswered" />{copy.unanswered}</span>
        <span><i className="map-swatch current" />{copy.current}</span>
        <span><i className="map-swatch flagged" />{copy.flagged}</span>
      </div>
      <div className="map-grid">
        {questions.map((question, index) => {
          const answered = isQuestionAnswered(question);
          const current = index === position;
          const label = [`${copy.question} ${index + 1}`, answered ? copy.answered : copy.unanswered,
            current ? copy.current : "", question.flagged ? copy.flagged : ""].filter(Boolean).join(", ");
          return (
            <button key={question.id} type="button"
              className={[`map-number`, answered ? "answered" : "unanswered", current ? "current" : "", question.flagged ? "flagged" : ""].join(" ")}
              aria-label={label} aria-current={current ? "step" : undefined}
              onClick={() => onNavigate(index)}>{index + 1}</button>
          );
        })}
      </div>
    </dialog>
  );
}
