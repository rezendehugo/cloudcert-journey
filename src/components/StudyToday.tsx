import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ReviewCard, ReviewItem } from "../../shared/review.ts";
import type { Question, StudyLocale } from "../../shared/types.ts";
import { api } from "../api.ts";
import { localizeSafeQuestion } from "../localization/questions.pt-BR.ts";
import { QuestionInput } from "./QuestionInput.tsx";

export function StudyToday({ cards, locale, busy, onReview, onPractice, tools }: {
  cards: ReviewCard[];
  locale: StudyLocale;
  busy: boolean;
  onReview: () => void;
  onPractice: () => void;
  tools?: ReactNode;
}) {
  const pt = locale === "pt-BR";
  const now = Date.now();
  const due = cards.filter((card) => card.dueAt <= now).length;
  const next = cards[0];
  return (
    <section className="study-today" aria-labelledby="study-today-title">
      <div>
        <h2 id="study-today-title">{pt ? "Estudo de hoje" : "Study Today"}</h2>
        <p>{due ? (pt ? `${due} para revisar` : `${due} due for review`)
          : next ? (pt ? "Próxima revisão em " : "Next review on ") + new Date(next.dueAt).toLocaleDateString(locale)
          : (pt ? "Nenhuma revisão pendente" : "No reviews due")}</p>
        <div className="study-today-actions">
          {due > 0 && <button className="button primary" disabled={busy} onClick={onReview}>{pt ? "Iniciar revisão" : "Start review"}</button>}
          <button className={due ? "button secondary" : "button primary"} disabled={busy} onClick={onPractice}>{pt ? "Prática mista" : "Mixed practice"} · 10</button>
        </div>
      </div>
      {tools}
    </section>
  );
}

export function ReviewSession({ items, locale, onExit, tools }: {
  items: ReviewItem[];
  locale: StudyLocale;
  onExit: () => void;
  tools?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [response, setResponse] = useState<Question["correctAnswer"] | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof api.gradeReview>>>();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const check = useRef<HTMLButtonElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const pt = locale === "pt-BR";
  const item = items[index];
  useEffect(() => { heading.current?.focus(); }, [index]);
  useEffect(() => { if (revealed) check.current?.focus(); }, [revealed]);
  useEffect(() => { if (result) feedbackHeading.current?.focus(); }, [result]);
  if (!item) return null;
  const question = localizeSafeQuestion(item.question, locale);
  const complete = response && (Array.isArray(response)
    ? response.length > 0 && (question.type !== "ordering" || response.length === question.options.length)
    : question.matchPrompts?.every((prompt) => Boolean(response[prompt.id])));
  const feedback = result && localizeSafeQuestion({ ...item.question, feedback: result.feedback }, locale).feedback;

  async function grade() {
    if (!item || !response || !complete || pending || result) return;
    setPending(true);
    setFailed(false);
    try { setResult(await api.gradeReview(item, response)); }
    catch { setFailed(true); }
    finally { setPending(false); }
  }

  function next() {
    if (index + 1 >= items.length) { onExit(); return; }
    setIndex(index + 1);
    setResponse(null);
    setResult(undefined);
    setRevealed(false);
    setFailed(false);
  }

  return (
    <main className="page narrow">
      <header className="study-today-actions">
        <button className="button secondary" disabled={pending} onClick={onExit}>{pt ? "Voltar ao estudo" : "Back to study"}</button>
        {tools}
      </header>
      <article className="question-panel">
        <p>{pt ? "Revisão" : "Review"} · {index + 1}/{items.length}</p>
        <h1 ref={heading} tabIndex={-1}>{question.stem}</h1>
        {!revealed && <button className="button primary" onClick={() => setRevealed(true)}>{pt ? "Mostrar opções" : "Reveal answer controls"}</button>}
        {revealed && <QuestionInput question={question} response={response} disabled={pending || Boolean(result)} onChange={setResponse} locale={locale} />}
        {revealed && !result && <button ref={check} className="button primary" aria-disabled={!complete || pending} onClick={() => void grade()}>{pt ? "Conferir resposta" : "Check answer"}</button>}
        {failed && <p role="alert">{pt ? "Não foi possível salvar. Tente novamente ou reabra a revisão." : "Could not save. Try again or reopen the review queue."}</p>}
        {result && feedback && <section>
          <h2 ref={feedbackHeading} tabIndex={-1}>{feedback.correct ? (pt ? "Correta" : "Correct") : (pt ? "Revise esta questão" : "Review this answer")}</h2>
          <p>{feedback.explanation}</p>
          <ul>{question.sources.filter((url) => /^https?:\/\//i.test(url)).map((url) => <li key={url}><a href={url}>{url}</a></li>)}</ul>
          <p>{pt ? "Qual pista indicava a melhor resposta?" : "What clue pointed to the best answer?"}</p>
          <p>{pt ? "Próxima revisão em " : "Next review on "}{new Date(result.dueAt).toLocaleDateString(locale)}</p>
          <button className="button primary" onClick={next}>{index + 1 < items.length ? (pt ? "Próxima" : "Next") : (pt ? "Concluir revisão" : "Finish review")}</button>
        </section>}
      </article>
    </main>
  );
}
