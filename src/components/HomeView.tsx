import type { ReactNode } from "react";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Attempt, AttemptResult, CertificationId, DomainId, StudyLocale } from "../../shared/types.ts";
import type { BootstrapData } from "../api.ts";
import type { View } from "./Shell.tsx";
import { localizedDomainName, localizedDomainSummary } from "../localization/content.pt-BR.ts";
import { CertificationIcon } from "./CertificationIcon.tsx";

const CERTIFICATION_CHOICES: CertificationId[] = ["clf-c02", "aif-c01", "aib-c01", "saa-c03"];

const HOME_COPY = {
  en: {
    preparation: "AWS certification study", continue: "Continue where you left off.", ready: "Ready when you are.",
    intro: "Study for AWS certifications for free. Explore lessons, practice with explanations, and try a timed exam simulation. No account needed.",
    choose: "Choose a certification",
    summaries: {
      "clf-c02": "Cloud concepts, core AWS services, security, and pricing.",
      "aif-c01": "AI and machine learning fundamentals, generative AI, and responsible use.",
      "aib-c01": "AI strategy, business value, governance, and organizational readiness.",
      "saa-c03": "Design secure, resilient, high-performing, and cost-optimized AWS architectures.",
    },
    path: "A sample study path",
    steps: ["Read a lesson on one exam topic.", "Practice that topic with feedback.", "Review your results to plan your next session."],
    independence: "Independent study material. No affiliation with or endorsement by Amazon Web Services.",
    history: "Your guest study history is tied to this browser. To delete it, open About & licenses and choose Clear study history.",
    continueSession: "Continue your session", simulation: "Exam simulation", practiceSession: "Practice session",
    saved: "questions · progress saved", resume: "Resume", nextActivity: "Choose your next study activity",
    practice: "Practice", practiceBody: "Build confidence one question at a time", fullSimulation: "Full simulation",
    simulationBody: "Rehearse the complete exam experience", review: "Review results", reviewBody: "See attempts across all certifications",
    overview: "Study overview", library: "Practice library", available: "Questions ready when you are",
    format: "Exam format", questions: "Questions", minutes: "minutes", latest: "Latest score",
    firstSession: "Complete your first session", topics: "Study topics", explore: "Explore what matters most.",
    allContent: "Open all content →", scored: "of scored content", weather: ["Momentum weather", "A clear path back in"],
    sunrise: ["Sunrise weather", "Confidence is building"], clearing: ["Clearing weather", "A focused review helps"], calm: ["Calm weather", "One small session is enough"],
    readiness: ["Strong readiness signal", "Developing toward readiness", "Review recommended"],
  },
  "pt-BR": {
    preparation: "Estudo para certificações AWS", continue: "Continue de onde parou.", ready: "Pronto para começar?",
    intro: "Estude de graça para certificações AWS. Explore as lições, pratique com questões comentadas e faça um simulado cronometrado. Você pode começar sem criar uma conta.",
    choose: "Escolha uma certificação",
    summaries: {
      "clf-c02": "Conceitos de nuvem, principais serviços da AWS, segurança e preços.",
      "aif-c01": "Fundamentos de IA e aprendizado de máquina, IA generativa e uso responsável.",
      "aib-c01": "Estratégia de IA, valor para o negócio, governança e preparo da organização.",
      "saa-c03": "Projete arquiteturas AWS seguras, resilientes, eficientes e econômicas.",
    },
    path: "Um exemplo de roteiro de estudo",
    steps: ["Leia uma lição sobre um tema da prova.", "Pratique o tema com questões comentadas.", "Revise seus resultados para planejar a próxima sessão."],
    independence: "Material de estudo independente. Sem vínculo ou endosso da Amazon Web Services.",
    history: "Seu histórico de estudo como visitante fica vinculado a este navegador. Para excluí-lo, abra Sobre e licenças e escolha Apagar histórico de estudo.",
    continueSession: "Continue sua sessão", simulation: "Simulado", practiceSession: "Sessão de prática",
    saved: "questões · progresso salvo", resume: "Retomar", nextActivity: "Escolha sua próxima atividade de estudo",
    practice: "Praticar", practiceBody: "Ganhe confiança, uma questão por vez", fullSimulation: "Simulado completo",
    simulationBody: "Treine com uma experiência completa de prova", review: "Revisar resultados", reviewBody: "Veja tentativas de todas as certificações",
    overview: "Visão geral dos estudos", library: "Banco de questões", available: "Questões disponíveis para praticar",
    format: "Formato da prova", questions: "questões", minutes: "minutos", latest: "Resultado mais recente",
    firstSession: "Conclua sua primeira sessão", topics: "Temas de estudo", explore: "Explore os temas mais importantes.",
    allContent: "Ver todo o conteúdo →", scored: "do conteúdo pontuado", weather: ["Ritmo de estudo", "Um caminho claro para retomar"],
    sunrise: ["Novos avanços", "Sua confiança está crescendo"], clearing: ["Céu abrindo", "Uma revisão focada pode ajudar"], calm: ["Ritmo tranquilo", "Uma sessão curta já ajuda"],
    readiness: ["Forte sinal de preparo", "Em desenvolvimento", "Revisão recomendada"],
  },
} as const;

