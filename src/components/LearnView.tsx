import { AnkiExport } from "./AnkiExport.tsx";
import { topicCards } from "../anki-export.ts";
import { useState } from "react";
import type { DomainId } from "../../shared/types.ts";
import type { StudyLocale } from "../../shared/types.ts";
import type { LearnerCertification, LearnerContentSection } from "../api.ts";
import { hasLocalizedContentSection, localizedDomainName } from "../localization/content.pt-BR.ts";

const COPY = {
  en: {
    eyebrow: "Learn", title: "Build a mental model before memorizing services.",
    aifSubtitle: "Book- and AWS-grounded theory", clfSubtitle: "Generated study outlines", aibSubtitle: "Business-focused exam lessons", saaSubtitle: "Architecture study lessons",
    theorySections: "theory sections",
    domains: "Exam domains", ofExam: "of the exam", mainIdeas: "Main ideas",
    comparisons: "High-frequency comparisons", notes: "Deep study notes",
    theoryHeading: "Build the theory behind the decisions", remember: "Remember",
    examFocus: "Exam focus", traps: "Exam traps", recall: "Active recall", sources: "mapped sources",
  },
  "pt-BR": {
    eyebrow: "Aprender", title: "Construa um modelo mental antes de memorizar serviços.",
    aifSubtitle: "Teoria baseada no livro e em fontes da AWS", clfSubtitle: "Roteiros de estudo organizados", aibSubtitle: "Lições de foco empresarial", saaSubtitle: "Lições sobre arquitetura",
    theorySections: "seções teóricas",
    domains: "Domínios da prova", ofExam: "da prova", mainIdeas: "Ideias principais",
    comparisons: "Comparações frequentes", notes: "Notas de estudo aprofundado",
    theoryHeading: "Entenda a teoria por trás das decisões", remember: "Lembre-se",
    examFocus: "Foco na prova", traps: "Armadilhas da prova", recall: "Prática de recuperação (active recall)", sources: "fontes mapeadas",
  },
} as const;

export function LearnView({
  content,
  certification,
  selectedDomainId,
  onSelectedDomainChange,
  locale,
}: {
  content: LearnerContentSection[];
  certification: LearnerCertification;
  selectedDomainId?: DomainId;
  onSelectedDomainChange: (domainId: DomainId) => void;
  locale: StudyLocale;
}) {
  const copy = COPY[locale];
  const [selected, setSelected] = useState<DomainId>(selectedDomainId ?? certification.domains[0]?.id ?? 1);
  const scoped = content.filter((item) => item.certificationId === certification.id);
  const requested = selectedDomainId ?? selected;
  const effectiveSelected = certification.domains.some((domain) => domain.id === requested) ? requested : certification.domains[0]?.id ?? 1;
  const section = scoped.find((item) => item.domainId === effectiveSelected);
  const domain = certification.domains.find((item) => item.id === effectiveSelected);
  if (!section || !domain) return null;
  const sectionLanguage = locale === "pt-BR" && hasLocalizedContentSection(section) ? "pt-BR" : "en";
  const domainTitle = locale === "pt-BR" ? localizedDomainName(certification.id, domain.id, domain.title) : domain.title;
  const theory = section.theory ?? [];
  return (
    <div className="page" lang={locale}>
      <header className="page-header">
        <span className="eyebrow">{copy.eyebrow}</span>
        <h1>{copy.title}</h1>
        <p>{locale === "pt-BR"
          ? `${certification.id === "aif-c01" ? copy.aifSubtitle : certification.id === "aib-c01" ? copy.aibSubtitle : certification.id === "saa-c03" ? copy.saaSubtitle : copy.clfSubtitle} para a certificação ${certification.shortName}.`
          : `${certification.id === "aif-c01" ? copy.aifSubtitle : certification.id === "aib-c01" ? copy.aibSubtitle : certification.id === "saa-c03" ? copy.saaSubtitle : copy.clfSubtitle} organized for ${certification.shortName} preparation.`}</p>
      </header>
      <div className="domain-tabs" role="tablist" aria-label={copy.domains}>
        {certification.domains.map((item) => {
          const title = locale === "pt-BR" ? localizedDomainName(certification.id, item.id, item.title) : item.title;
          return (
            <button
              key={item.id}
              id={`domain-tab-${item.id}`}
              role="tab"
              aria-selected={item.id === effectiveSelected}
              aria-controls={`domain-panel-${item.id}`}
              onClick={() => { setSelected(item.id); onSelectedDomainChange(item.id); }}
            >
              <span className="domain-tab-title" lang={title === item.title ? "en" : locale}>{title}</span>
            </button>
          );
        })}
      </div>
      <article className="lesson" id={`domain-panel-${effectiveSelected}`} role="tabpanel" aria-labelledby={`domain-tab-${effectiveSelected}`}>
        <div className="lesson-title">
          <span className="domain-pill" style={{ background: "#203746", border: `2px solid ${domain.color}` }}>
            <span lang={locale}>{domain.weight}% {copy.ofExam}</span>
          </span>
          <h2 lang={sectionLanguage}>{section.title}</h2>
          <p lang={sectionLanguage}>{section.overview}</p>
          <AnkiExport key={`${section.id}:${locale}`} locale={locale}
            filename={`${certification.id}-domain-${domain.id}-topics-${locale}.tsv`}
            loadCards={() => topicCards(section, domainTitle, locale)} />
        </div>
        <div className="lesson-layout">
          <section lang={sectionLanguage}>
            <h3 lang={locale}>{copy.mainIdeas}</h3>
            <ol className="topic-list">
              {section.topics.map((topic) => <li key={topic}>{topic}</li>)}
            </ol>
          </section>
          <aside lang={sectionLanguage}>
            <h3 lang={locale}>{copy.comparisons}</h3>
            <dl className="comparison-list">
              {section.comparisons.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
        <section className="theory-section">
          <div className="theory-heading">
            <div>
              <span className="eyebrow">{copy.notes}</span>
              <h3>{copy.theoryHeading}</h3>
            </div>
            <nav lang={locale} aria-label={`${domainTitle} ${copy.theorySections}`}>
              {theory.map((item, index) => (
                <a key={item.id} href={`#${item.id}`} lang={sectionLanguage}>
                  {index + 1}. {item.title}
                </a>
              ))}
            </nav>
          </div>
          <div className="theory-list">
            {theory.map((item, index) => (
              <article id={item.id} key={item.id} className="theory-card" lang={sectionLanguage}>
                <header>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                </header>
                <div className="theory-copy">
                  {item.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                <div className="theory-key-points">
                  <strong lang={locale}>{copy.remember}</strong>
                  <ul>
                    {item.keyPoints.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                </div>
                <footer>
                  <strong lang={locale}>{copy.examFocus}</strong>
                  <span>{item.examFocus}</span>
                </footer>
              </article>
            ))}
          </div>
        </section>
        <div className="lesson-footer-grid">
          <section className="callout warn" lang={sectionLanguage}>
            <h3 lang={locale}>{copy.traps}</h3>
            <ul>{section.traps.map((trap) => <li key={trap}>{trap}</li>)}</ul>
          </section>
          <section className="callout recall" lang={sectionLanguage}>
            <h3 lang={locale}>{copy.recall}</h3>
            <ul>{section.recall.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        </div>
        <footer className="source-line"><span>{section.sources.length} {copy.sources}</span></footer>
      </article>
    </div>
  );
}
