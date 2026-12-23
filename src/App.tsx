import { AnkiExport } from "./components/AnkiExport.tsx";
import { questionCard } from "./anki-export.ts";
import { FocusTimer } from "./components/FocusTimer.tsx";
import { createFocusTimer, readFocusTimer, saveFocusTimer, timerForAttempt, type FocusState } from "./focus-timer.ts";
import type { ReviewCard, ReviewItem } from "../shared/review.ts";
import { StudyToday, ReviewSession } from "./components/StudyToday.tsx";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  Attempt,
  AttemptResult,
  SaveResponseInput,
  StartAttemptInput,
  CertificationId,
  DomainId,
  StudyLocale,
} from "../shared/types.ts";
import { api, type BootstrapData } from "./api.ts";
import { HomeView } from "./components/HomeView.tsx";
import { LearnView } from "./components/LearnView.tsx";
import { ResultsView } from "./components/ResultsView.tsx";
import { SessionView } from "./components/SessionView.tsx";
import { SetupView } from "./components/SetupView.tsx";
import { Shell, type View } from "./components/Shell.tsx";
import { readLocalePreference, writeLocalePreference } from "./locale.ts";
import { localizeContentSections } from "./localization/content.pt-BR.ts";
import { registerGeneratedQuestionTranslations } from "./localization/questions.pt-BR.ts";

type Atmosphere = "day" | "dusk" | "night";

const APP_COPY = {
  en: {
    title: "CloudCert Journey | AWS Certification Practice Exams", loadFailed: "Could not load the app", startFailed: "Could not start session",
    saveFailed: "Could not save your answer", checkFailed: "Could not check your answer", submitFailed: "Could not submit your session",
    resultFailed: "Could not load result", fatal: "Study Lab could not start.", retry: "Try again", loading: "Preparing your study lab…", dismiss: "Dismiss",
  },
  "pt-BR": {
    title: "CloudCert Journey | Estudos para certificações AWS", loadFailed: "Não foi possível carregar o aplicativo", startFailed: "Não foi possível iniciar a sessão",
    saveFailed: "Não foi possível salvar sua resposta", checkFailed: "Não foi possível conferir sua resposta", submitFailed: "Não foi possível entregar sua sessão",
    resultFailed: "Não foi possível carregar o resultado", fatal: "Não foi possível iniciar o Study Lab.", retry: "Tentar novamente", loading: "Preparando seu ambiente de estudo…", dismiss: "Fechar",
  },
} as const;

function savedAtmosphere(): Atmosphere {
  const value = window.localStorage.getItem("cloud-certification-lab:atmosphere");
  return value === "dusk" || value === "night" ? value : "day";
}

function savedCertification(): CertificationId {
  const value = window.localStorage.getItem("cloud-certification-lab:certification");
  return value === "clf-c02" || value === "aib-c01" || value === "saa-c03" ? value : "aif-c01";
}