export function HomeView({
  data,
  studyToday,
  onNavigate,
  onLearn,
  onResume,
  onSelectCertification,
  certificationId,
  locale,
}: {
  data: BootstrapData;
  studyToday?: ReactNode;
  onNavigate: (view: View) => void;
  onLearn: (domainId?: DomainId) => void;
  onResume: (attempt: Attempt) => void;
  onSelectCertification: (id: CertificationId) => void;
  certificationId: CertificationId;
  locale: StudyLocale;
}) {
  const copy = HOME_COPY[locale];
  const certification = data.certifications.find((item) => item.id === certificationId)!;
  const choices = CERTIFICATION_CHOICES.flatMap((id) => data.certifications.filter((item) => item.id === id));
  const overviewHeading = useRef<HTMLHeadingElement>(null);
  const focusOverview = useRef(false);
  const bank = data.banks[certificationId];
  const latest = data.recentResults.find((item) => item.certificationId === certificationId);
  const weather = studyWeather(data.activeAttempt, latest, locale);

  useLayoutEffect(() => {
    if (!focusOverview.current) return;
    focusOverview.current = false;
    overviewHeading.current?.focus();
  }, [certificationId]);

  function selectCertification(id: CertificationId) {
    if (id === certificationId) {
      overviewHeading.current?.focus();
    } else {
      focusOverview.current = true;
    }
    onSelectCertification(id);
  }

  return (
    <div className="page">
      <header className="home-intro">
        <div className="hero-copy">
          <span className="eyebrow">{copy.preparation}</span>
          <h1>{data.activeAttempt ? copy.continue : copy.ready}</h1>
          <p>{copy.intro}</p>
        </div>
        <aside className={`study-weather ${weather.tone}`} aria-label={`${locale === "pt-BR" ? "Clima de estudo" : "Study weather"}: ${weather.label}`}>
          <span className="weather-orb" aria-hidden="true" />
          <div><span>{weather.label}</span><strong>{weather.message}</strong></div>
        </aside>
      </header>

      {data.activeAttempt && (
        <section className="resume-card">
          <div>
            <span className="eyebrow">{copy.continueSession}</span>
            <strong>
              {data.activeAttempt.mode === "simulation" ? copy.simulation : copy.practiceSession}
            </strong>
            <small>{data.activeAttempt.questionCount} {copy.saved}</small>
          </div>
          <button className="button primary compact" onClick={() => onResume(data.activeAttempt!)}>{copy.resume}</button>
        </section>
      )}

      <section className="certification-chooser" aria-labelledby="certification-chooser-title">
        <h2 id="certification-chooser-title">{copy.choose}</h2>
        <div className="certification-grid">
          {choices.map((choice) => (
            <button type="button" className="certification-card" key={choice.id} onClick={() => selectCertification(choice.id)}>
              <CertificationIcon id={choice.id} />
              <span className="certification-code">{choice.shortName}</span>
              <strong lang="en">{choice.name}</strong>
              <span className="certification-summary">{copy.summaries[choice.id]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-study-guide" aria-labelledby="study-path-title">
        <div>
          <h2 id="study-path-title">{copy.path}</h2>
          <ol>
            {copy.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
        <div className="home-disclosures">
          <p>{copy.independence}</p>
          <p>{copy.history}</p>
        </div>
      </section>

      <h2 className="study-overview-heading" ref={overviewHeading} tabIndex={-1}>
        {locale === "pt-BR" ? `${copy.overview} — ${certification.shortName}` : `${certification.shortName} study overview`}
      </h2>
      {studyToday}
      <section className="jump-back-grid" aria-label={copy.nextActivity}>
        <button onClick={() => onNavigate("practice")}><span>{copy.practice}</span><strong>{copy.practiceBody}</strong></button>
        <button onClick={() => onNavigate("simulation")}><span>{copy.fullSimulation}</span><strong>{copy.simulationBody}</strong></button>
        <button onClick={() => onNavigate("results")}><span>{copy.review}</span><strong>{copy.reviewBody}</strong></button>
      </section>

      <section className="metric-grid" aria-label={copy.overview}>
        <article className="metric">
          <span>{copy.library}</span>
          <strong>{bank.total}</strong>
          <small>{copy.available}</small>
        </article>
        <article className="metric">
          <span>{copy.format}</span>
          <strong>{certification.examQuestionCount} / {certification.examDurationMinutes}</strong>
          <small>{copy.questions} / {copy.minutes}</small>
        </article>
        <article className="metric">
          <span>{copy.latest}</span>
          <strong>{latest ? `${latest.percentage}%` : "—"}</strong>
          <small>{latest ? readinessLabel(latest, locale) : copy.firstSession}</small>
        </article>
      </section>

      <section>
        <div className="section-heading">
          <div>
            <span className="eyebrow">{copy.topics}</span>
            <h2>{copy.explore}</h2>
          </div>
          <button className="text-button" onClick={() => onLearn()}>
            {copy.allContent}
          </button>
        </div>
        <div className="domain-grid">
          {certification.domains.map((domain) => (
            <button
              key={domain.id}
              className="domain-card"
              onClick={() => onLearn(domain.id)}
              style={{ "--domain-color": domain.color } as CSSProperties}
            >
              <strong>{locale === "pt-BR" ? localizedDomainName(certification.id, domain.id, domain.title) : domain.title}</strong>
              <p lang={locale === "pt-BR" ? "pt-BR" : undefined}>{locale === "pt-BR" ? localizedDomainSummary(certification.id, domain.id, domain.summary) : domain.summary}</p>
              <span className="weight">{domain.weight}% {copy.scored}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function studyWeather(active: Attempt | null, latest: AttemptResult | undefined, locale: StudyLocale) {
  const copy = HOME_COPY[locale];
  const pair = active ? copy.weather : latest?.readiness === "strong" ? copy.sunrise : latest ? copy.clearing : copy.calm;
  return { tone: active ? "momentum" : latest?.readiness === "strong" ? "sunrise" : latest ? "clearing" : "calm", label: pair[0], message: pair[1] };
}

function readinessLabel(result: AttemptResult, locale: StudyLocale): string {
  const labels = HOME_COPY[locale].readiness;
  if (result.readiness === "strong") return labels[0];
  if (result.readiness === "developing") return labels[1];
  return labels[2];
}
