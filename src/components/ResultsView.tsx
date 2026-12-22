import { shouldSuggestExam } from "../simulation-readiness.ts";
import { AnkiExport } from "./AnkiExport.tsx";
import { questionCard } from "../anki-export.ts";
import type { ReviewCard } from "../../shared/review.ts";
import { useState } from "react";
import type { AttemptResult, CertificationId, DomainId, StudyLocale } from "../../shared/types.ts";
import type { LearnerCertification } from "../api.ts";
import { buildAiStudyBrief, downloadText, flaggedFocus, localizeRecommendation } from "../resultExport.ts";
import { localizedDomainName } from "../localization/content.pt-BR.ts";
import { hasLocalizedSafeQuestion, localizeSafeQuestion } from "../localization/questions.pt-BR.ts";

export function ResultsView({
  result,
  reviewCards,
  onReview,
  onAddReview,
  history,
  certifications,
  onSelect,
  onPracticeDomain,
  locale,
}: {
  result: AttemptResult | null;
  reviewCards: ReviewCard[];
  onReview: (id: CertificationId) => void;
  onAddReview: (id: CertificationId, questionId: string) => void;
  history: AttemptResult[];
  certifications: LearnerCertification[];
  onSelect: (id: string) => void;
  onPracticeDomain: (certificationId: CertificationId, domainId: DomainId) => void;
  locale: StudyLocale;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [includeNotes, setIncludeNotes] = useState(true);
  const pt = locale === "pt-BR";
  if (!result) {
    return (
      <div className="page narrow" lang={locale}>
        <header className="page-header">
          <span className="eyebrow">{pt ? "Resultados" : "Results"}</span>
          <h1>{pt ? "Nenhuma sessão concluída ainda." : "No completed session yet."}</h1>
          <p>{pt ? "Seu histórico de práticas e simulados aparecerá aqui." : "Your practice and simulation history will appear here."}</p>
        </header>
      </div>
    );
  }
  const certification = certifications.find((item) => item.id === result.certificationId);
  const flagged = flaggedFocus(result);
  const reviewIds = new Set(reviewCards.map((card) => card.questionId));
  const priority = result.questions.filter((question) => question.response !== null && (!question.feedback.correct || question.confidence === "low"));
  return (
    <div className="page" lang={locale}>
      <header className="result-hero">
        <div className={`score-ring ${result.readiness}`}>
          <strong>{result.percentage}%</strong>
          <span>{pt ? "percentual bruto de prática" : "raw practice score"}</span>
        </div>
        <div>
          <span className="eyebrow">
            {result.mode === "simulation" ? (pt ? "Simulado concluído" : "Simulation complete") : (pt ? "Prática concluída" : "Practice complete")}
          </span>
          <h1>{readinessTitle(result.readiness, locale)}</h1>
          <p>
            {pt
              ? `${result.score} de ${result.scoredTotal} questões pontuadas corretas · ${result.unanswered} sem resposta · ${formatDuration(result.elapsedSeconds, locale)}`
              : `${result.score} of ${result.scoredTotal} scored questions correct · ${result.unanswered} unanswered · ${formatDuration(result.elapsedSeconds, locale)}`}
          </p>
          <small>
            {pt
              ? "A AWS informa uma pontuação escalonada de 100 a 1.000. Este resultado local é um percentual bruto de prática e não prevê a pontuação oficial."
              : "AWS reports a scaled 100–1,000 score. This local result is a raw practice percentage and does not predict an official score."}
          </small>
          {shouldSuggestExam(result.mode, result.percentage) && <div className="schedule-encouragement">
            <p>{pt ? "Você atingiu 65% nesta prática. Considere agendar sua prova e continue revisando seus pontos fracos." : "You reached 65% on this practice simulation. Consider scheduling your exam and keep reviewing your weak areas."}</p>
            <a href="https://aws.amazon.com/certification/" target="_blank" rel="noreferrer">{pt ? "Explorar o agendamento da prova AWS" : "Explore AWS exam scheduling"}</a>
          </div>}
          <div className="result-export-actions">
            <label className="export-notes-option"><input type="checkbox" data-testid="include-report-notes" checked={includeNotes} onChange={(event) => setIncludeNotes(event.target.checked)} />{pt ? "Incluir minhas anotações" : "Include my notes"}</label>
            <button
              className="button export-primary"
              onClick={() => downloadText(`${result.certificationId}-study-report-${result.attemptId.slice(0, 8)}${pt ? "-pt-BR" : ""}.md`, buildAiStudyBrief(result, locale, { includeNotes }), "text/markdown")}
            >
              {pt ? "Baixar relatório de estudo" : "Download study report"}
            </button>
            <AnkiExport key={`${result.attemptId}:${locale}`} locale={locale} allowNotes
              filename={`${result.certificationId}-attempt-${result.attemptId.slice(0, 8)}-${locale}.tsv`}
              loadCards={(notes) => result.questions.filter((question) => question.flagged ||
                (question.response !== null && (!question.feedback.correct || question.confidence === "low")))
                .map((question) => questionCard(question, locale, notes))} />
          </div>
        </div>
      </header>

      <section className="study-today" aria-label={pt ? "Próxima revisão" : "Review next"}>
        <div>
          <h2>{pt ? "Próxima revisão" : "Review next"}</h2>
          {certification?.domains.map((domain) => {
            const count = priority.filter((question) => question.domainId === domain.id).length;
            return count > 0 && <p key={domain.id}>{pt ? localizedDomainName(result.certificationId, domain.id, domain.title) : domain.title} · {count}</p>;
          })}
          <button className="button secondary" onClick={() => onReview(result.certificationId)}>{pt ? "Abrir fila de revisão" : "Open review queue"}</button>
        </div>
      </section>
      <div className="result-layout">
        <section>
          <div className="section-heading compact-heading">
            <div>
              <span className="eyebrow">{pt ? "Desempenho por domínio" : "Domain performance"}</span>
              <h2>{pt ? "Onde focar a seguir" : "Where to focus next"}</h2>
            </div>
          </div>
          <div className="domain-results">
            {result.domainScores.map((score) => {
              const domain = certification?.domains.find((item) => item.id === score.domainId);
              return (
                <article key={score.domainId}>
                  <div>
                    <strong>{domain ? (pt ? localizedDomainName(result.certificationId, domain.id, domain.title) : domain.title) : undefined}</strong>
                  </div>
                  <div className="bar"><span style={{ width: `${score.percentage}%` }} /></div>
                  <strong>{score.percentage}%</strong>
                  <button className="text-button result-practice" onClick={() => onPracticeDomain(result.certificationId, score.domainId)}>
                    {pt ? "Praticar este domínio" : "Practice this domain"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
        <aside className="recommendations">
          <span className="eyebrow">{pt ? "Revisão recomendada" : "Recommended review"}</span>
          <ol lang={pt ? "pt-BR" : "en"}>{result.recommendations.map((item) => <li key={item}>{pt ? localizeRecommendation(item, result.certificationId) : item}</li>)}</ol>
          <p>{pt ? "Meta de preparo: dois simulados novos com pelo menos 80%, sem nenhum domínio abaixo de 70%." : "Readiness target: two fresh mocks at 80% or higher, with no domain below 70%."}</p>
        </aside>
      </div>

      {flagged.length > 0 && (
        <section className="flagged-focus" aria-labelledby="flagged-focus-title">
          <div className="section-heading compact-heading">
            <div>
              <span className="eyebrow">{pt ? "Prioridades escolhidas por você" : "Learner-selected priorities"}</span>
              <h2 id="flagged-focus-title">{pt ? "Marcadas para revisão focada" : "Flagged for focused review"}</h2>
            </div>
            <strong>{pt ? `${flagged.length} ${flagged.length === 1 ? "questão" : "questões"}` : `${flagged.length} question${flagged.length === 1 ? "" : "s"}`}</strong>
          </div>
          <div className="flagged-focus-grid">
            {flagged.map((item) => (
              <article key={item.questionId}>
                <span className={`priority-badge ${item.priority}`}>{item.priority}</span>
                <strong>{pt ? "Foco da revisão" : "Review focus"}</strong>
                <p lang={pt ? "pt-BR" : "en"}>{pt
                  ? localizeSafeQuestion(result.questions.find((question) => question.id === item.questionId)!, locale).stem
                  : item.stem}</p>
                <small>{pt
                  ? `${item.answered ? (item.correct ? "Marcada e correta" : "Marcada e incorreta") : "Marcada e sem resposta"} · Confiança: ${confidenceLabel(item.confidence, locale)}`
                  : `${item.answered ? (item.correct ? "Flagged and correct" : "Flagged and incorrect") : "Flagged and unanswered"} · Confidence: ${item.confidence ?? "not set"}`}</small>
              </article>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-heading compact-heading">
          <div>
              <span className="eyebrow">{pt ? "Revisão das respostas" : "Answer review"}</span>
              <h2>{pt ? "Transforme erros e dúvidas em pistas para lembrar." : "Turn errors and guesses into retrieval cues."}</h2>
          </div>
        </div>
        <div className="review-list">
          {result.questions.map((question, index) => (
            <article key={question.id} className="review-item">
              <button
                className="review-summary"
                onClick={() => setExpanded(expanded === question.id ? null : question.id)}
                aria-expanded={expanded === question.id}
              >
                <span className={question.feedback.correct ? "status-dot correct" : "status-dot incorrect"}>
                  {question.feedback.correct ? "✓" : "×"}
                </span>
                <span>
                  <strong>{pt ? `Questão ${index + 1}` : `Question ${index + 1}`}</strong>
                  <small lang={pt && hasLocalizedSafeQuestion(question) ? "pt-BR" : "en"}>{pt ? localizeSafeQuestion(question, locale).stem : question.stem}</small>
                </span>
                {!question.scored && <span className="experimental-label">{pt ? "Não pontuada" : "Unscored"}</span>}
                <span>{expanded === question.id ? "−" : "+"}</span>
              </button>
              {expanded === question.id && (
                <div className="review-detail">
                  {reviewIds.has(question.id) ? <span>{pt ? "Revisão agendada" : "Review scheduled"}</span> :
                    <button className="button secondary compact" onClick={() => onAddReview(result.certificationId, question.id)}>{pt ? "Adicionar à revisão" : "Add to review"}</button>}
                  <p lang={pt && hasLocalizedSafeQuestion(question) ? "pt-BR" : "en"}>{pt ? localizeSafeQuestion(question, locale).feedback?.explanation : question.feedback.explanation}</p>
                  <span>{pt ? "Fonte" : "Source"}: {question.sources.join(" · ")}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      </section>

      {history.length > 1 && (
        <section>
          <div className="section-heading compact-heading">
            <div><span className="eyebrow">{pt ? "Histórico" : "History"}</span><h2>{pt ? "Tentativas recentes" : "Recent attempts"}</h2></div>
          </div>
          <div className="history-row">
            {history.map((item) => (
              <button key={item.attemptId} className={item.attemptId === result.attemptId ? "selected" : ""} onClick={() => onSelect(item.attemptId)} aria-current={item.attemptId === result.attemptId ? "true" : undefined}>
                <strong>{item.percentage}%</strong>
                <span>{certifications.find((certification) => certification.id === item.certificationId)?.shortName ?? item.certificationId.toUpperCase()} · {pt ? (item.mode === "simulation" ? "simulado" : "prática") : item.mode}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function readinessTitle(readiness: AttemptResult["readiness"], locale: StudyLocale): string {
  if (locale === "pt-BR") {
    if (readiness === "strong") return "Boa base para sua primeira tentativa.";
    if (readiness === "developing") return "Você está perto — reforce os domínios mais frágeis.";
    return "Use este resultado para orientar a próxima sessão.";
  }
  if (readiness === "strong") return "Strong first-pass readiness.";
  if (readiness === "developing") return "Close—repair the weakest domains.";
  return "Use this result to focus your next session.";
}

function formatDuration(seconds: number, locale: StudyLocale): string {
  const minutes = Math.floor(seconds / 60);
  return locale === "pt-BR" ? `${minutes} min ${seconds % 60} s` : `${minutes} min ${seconds % 60} sec`;
}

function confidenceLabel(confidence: "low" | "medium" | "high" | null, locale: StudyLocale): string {
  if (locale === "en") return confidence ?? "not set";
  if (confidence === "low") return "baixa";
  if (confidence === "medium") return "média";
  if (confidence === "high") return "alta";
  return "não informada";
}