export function App() {
  const [localePreference, setLocalePreference] = useState(() =>
    readLocalePreference(window.localStorage, window.location.href),
  );
  const { locale } = localePreference;
  const copy = APP_COPY[locale];
  const [localeResourcesReady, setLocaleResourcesReady] = useState(locale === "en");
  const [data, setData] = useState<BootstrapData | null>(null);
  const localizedContent = data ? localizeContentSections(data.content, locale) : [];
  const [view, setView] = useState<View>("home");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [focus, setFocus] = useState(readFocusTimer);
  function changeFocus(state: FocusState) {
    saveFocusTimer(state);
    setFocus(state);
  }
  function activateAttempt(active: Attempt) {
    const nextFocus = timerForAttempt(focus, active.mode, Boolean(active.deadlineAt), Date.now());
    if (nextFocus !== focus) changeFocus(nextFocus);
    setAttempt(active);
  }
  const focusTimer = <FocusTimer state={focus} onChange={changeFocus} locale={locale} />;
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>([]);
  const [reviewCards, setReviewCards] = useState<ReviewCard[]>([]);
  const [resultReviewCards, setResultReviewCards] = useState<ReviewCard[]>([]);
  const [reviewRefresh, setReviewRefresh] = useState(0);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const historyRevision = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certificationId, setCertificationId] = useState<CertificationId>(savedCertification);
  const [learnDomainId, setLearnDomainId] = useState<DomainId | undefined>();
  const [practiceDomainIds, setPracticeDomainIds] = useState<DomainId[] | undefined>();
  const [atmosphere, setAtmosphere] = useState<Atmosphere>(savedAtmosphere);

  useEffect(() => {
    window.localStorage.setItem("cloud-certification-lab:certification", certificationId);
  }, [certificationId]);

  useEffect(() => {
    window.localStorage.setItem("cloud-certification-lab:atmosphere", atmosphere);
  }, [atmosphere]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = copy.title;
    writeLocalePreference(window.localStorage, locale);
    if (localePreference.cleanUrl !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", localePreference.cleanUrl);
    }
  }, [locale, localePreference.cleanUrl]);

  useEffect(() => {
    let active = true;
    if (locale === "en") {
      setLocaleResourcesReady(true);
      return () => { active = false; };
    }
    setLocaleResourcesReady(false);
    void import("./localization/generated.ts").then(({ generatedQuestionTranslations }) => {
      registerGeneratedQuestionTranslations(generatedQuestionTranslations());
      if (active) setLocaleResourcesReady(true);
    });
    return () => { active = false; };
  }, [locale]);

  useEffect(() => {
    let current = true;
    const load = () => {
      void api.listReviews(certificationId).then((cards) => { if (current) setReviewCards(cards); }).catch(() => {});
      if (result) void api.listReviews(result.certificationId).then((cards) => { if (current) setResultReviewCards(cards); }).catch(() => {});
    };
    if (data) load();
    window.addEventListener("focus", load);
    return () => { current = false; window.removeEventListener("focus", load); };
  }, [certificationId, data, result, reviewRefresh]);

  async function startReview(id: CertificationId) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const items = await api.reviewBatch(id);
      selectCertification(id);
      setView("home");
      setReviewItems(items);
      setReviewRefresh((value) => value + 1);
    } catch (caught) {
      reportError(caught, copy.startFailed);
    } finally {
      setBusy(false);
    }
  }

  async function addReview(id: CertificationId, questionId: string) {
    setError(null);
    try {
      if (!await api.addReview(id, questionId)) throw new Error("This question is no longer in the current bank.");
      setReviewRefresh((value) => value + 1);
    } catch (caught) { reportError(caught, copy.saveFailed); }
  }

  function changeLocale(nextLocale: StudyLocale) {
    setLocalePreference((current) => ({ ...current, locale: nextLocale }));
  }

  function reportError(caught: unknown, fallback: string) {
    setError(locale === "en" && caught instanceof Error ? caught.message : fallback);
  }

  const refresh = useCallback(async () => {
    const revision = historyRevision.current;
    const next = await api.bootstrap();
    if (revision !== historyRevision.current) return;
    setData(next);
    setResult((current) => current ?? next.recentResults[0] ?? null);
  }, []);

  useEffect(() => {
    void refresh().catch((caught) =>
      setError(locale === "en" && caught instanceof Error ? caught.message : copy.loadFailed),
    );
  }, [refresh]);

  async function startAttempt(input: StartAttemptInput) {
    setBusy(true);
    setError(null);
    try {
      const next = await api.startAttempt(input);
      activateAttempt(next);
    } catch (caught) {
      setError(locale === "en" && caught instanceof Error ? caught.message : copy.startFailed);
    } finally {
      setBusy(false);
    }
  }

  async function saveResponse(input: SaveResponseInput): Promise<Attempt> {
    if (!attempt) throw new Error("No active attempt");
    try {
      setError(null);
      const next = await api.saveResponse(attempt.id, input);
      setAttempt(next);
      return next;
    } catch (caught) {
      reportError(caught, copy.saveFailed);
      throw caught;
    }
  }

  async function checkAnswer(questionId: string): Promise<Attempt> {
    if (!attempt) throw new Error("No active attempt");
    try {
      setError(null);
      const next = await api.checkAnswer(attempt.id, questionId);
      setAttempt(next);
      return next;
    } catch (caught) {
      reportError(caught, copy.checkFailed);
      throw caught;
    }
  }

  const submit = useCallback(async (): Promise<AttemptResult> => {
    if (!attempt) throw new Error("No active attempt");
    try {
      setError(null);
      const next = await api.submit(attempt.id);
      setResult(next);
      setAttempt(null);
      setView("results");
      await refresh();
      return next;
    } catch (caught) {
      reportError(caught, copy.submitFailed);
      throw caught;
    }
  }, [attempt, refresh]);

  async function selectResult(id: string) {
    const revision = historyRevision.current;
    try {
      const next = await api.getResult(id);
      if (revision === historyRevision.current) setResult(next);
    } catch (caught) {
      if (revision === historyRevision.current) reportError(caught, copy.resultFailed);
    }
  }

  function selectCertification(id: CertificationId) {
    if (id === certificationId) return;
    setCertificationId(id);
    setLearnDomainId(undefined);
    setPracticeDomainIds(undefined);
  }

  async function clearHistory() {
    await api.clearGuestData();
    historyRevision.current += 1;
    setData((current) => current && { ...current, activeAttempt: null, recentResults: [] });
    setAttempt(null);
    setResult(null);
    setReviewItems([]);
    saveFocusTimer(null);
    setFocus(createFocusTimer());
    setReviewCards([]);
    setResultReviewCards([]);
    setError(null);
  }


  if (error && !data) {
    return <div className="fatal" lang={locale}><strong>{copy.fatal}</strong><p>{error}</p><button className="button primary" onClick={() => { setError(null); void refresh().catch((caught) => reportError(caught, copy.loadFailed)); }}>{copy.retry}</button></div>;
  }
  if (!data || !localeResourcesReady) return <div className="loading" lang={locale} role="status" aria-live="polite">{copy.loading}</div>;
  if (reviewItems.length) return <ReviewSession items={reviewItems} tools={focusTimer} locale={locale} onExit={() => {
    setReviewItems([]);
    setReviewRefresh((value) => value + 1);
  }} />;
  if (attempt) {
    return (
      <SessionView
        attempt={attempt}
        focusTimer={attempt.deadlineAt ? undefined : focusTimer}
        domains={data.certifications.find((item) => item.id === attempt.certificationId)?.domains ?? []}
        onSave={saveResponse}
        onSaveNote={async (questionId, note) => { await api.saveNote(attempt.id, questionId, note); }}
        onCheck={checkAnswer}
        onSubmit={submit}
        error={error}
        locale={locale}
        onLocaleChange={changeLocale}
      />
    );
  }

  return (
    <Shell view={view} onNavigate={setView} certifications={data.certifications} certificationId={certificationId} onCertificationChange={selectCertification} atmosphere={atmosphere} onAtmosphereChange={setAtmosphere} locale={locale} onLocaleChange={changeLocale} onClearHistory={clearHistory} studyActionPending={busy} focusTimer={focusTimer}>
      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button onClick={() => setError(null)}>{copy.dismiss}</button>
        </div>
      )}
      {view === "home" && (
        <HomeView
          data={data}
          certificationId={certificationId}
          locale={locale}
          onNavigate={setView}
          onLearn={(domainId) => { setLearnDomainId(domainId); setView("learn"); }}
          onResume={activateAttempt}
          onSelectCertification={selectCertification}
          studyToday={<StudyToday cards={reviewCards.filter((card) => card.certificationId === certificationId)}
            locale={locale} busy={busy} tools={<>
              {reviewCards.some((card) => card.certificationId === certificationId) &&
                <AnkiExport key={certificationId} locale={locale} filename={`${certificationId}-review-${locale}.tsv`}
                  loadCards={async () => (await api.reviewExportQuestions(certificationId)).map((question) => questionCard(question, locale, false))} />}
            </>} onReview={() => void startReview(certificationId)}
            onPractice={() => void startAttempt({ mode: "practice", certificationId, questionCount: 10, mixed: true,
              domainIds: data.certifications.find((item) => item.id === certificationId)?.domains.map((domain) => domain.id) })} />}
        />
      )}
      {view === "learn" && (
        <LearnView
          content={localizedContent}
          certification={data.certifications.find((item) => item.id === certificationId)!}
          selectedDomainId={learnDomainId}
          onSelectedDomainChange={setLearnDomainId}
          locale={locale}
        />
      )}
      {view === "practice" && (
        <SetupView mode="practice" busy={busy} onStart={startAttempt} certification={data.certifications.find((item) => item.id === certificationId)!} initialDomainIds={practiceDomainIds} locale={locale} />
      )}
      {view === "simulation" && (
        <SetupView mode="simulation" busy={busy} onStart={startAttempt} certification={data.certifications.find((item) => item.id === certificationId)!} locale={locale} />
      )}
      {view === "results" && (
        <ResultsView
          result={result}
          history={data.recentResults}
          reviewCards={resultReviewCards.filter((card) => card.certificationId === result?.certificationId)}
          onAddReview={(id, questionId) => void addReview(id, questionId)}
          onReview={(id) => { selectCertification(id); setView("home"); }}
          certifications={data.certifications}
          locale={locale}
          onSelect={(id) => void selectResult(id)}
          onPracticeDomain={(id, domainId) => {
            selectCertification(id);
            setPracticeDomainIds([domainId]);
            setView("practice");
          }}
        />
      )}
    </Shell>
  );
}
