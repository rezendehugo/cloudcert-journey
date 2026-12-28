import { publicAsset } from "../public-asset.ts";
import { useState, type ReactNode } from "react";
import type { CertificationId, StudyLocale } from "../../shared/types.ts";
import type { LearnerCertification } from "../api.ts";
import { Icon, icons } from "./Icons.tsx";
import { CertificationIcon } from "./CertificationIcon.tsx";
import { LanguageSwitch } from "./LanguageSwitch.tsx";

export type View = "home" | "learn" | "practice" | "simulation" | "results";
export type Atmosphere = "day" | "dusk" | "night";

const ATMOSPHERES: Atmosphere[] = ["day", "dusk", "night"];
const atmosphereLabel = {
  en: { day: "Day", dusk: "Dusk", night: "Night" },
  "pt-BR": { day: "Dia", dusk: "Entardecer", night: "Noite" },
} as const;
const SHELL_COPY = {
  en: {
    nav: { home: "Home", learn: "Learn", practice: "Practice", simulation: "Simulation", results: "Results" },
    primaryNavigation: "Primary navigation", tagline: "Study with focus", language: "Language",
    portuguese: "Português (Brasil)", preview: "Portuguese is available as an optional machine-translated draft. Existing reviewed translations take precedence; generated text has not received human language review.",
    atmosphere: "Atmosphere", selected: "selected", switchTo: "Switch to", certification: "Certification",
    footerAbout: "About & licenses", footerNotice: "Independent AWS certification study. Not affiliated with or endorsed by Amazon Web Services.",
    license: "Question bank attributions", aboutEyebrow: "About this study tool", aboutTitle: "Independent study, private progress.",
    closeAbout: "Close about and licenses", aboutBody: "Your guest study history is tied to this browser. Progress is stored on this device and can be removed by clearing browser data. Do not use this tool for official exam content or sensitive personal information.",
    clearHistory: "Clear study history", clearingHistory: "Clearing study history…",
    confirmClearHistory: "Clear this browser’s study history, including unfinished attempts? This cannot be undone.",
    historyCleared: "Study history cleared.", clearHistoryFailed: "Could not clear your study history. Try again.",
    awsDisclosure: "CloudCert Journey is independent and is not affiliated with, endorsed by, or sponsored by Amazon Web Services. AWS is a trademark of Amazon.com, Inc.",
    licenseBody: "CloudCertPrep material is MIT licensed, Copyright © 2026 Alex Santonastaso. The AIB-C01 bank also includes 340 questions from zghanw/aws-ai-business-strategist at commit 233c7725dc9ff2e6e04158337d52632b80afa8f9, under the MIT License, Copyright © 2026 zghanw. The SAA-C03 bank includes 200 questions from zghanw/aws-solutions-architect-associate under the MIT License, Copyright © 2026 zghanw.",
    readLicense: "Read the question source and attribution notice",
  },
  "pt-BR": {
    nav: { home: "Início", learn: "Aprender", practice: "Praticar", simulation: "Simulado", results: "Resultados" },
    primaryNavigation: "Navegação principal", tagline: "Estude com foco", language: "Idioma",
    portuguese: "Português (Brasil)", preview: "O português está disponível como tradução automática opcional. As traduções revisadas que já existiam têm prioridade; os textos gerados ainda não passaram por revisão humana de idioma.",
    atmosphere: "Atmosfera", selected: "selecionada", switchTo: "Mudar para", certification: "Certificação",
    footerAbout: "Sobre e licenças", footerNotice: "Material independente de estudo para certificações AWS. Sem vínculo ou endosso da Amazon Web Services.",
    license: "Atribuições dos bancos de questões", aboutEyebrow: "Sobre esta ferramenta de estudo", aboutTitle: "Estudo independente, progresso privado.",
    closeAbout: "Fechar informações e licenças", aboutBody: "Seu histórico de estudo como visitante fica vinculado a este navegador. O progresso fica neste dispositivo e pode ser removido ao limpar os dados do navegador. Não use esta ferramenta para conteúdo oficial de prova nem para informações pessoais sensíveis.",
    clearHistory: "Apagar histórico de estudo", clearingHistory: "Apagando histórico de estudo…",
    confirmClearHistory: "Apagar o histórico de estudo deste navegador, incluindo tentativas em andamento? Esta ação é irreversível.",
    historyCleared: "Histórico de estudo apagado.", clearHistoryFailed: "Não foi possível apagar seu histórico. Tente novamente.",
    awsDisclosure: "O CloudCert Journey é independente e não tem vínculo com, endosso ou patrocínio da Amazon Web Services. AWS é uma marca registrada da Amazon.com, Inc.",
    licenseBody: "O material CloudCertPrep está sob licença MIT, Copyright © 2026 Alex Santonastaso. O banco AIB-C01 também inclui 340 questões de zghanw/aws-ai-business-strategist no commit 233c7725dc9ff2e6e04158337d52632b80afa8f9, sob licença MIT, Copyright © 2026 zghanw. O banco SAA-C03 inclui 200 questões de zghanw/aws-solutions-architect-associate sob licença MIT, Copyright © 2026 zghanw.",
    readLicense: "Ler a fonte das questões e o aviso de atribuição",
  },
} as const;

