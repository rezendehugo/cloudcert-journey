import { useEffect, useState } from "react";
import type {
  AttemptMode,
  DomainId,
  StartAttemptInput,
  StudyLocale,
} from "../../shared/types.ts";
import type { LearnerCertification } from "../api.ts";
import { localizedDomainName } from "../localization/content.pt-BR.ts";

export function SetupView({
  mode,
  onStart,
  busy,
  certification,
  initialDomainIds,
  locale,
}: {
  mode: AttemptMode;
  onStart: (input: StartAttemptInput) => void;
  busy: boolean;
  certification: LearnerCertification;
  initialDomainIds?: DomainId[];
  locale: StudyLocale;
}) {
  const allDomainIds = certification.domains.map((domain) => domain.id);
  const [domainIds, setDomainIds] = useState<DomainId[]>(initialDomainIds ?? allDomainIds);
  const [questionCount, setQuestionCount] = useState(20);
  const [timed, setTimed] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const simulation = mode === "simulation";
  const pt = locale === "pt-BR";

  useEffect(() => {
    setDomainIds(initialDomainIds ?? allDomainIds);
  }, [certification.id, initialDomainIds]);

  function toggleDomain(id: DomainId) {
    setDomainIds((current) =>
      current.includes(id)
        ? current.length === 1
          ? current
          : current.filter((item) => item !== id)
        : [...current, id].sort(),
    );
  }

  function start() {
    onStart(
      simulation
        ? { mode: "simulation", certificationId: certification.id }
        : {
            mode: "practice",
            certificationId: certification.id,
            domainIds,
            questionCount,
            timed,
            durationMinutes,
          },
    );
  }

  return (
    <div className={simulation ? "page narrow simulation-page" : "page narrow"} lang={locale}>
      <header className="page-header">
        <span className="eyebrow">{simulation ? (pt ? "Simulado" : "Exam simulation") : (pt ? "Prática" : "Practice")}</span>
        <h1>
          {simulation
            ? pt ? "Pratique no ritmo da prova." : "Rehearse the real exam rhythm."
            : pt ? "Monte uma sessão de estudo focada." : "Shape a focused retrieval session."}
        </h1>
        <p>
          {simulation
            ? pt ? "Respostas e explicações ficam ocultas até você finalizar ou o tempo acabar." : "Answers and explanations stay hidden until you submit or time expires."
            : pt ? "Confirme cada resposta para receber feedback imediato com indicação das fontes." : "Commit each answer to see immediate, source-mapped feedback."}
        </p>
      </header>

      {simulation ? (
        <section className="setup-card simulation-setup">
          <div className="exam-lockup">
            <h2>{pt ? `Simulado completo — ${certification.shortName}` : `Full ${certification.shortName} simulation`}</h2>
            <div className="exam-question-count">
              <strong>{certification.examQuestionCount}</strong>
              <small>{pt ? "questões" : "questions"}</small>
            </div>
          </div>
          <div className="simulation-facts">
            <div><strong>{certification.examDurationMinutes} {pt ? "min" : "min"}</strong><span>{pt ? "Cronômetro regressivo" : "Countdown timer"}</span></div>
            <div><strong>{certification.scoredQuestionCount === null ? certification.examQuestionCount : `${certification.scoredQuestionCount} + ${certification.examQuestionCount - certification.scoredQuestionCount}`}</strong><span>{certification.scoredQuestionCount === null ? (pt ? "O app pontua todas; o guia não informa itens não pontuados" : "App scores all; guide does not specify unscored items") : pt ? "Pontuadas + não pontuadas ocultas" : "Scored + hidden unscored"}</span></div>
            <div><strong>{certification.domains.length} {pt ? "domínios" : "domains"}</strong><span>{pt ? "Distribuição oficial por peso" : "Official weighted mix"}</span></div>
          </div>
          <ul className="compact-list">
            <li>{pt ? "Você pode marcar questões para revisão e navegar livremente entre elas." : "You can flag questions and move freely through the navigator."}</li>
            <li>{pt ? "Questões sem resposta contam como incorretas; não há penalidade por tentativa." : "Unanswered questions are scored as incorrect; there is no guessing penalty."}</li>
            <li>{pt ? "O app mostra seu percentual bruto de prática, não uma pontuação escalonada da AWS estimada." : "The app reports raw practice performance, not an invented AWS scaled score."}</li>
          </ul>
        </section>
      ) : (
        <section className="setup-card">
          <fieldset>
            <legend>{pt ? "Escolha os domínios" : "Choose domains"}</legend>
            <div className="check-grid">
              {certification.domains.map((domain) => (
                <label key={domain.id} className="check-card">
                  <input
                    type="checkbox"
                    checked={domainIds.includes(domain.id)}
                    onChange={() => toggleDomain(domain.id)}
                  />
                  <span>
                    <strong>{pt ? localizedDomainName(certification.id, domain.id, domain.title) : domain.title}</strong>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="control-grid">
            <label>
              <span>{pt ? "Número de questões" : "Number of questions"}</span>
              <select
                value={questionCount}
                onChange={(event) => setQuestionCount(Number(event.target.value))}
              >
                {[10, 15, 20, 30, 40, 50, 65, 85].filter((value) => value <= certification.examQuestionCount).map((value) => (
                  <option key={value} value={value}>{value} {pt ? "questões" : "questions"}</option>
                ))}
              </select>
            </label>
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={timed}
                onChange={(event) => setTimed(event.target.checked)}
              />
              <span>
                <strong>{pt ? "Prática cronometrada" : "Timed practice"}</strong>
                <small>{pt ? "Mantenha o feedback imediato" : "Keep explanations immediate"}</small>
              </span>
            </label>
            {timed && (
              <label>
                <span>{pt ? "Limite de tempo" : "Time limit"}</span>
                <select
                  value={durationMinutes}
                  onChange={(event) => setDurationMinutes(Number(event.target.value))}
                >
                  {[10, 20, 30, 45, 60, 90, 130].map((value) => (
                  <option key={value} value={value}>{value} {pt ? "minutos" : "minutes"}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </section>
      )}
      <div className="start-row">
        <button className="button primary large" onClick={start} disabled={busy}>
          {busy ? (pt ? "Preparando a sessão…" : "Preparing session…") : simulation ? (pt ? `Iniciar simulado de ${certification.examDurationMinutes} minutos` : `Begin ${certification.examDurationMinutes}-minute simulation`) : (pt ? "Começar a prática" : "Start practice")}
        </button>
      </div>
    </div>
  );
}
