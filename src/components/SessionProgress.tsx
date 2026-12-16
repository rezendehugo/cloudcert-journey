import { useEffect, useRef } from "react";
import type { StudyLocale } from "../../shared/types.ts";

const COPY = {
  en: {
    navigation: "Question navigator",
    progress: "Exam progress",
    position: "Question position",
    questionMap: "Question map",
    answered: "answered",
    questionOf: (position: number, total: number) => `Question ${position} of ${total}`,
  },
  "pt-BR": {
    navigation: "Navegador de questões",
    progress: "Progresso da sessão",
    position: "Posição da questão",
    questionMap: "Mapa de questões",
    answered: "respondidas",
    questionOf: (position: number, total: number) => `Questão ${position} de ${total}`,
  },
} as const;

export function SessionProgress({ answered, questionCount, position, locale, mapOpen, onNavigate, onOpenMap }: {
  answered: number;
  questionCount: number;
  position: number;
  locale: StudyLocale;
  mapOpen: boolean;
  onNavigate: (position: number) => void;
  onOpenMap: () => void;
}) {
  const scrubberRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(position);
  const navigateRef = useRef(onNavigate);
  const wheelRemainder = useRef(0);
  positionRef.current = position;
  navigateRef.current = onNavigate;
  const copy = COPY[locale];

  useEffect(() => {
    const scrubber = scrubberRef.current;
    if (!scrubber) return;
    const pageDelta = scrubber.clientWidth;
    function onWheel(event: WheelEvent) {
      const x = event.deltaX * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? pageDelta : 1);
      const y = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? pageDelta : 1);
      const delta = Math.abs(x) > Math.abs(y) ? x : y;
      if (!delta) return;
      event.preventDefault();
      if (wheelRemainder.current && Math.sign(wheelRemainder.current) !== Math.sign(delta)) wheelRemainder.current = 0;
      wheelRemainder.current += delta;
      const steps = Math.trunc(wheelRemainder.current / 80);
      if (!steps) return;
      wheelRemainder.current -= steps * 80;
      const next = Math.max(0, Math.min(questionCount - 1, positionRef.current + steps));
      if (next !== positionRef.current) {
        positionRef.current = next;
        navigateRef.current(next);
      }
    }
    scrubber.addEventListener("wheel", onWheel, { passive: false });
    return () => scrubber.removeEventListener("wheel", onWheel);
  }, [questionCount]);

  function positionFromPointer(clientX: number, element: HTMLElement) {
    const bounds = element.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    const next = Math.round(ratio * (questionCount - 1));
    positionRef.current = next;
    navigateRef.current(next);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    positionFromPointer(event.clientX, event.currentTarget);
    const pointerId = event.pointerId;
    const element = event.currentTarget;
    const move = (nextEvent: PointerEvent) => {
      if (nextEvent.pointerId === pointerId) positionFromPointer(nextEvent.clientX, element);
    };
    const stop = (nextEvent: PointerEvent) => {
      if (nextEvent.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    let next = position;
    if (event.key === "ArrowLeft") next = position - 1;
    else if (event.key === "ArrowRight") next = position + 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = questionCount - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    next = Math.max(0, Math.min(questionCount - 1, next));
    positionRef.current = next;
    navigateRef.current(next);
  }

  const percentage = questionCount > 1 ? (position / (questionCount - 1)) * 100 : 0;
  const answeredPercentage = questionCount > 0 ? (answered / questionCount) * 100 : 0;

  return (
    <nav className="session-progress" aria-label={copy.navigation}>
      <div className="session-progress-inner">
        <div className="session-progress-summary">
          <span>{copy.progress}</span>
          <strong>{answered}/{questionCount} {copy.answered}</strong>
        </div>
        <div
          ref={scrubberRef}
          className="question-scrubber"
          role="slider"
          tabIndex={0}
          aria-label={`${copy.progress}: ${answered}/${questionCount} ${copy.answered}. ${copy.position}`}
          aria-valuemin={1}
          aria-valuemax={questionCount}
          aria-valuenow={position + 1}
          aria-valuetext={`${copy.questionOf(position + 1, questionCount)}; ${answered}/${questionCount} ${copy.answered}`}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
        >
          <span className="scrubber-track" aria-hidden="true">
            <i className="scrubber-answered" style={{ width: `${answeredPercentage}%` }} />
            {Array.from({ length: questionCount }, (_, index) => (
              <i className="scrubber-tick" key={index} style={{ left: `${questionCount > 1 ? index / (questionCount - 1) * 100 : 0}%` }} />
            ))}
            <i className="scrubber-thumb" style={{ left: `${percentage}%` }} />
          </span>
          <span className="scrubber-tooltip" aria-hidden="true">{copy.questionOf(position + 1, questionCount)}</span>
        </div>
        <button type="button" className="map-trigger" aria-haspopup="dialog" aria-expanded={mapOpen}
          onClick={onOpenMap}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
            <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
          </svg>
          {copy.questionMap}
        </button>
      </div>
    </nav>
  );
}