function AtmosphereIcon({ mood }: { mood: Atmosphere }) {
  if (mood === "night") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.3 15.3A8.5 8.5 0 0 1 8.7 3.7 8.5 8.5 0 1 0 20.3 15.3Z" /></svg>;
  }
  if (mood === "dusk") {
    return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17.5h16M7 20h10M12 4.5v2M5.8 7.2l1.4 1.4M18.2 7.2l-1.4 1.4M12 8a4.5 4.5 0 0 1 4.5 4.5H7.5A4.5 4.5 0 0 1 12 8Z" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></svg>;
}

const NAV: Array<{ id: View; label: string; icon: string }> = [
  { id: "home", label: "Home", icon: icons.home },
  { id: "learn", label: "Learn", icon: icons.learn },
  { id: "practice", label: "Practice", icon: icons.practice },
  { id: "simulation", label: "Simulation", icon: icons.simulation },
  { id: "results", label: "Results", icon: icons.results },
];

export function Shell({
  view,
  onNavigate,
  children,
  certifications,
  certificationId,
  onCertificationChange,
  atmosphere,
  onAtmosphereChange,
  locale,
  onLocaleChange,
  onClearHistory,
  studyActionPending,
  focusTimer,
}: {
  view: View;
  onNavigate: (view: View) => void;
  children: ReactNode;
  certifications: LearnerCertification[];
  certificationId: CertificationId;
  onCertificationChange: (id: CertificationId) => void;
  atmosphere: Atmosphere;
  onAtmosphereChange: (value: Atmosphere) => void;
  locale: StudyLocale;
  onLocaleChange: (value: StudyLocale) => void;
  onClearHistory: () => Promise<void>;
  studyActionPending: boolean;
  focusTimer?: ReactNode;
}) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [clearStatus, setClearStatus] = useState<"pending" | "cleared" | "failed" | null>(null);
  const clearingHistory = clearStatus === "pending";
  const copy = SHELL_COPY[locale];
  const moodNames = atmosphereLabel[locale];
  const nextAtmosphere = ATMOSPHERES[(ATMOSPHERES.indexOf(atmosphere) + 1) % ATMOSPHERES.length] ?? "day";
  function closeAbout() {
    if (!clearingHistory) setAboutOpen(false);
  }

  async function clearHistory() {
    if (!window.confirm(copy.confirmClearHistory)) return;
    setClearStatus("pending");
    try {
      await onClearHistory();
      setClearStatus("cleared");
    } catch {
      setClearStatus("failed");
    }
  }

  return (
    <div className={`app-shell atmosphere-${atmosphere}`}>
      <aside className="sidebar" inert={aboutOpen}>
        <button className="brand" onClick={() => onNavigate("home")} aria-label={locale === "pt-BR" ? "Início do CloudCert Journey" : "CloudCert Journey home"}>
          <span className="brand-weather" aria-hidden="true">
            <img className="brand-mark" src={publicAsset("images/cloudcert-mark.svg")} alt="" />
          </span>
          <span className="brand-copy">
            <strong>CloudCert Journey</strong>
            <small>{copy.tagline}</small>
          </span>
        </button>
        <nav aria-label={copy.primaryNavigation}>
          <div className="nav-group primary-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? "nav-item active" : "nav-item"}
              onClick={() => onNavigate(item.id)}
              aria-current={view === item.id ? "page" : undefined}
              aria-label={copy.nav[item.id]}
            >
              <Icon>{item.icon}</Icon>
              <span className="nav-label">{copy.nav[item.id]}</span>
            </button>
          ))}
          </div>
        </nav>
      </aside>
      <main className="main-content" inert={aboutOpen}>
        <div className="sky-canvas" aria-hidden="true">
          <span className="sky-haze" /><span className="sky-halo" /><span className="sky-far-clouds" /><span className="sky-cloud-bank" /><span className="sky-cloud-bank-two" /><span className="sky-cloud-drift" /><span className="sky-near-cloud" />
        </div>
        <header className="main-toolbar">
          {focusTimer}
          <LanguageSwitch locale={locale} onChange={onLocaleChange} />
          <span className="certification-selector"><CertificationIcon id={certificationId} /><select aria-label={copy.certification} value={certificationId} onChange={(event) => onCertificationChange(event.target.value as CertificationId)}>{certifications.map((item) => <option key={item.id} value={item.id}>{item.shortName}</option>)}</select></span>
          <button
            className={`atmosphere-toggle atmosphere-toggle-${atmosphere}`}
            type="button"
            onClick={() => onAtmosphereChange(nextAtmosphere)}
            aria-label={`${copy.atmosphere}: ${moodNames[atmosphere]}. ${copy.switchTo} ${moodNames[nextAtmosphere]}`}
            title={`${copy.atmosphere}: ${moodNames[atmosphere]} — ${copy.switchTo} ${moodNames[nextAtmosphere]}`}
          >
            <AtmosphereIcon mood={atmosphere} />
          </button>
        </header>
        {locale === "pt-BR" && <p className="locale-preview-notice" role="status">{copy.preview}</p>}
        {children}
        <footer className="app-footer">
          <button className="footer-about" onClick={() => setAboutOpen(true)} aria-haspopup="dialog">{copy.footerAbout}</button>
          <span>{copy.footerNotice}</span>
          <a href={publicAsset("licenses/aib-c01-source-attribution.txt")} target="_blank" rel="noreferrer">{copy.license}</a>
        </footer>
      </main>
      {aboutOpen && <div className="about-backdrop" role="presentation" onMouseDown={closeAbout}>
        <section className="about-dialog" role="dialog" aria-modal="true" aria-labelledby="about-title" onMouseDown={(event) => event.stopPropagation()}>
          <div><span className="eyebrow">{copy.aboutEyebrow}</span><h2 id="about-title">{copy.aboutTitle}</h2></div>
          <button className="about-close" autoFocus disabled={clearingHistory} onClick={closeAbout} aria-label={copy.closeAbout}>×</button>
          <p>{copy.aboutBody}</p>
          <div>
            <button type="button" className="button" disabled={studyActionPending || clearingHistory} onClick={() => void clearHistory()}>
              {clearingHistory ? copy.clearingHistory : copy.clearHistory}
            </button>
            <p role="status">{clearStatus === "cleared" ? copy.historyCleared : clearStatus === "failed" ? copy.clearHistoryFailed : null}</p>
          </div>
          <p>{copy.awsDisclosure}</p>
          <p>{copy.licenseBody}</p>
          <section className="bank-credits" aria-labelledby="bank-credits-title">
            <h3 id="bank-credits-title">{locale === "pt-BR" ? "Créditos dos bancos de questões" : "Question bank credits"}</h3>
            <ul>
              <li>CloudCertPrep · CLF-C02 / AIF-C01 — <a href="https://github.com/nastaso/cloudcertprep" target="_blank" rel="noreferrer">CloudCertPrep repository</a> · <a href="https://www.cloudcertprep.io" target="_blank" rel="noreferrer">CloudCertPrep practice</a></li>
              <li>AI Business Strategist · AIB-C01 — <a href="https://github.com/zghanw/aws-ai-business-strategist" target="_blank" rel="noreferrer">AI Business Strategist repository</a> · <a href="https://zghanw.github.io/aws-ai-business-strategist/" target="_blank" rel="noreferrer">AI Business Strategist practice</a></li>
              <li>Solutions Architect · SAA-C03 — <a href="https://github.com/zghanw/aws-solutions-architect-associate" target="_blank" rel="noreferrer">Solutions Architect repository</a> · <a href="https://zghanw.github.io/aws-solutions-architect-associate/" target="_blank" rel="noreferrer">Solutions Architect practice</a></li>
            </ul>
          </section>
          <p><a href={publicAsset("licenses/aib-c01-source-attribution.txt")} target="_blank" rel="noreferrer">{copy.readLicense}</a> · <a href={publicAsset("licenses/zghanw-aib-mit.txt")} target="_blank" rel="noreferrer">zghanw MIT License</a> · <a href={publicAsset("licenses/saa-source-attribution.txt")} target="_blank" rel="noreferrer">SAA-C03 source and license</a> · <a href={publicAsset("licenses/cloudcertprep-mit.txt")} target="_blank" rel="noreferrer">CloudCertPrep MIT License</a></p>
        </section>
      </div>}
    </div>
  );
}
