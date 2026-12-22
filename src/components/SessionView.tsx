import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  Attempt,
  AttemptResult,
  Difficulty,
  Question,
  QuestionType,
  SaveResponseInput,
  StudyLocale,
} from "../../shared/types.ts";
import { forgetNoteDraft, rememberNoteDraft } from "../note-recovery.ts";
import { localizedDomainName } from "../localization/content.pt-BR.ts";
import { hasLocalizedSafeQuestion, localizeSafeQuestion } from "../localization/questions.pt-BR.ts";
import { QuestionInput } from "./QuestionInput.tsx";
import { LanguageSwitch } from "./LanguageSwitch.tsx";
import { isQuestionAnswered, QuestionMapDrawer } from "./QuestionMapDrawer.tsx";
import { SessionProgress } from "./SessionProgress.tsx";

const SESSION_COPY = {
  en: {
    simulation: "simulation", practice: "practice", question: "Question", of: "of", answered: "answered", submit: "Submit",
    chooseTwo: "Select two responses.", chooseAll: "Select all correct responses.", arrange: "Arrange all items in the correct order.", saving: "Saving your answer…", saved: "Answers save automatically.",
    navigation: "Question navigator", questionMap: "Question map", progress: "Exam progress", choose: "choose", navigate: "navigate", flag: "flag", check: "check", submitShortcut: "submit",
    correct: "Correct", review: "Review this one", flagged: "⚑ Flagged for review", flagForReview: "⚐ Flag for review", confidence: "Confidence",
    low: "Low", medium: "Medium", high: "High", previous: "Previous", checkAnswer: "Check answer", next: "Next", submitSession: "Submit session",
    finalCheck: "Final check", confirmTitle: "Submit this session?", remain: "questions remain unanswered. You cannot change answers after submission.",
    keepWorking: "Keep working", submitNow: "Submit now", submitting: "Submitting…", sessionLabel: (mode: string, id: string) => `${id.toUpperCase()} ${mode}`,
    saveFailed: "Could not save your answer. Try again.", flagFailed: "Could not update the review flag. Try again.", checkFailed: "Could not check your answer. Try again.", submitFailed: "Could not submit your session. Your answers are saved; please try again.", confidenceFailed: "Could not save confidence. Try again.",
    preview: "Portuguese is an optional machine-translated draft. Existing reviewed translations take precedence; generated text has not received human language review.",
  },
  "pt-BR": {
    simulation: "simulado", practice: "prática", question: "Questão", of: "de", answered: "respondidas", submit: "Entregar",
    chooseTwo: "Selecione duas alternativas.", chooseAll: "Selecione todas as respostas corretas.", arrange: "Organize todos os itens na ordem correta.", saving: "Salvando sua resposta…", saved: "As respostas são salvas automaticamente.",
    navigation: "Navegador de questões", questionMap: "Mapa de questões", progress: "Progresso da sessão", choose: "selecionar", navigate: "navegar", flag: "marcar", check: "conferir", submitShortcut: "entregar",
    correct: "Correta", review: "Revise esta questão", flagged: "⚑ Marcada para revisão", flagForReview: "⚐ Marcar para revisão", confidence: "Confiança",
    low: "Baixa", medium: "Média", high: "Alta", previous: "Anterior", checkAnswer: "Conferir resposta", next: "Próxima", submitSession: "Entregar sessão",
    finalCheck: "Revisão final", confirmTitle: "Entregar esta sessão?", remain: "questões ainda estão sem resposta. Não será possível alterar as respostas após o envio.",
    keepWorking: "Continuar estudando", submitNow: "Entregar agora", submitting: "Enviando…", sessionLabel: (mode: string, id: string) => `${mode === "simulation" ? "Simulado" : "Prática"} ${id.toUpperCase()}`,
    saveFailed: "Não foi possível salvar sua resposta. Tente novamente.", flagFailed: "Não foi possível atualizar a marcação para revisão. Tente novamente.", checkFailed: "Não foi possível conferir sua resposta. Tente novamente.", submitFailed: "Não foi possível finalizar a sessão. Suas respostas foram salvas; tente novamente.", confidenceFailed: "Não foi possível salvar seu nível de confiança. Tente novamente.",
    preview: "O português está disponível como tradução automática opcional. As traduções revisadas que já existiam têm prioridade; os textos gerados ainda não passaram por revisão humana de idioma.",
  },
} as const;

export function SessionView({
  attempt,
  focusTimer,
  domains,
  onSave,
  onSaveNote,
  onCheck,
  onSubmit,
  error,
  locale,
  onLocaleChange,
}: {
  attempt: Attempt;
  focusTimer?: ReactNode;
  domains: Array<{ id: number; title: string }>;
  onSave: (input: SaveResponseInput) => Promise<Attempt>;
  onSaveNote: (questionId: string, note: string) => Promise<void>;
  onCheck: (questionId: string) => Promise<Attempt>;
  onSubmit: () => Promise<AttemptResult>;
  error: string | null;
  locale: StudyLocale;
  onLocaleChange: (value: StudyLocale) => void;
}) {
  const [position, setPosition] = useState(0);
  const [remaining, setRemaining] = useState(() => secondsRemaining(attempt.deadlineAt));
  const [saving, setSaving] = useState(false);
  const [pendingResponse, setPendingResponse] = useState<{ questionId: string; response: Question["correctAnswer"] } | null>(null);
  const pendingAnswerRef = useRef<Promise<Attempt> | null>(null);
  const answerFocusRef = useRef<{ element: HTMLElement; questionId: string } | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>(() => Object.fromEntries(attempt.questions.map((item) => [item.id, item.note ?? ""])));
  const [savedNotes, setSavedNotes] = useState<Record<string, string>>(() => Object.fromEntries(attempt.questions.map((item) => [item.id, item.note ?? ""])));
  const [savingNote, setSavingNote] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const mapTriggerRef = useRef<HTMLButtonElement>(null);
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const pendingMapFocus = useRef<"trigger" | "question" | null>(null);
  const noteDraftsRef = useRef(noteDrafts);
  const savedNotesRef = useRef(savedNotes);
  const noteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const noteTimersRef = useRef(new Map<string, number>());
  const [noteErrors, setNoteErrors] = useState<Set<string>>(() => new Set());
  const submittingRef = useRef(false);
  const saveNoteRef = useRef(onSaveNote);
  saveNoteRef.current = onSaveNote;
  const [confirming, setConfirming] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const copy = SESSION_COPY[locale];
  const cancelSubmitRef = useRef<HTMLButtonElement>(null);
  const submitTriggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLElement>(null);
  const question = attempt.questions[position];
  const hasUnsavedNotes = Object.keys(noteDrafts).some((id) => noteDrafts[id] !== savedNotes[id]);
  const answered = attempt.questions.filter(isQuestionAnswered).length;
  const fallbackDomainTitle = domains.find((item) => item.id === question?.domainId)?.title ?? (locale === "pt-BR" ? "Tema de estudo" : "Study topic");
  const domainTitle = locale === "pt-BR" && question
    ? localizedDomainName(attempt.certificationId, question.domainId, fallbackDomainTitle)
    : fallbackDomainTitle;

  const saveDraft = useCallback((id: string) => {
    const timer = noteTimersRef.current.get(id);
    if (timer !== undefined) window.clearTimeout(timer);
    noteTimersRef.current.delete(id);
    const note = noteDraftsRef.current[id] ?? "";
    const task = noteQueueRef.current.then(async () => {
      if (noteDraftsRef.current[id] !== note) return;
      if (savedNotesRef.current[id] === note) {
        forgetNoteDraft(attempt.id, id, note);
        setNoteErrors((current) => { const next = new Set(current); next.delete(id); return next; });
        return;
      }
      setSavingNote(true);
      try {
        await saveNoteRef.current(id, note);
        savedNotesRef.current = { ...savedNotesRef.current, [id]: note };
        setSavedNotes(savedNotesRef.current);
        setNoteErrors((current) => { const next = new Set(current); next.delete(id); return next; });
      } catch (error) {
        setNoteErrors((current) => new Set(current).add(id));
        throw error;
      } finally {
        setSavingNote(false);
      }
    });
    noteQueueRef.current = task.catch(() => {});
    return task;
  }, [attempt.id]);

  const flushNotes = useCallback(async () => {
    for (const timer of noteTimersRef.current.values()) window.clearTimeout(timer);
    noteTimersRef.current.clear();
    await noteQueueRef.current;
    for (const id of Object.keys(noteDraftsRef.current)) {
      if (noteDraftsRef.current[id] !== savedNotesRef.current[id]) await saveDraft(id);
    }
  }, [saveDraft]);

  function updateNote(id: string, note: string) {
    noteDraftsRef.current = { ...noteDraftsRef.current, [id]: note };
    setNoteDrafts(noteDraftsRef.current);
    rememberNoteDraft(attempt.id, id, note);
    const previous = noteTimersRef.current.get(id);
    if (previous !== undefined) window.clearTimeout(previous);
    noteTimersRef.current.set(id, window.setTimeout(() => {
      void saveDraft(id).catch(() => {});
    }, 500));
  }

  useEffect(() => {
    if (!notesOpen) void flushNotes().catch(() => {});
  }, [notesOpen, flushNotes]);

  useEffect(() => {
    void flushNotes().catch(() => {});
  }, [question?.id, flushNotes]);

  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === "hidden") void flushNotes().catch(() => {});
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (const timer of noteTimersRef.current.values()) window.clearTimeout(timer);
      noteTimersRef.current.clear();
    };
  }, [flushNotes]);

  useEffect(() => {
    if (!hasUnsavedNotes) return;
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [hasUnsavedNotes]);

  useEffect(() => {
    if (notesOpen && noteInputRef.current) {
      noteInputRef.current.focus();
      const end = noteInputRef.current.value.length;
      noteInputRef.current.setSelectionRange(end, end);
    }
  }, [notesOpen]);

  useEffect(() => {
    if (saving || !answerFocusRef.current) return;
    const previous = answerFocusRef.current;
    answerFocusRef.current = null;
    if (previous.questionId === question?.id && previous.element.isConnected &&
        document.activeElement === document.body) previous.element.focus({ preventScroll: true });
  }, [saving, question?.id]);

  useEffect(() => {
    if (mapOpen || !pendingMapFocus.current) return;
    const target = pendingMapFocus.current;
    pendingMapFocus.current = null;
    if (target === "question") questionHeadingRef.current?.focus();
    else mapTriggerRef.current?.focus();
  }, [mapOpen]);

  function closeMap(index?: number) {
    pendingMapFocus.current = index === undefined ? "trigger" : "question";
    if (index !== undefined) setPosition(index);
    setMapOpen(false);
  }

  useEffect(() => {
    if (!attempt.deadlineAt) return;
    const timer = window.setInterval(() => {
      const next = secondsRemaining(attempt.deadlineAt);
      setRemaining(next);
      if (next <= 0) {
        window.clearInterval(timer);
        void submitSession();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [attempt.deadlineAt, onSubmit]);

  const hasCompleteResponse = useMemo(() => {
    if (!question?.response) return false;
    if (question.type === "matching" && !Array.isArray(question.response)) {
      return (
        question.matchPrompts?.every((prompt) => Boolean(question.response && !Array.isArray(question.response) && question.response[prompt.id])) ??
        false
      );
    }
    return Array.isArray(question.response) && question.response.length > 0;
  }, [question]);

  const currentQuestion = useMemo(() => question ? localizeSafeQuestion(question, locale) : null, [question, locale]);
  const questionLanguage = locale === "pt-BR" && question && hasLocalizedSafeQuestion(question) ? "pt-BR" : "en";

  async function saveResponse(response: Question["correctAnswer"]) {
    if (!currentQuestion) return;
    if (pendingAnswerRef.current) return;
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && focused.closest(".answer-list")) {
      answerFocusRef.current = { element: focused, questionId: currentQuestion.id };
    }
    setSaving(true);
    setPendingResponse({ questionId: currentQuestion.id, response });
    setOperationError(null);
    const pending = onSave({
      questionId: currentQuestion.id,
      response,
      confidence: currentQuestion.confidence ?? "medium",
      flagged: currentQuestion.flagged,
    });
    pendingAnswerRef.current = pending;
    try {
      await pending;
    } catch {
      setOperationError(copy.saveFailed);
    } finally {
      if (pendingAnswerRef.current === pending) pendingAnswerRef.current = null;
      setPendingResponse(null);
      setSaving(false);
    }
  }

  async function toggleFlag() {
    if (!currentQuestion) return;
    try {
      setOperationError(null);
      await onSave({
        questionId: currentQuestion.id,
        response: currentQuestion.response,
        confidence: currentQuestion.confidence ?? "medium",
        flagged: !currentQuestion.flagged,
      });
    } catch {
      setOperationError(copy.flagFailed);
    }
  }

  async function checkCurrentAnswer() {
    if (!currentQuestion) return;
    try {
      setOperationError(null);
      await onCheck(currentQuestion.id);
    } catch {
      setOperationError(copy.checkFailed);
    }
  }

  async function submitSession() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setOperationError(null);
    try {
      if (pendingAnswerRef.current) await pendingAnswerRef.current;
      await flushNotes();
      await onSubmit();
    } catch {
      setOperationError(copy.submitFailed);
      setConfirming(false);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!currentQuestion || mapOpen || event.defaultPrevented) return;
      if (confirming && event.key === "Escape") {
        event.preventDefault();
        setConfirming(false);
        submitTriggerRef.current?.focus();
        return;
      }
      const target = event.target as HTMLElement | null;
      if (!confirming && !event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === "n" && !target?.matches("input:not([type=radio]):not([type=checkbox]), select, textarea, [contenteditable='true']")) { event.preventDefault(); setNotesOpen((open) => !open); return; }
      if (confirming) return;
      const arrowOnAnswer = target?.matches("input[type=radio], input[type=checkbox]");
      if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && arrowOnAnswer) {
        event.preventDefault();
        setPosition((current) => Math.max(0, Math.min(attempt.questions.length - 1, current + (event.key === "ArrowLeft" ? -1 : 1))));
        return;
      }
      if (target?.matches("input, select, textarea, [contenteditable='true']")) return;
      if (target?.matches("button")) return;
      if (event.shiftKey && event.key === "Enter") { event.preventDefault(); setConfirming(true); return; }
      if (event.key === "ArrowLeft") { event.preventDefault(); setPosition((current) => Math.max(0, current - 1)); return; }
      if (event.key === "ArrowRight") { event.preventDefault(); setPosition((current) => Math.min(attempt.questions.length - 1, current + 1)); return; }
      if (event.key.toLowerCase() === "f") { event.preventDefault(); void toggleFlag(); return; }
      if (event.key === "Enter" && attempt.mode === "practice" && !currentQuestion.checked && hasCompleteResponse) {
        event.preventDefault(); void checkCurrentAnswer(); return;
      }
      const key = event.key.toLowerCase();
      const numericIndex = Number(event.key) - 1;
      const letterIndex = key.length === 1 ? key.charCodeAt(0) - "a".charCodeAt(0) : -1;
      const optionIndex = Number.isInteger(numericIndex) && numericIndex >= 0 ? numericIndex : letterIndex;
      if (saving || currentQuestion.checked || optionIndex < 0) return;
      if (currentQuestion.type !== "multiple_choice" && currentQuestion.type !== "multiple_response") return;
      const option = currentQuestion.options[optionIndex];
      if (!option) return;
      event.preventDefault();
      const selected = Array.isArray(currentQuestion.response) ? currentQuestion.response : [];
      void saveResponse(currentQuestion.type === "multiple_response"
        ? selected.includes(option.id) ? selected.filter((id) => id !== option.id) : [...selected, option.id]
        : [option.id]);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [attempt.mode, attempt.questions.length, confirming, currentQuestion, hasCompleteResponse, mapOpen, onCheck, saving]);

  useEffect(() => {
    if (!confirming) return;
    cancelSubmitRef.current?.focus();
    function trapFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || !modalRef.current) return;
      const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>("button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    window.addEventListener("keydown", trapFocus);
    return () => window.removeEventListener("keydown", trapFocus);
  }, [confirming]);

  if (!question || !currentQuestion) return null;

  return (
    <div className="session-shell" lang={locale}>
      <header className="session-header">
        <div>
          <span className="eyebrow">
            {copy.sessionLabel(attempt.mode, attempt.certificationId)}
          </span>
          <strong>{copy.question} {position + 1} {copy.of} {attempt.questionCount}</strong>
        </div>
        <div className="session-status">
          <div className="locale-toggle" lang={locale}><span>{locale === "pt-BR" ? "Idioma" : "Language"}</span><LanguageSwitch locale={locale} onChange={onLocaleChange} /></div>
          {attempt.deadlineAt && (
            <strong className={remaining <= 300 ? "timer urgent" : "timer"}>
              {formatTime(remaining)}
            </strong>
          )}
          <button ref={submitTriggerRef} className="button secondary compact" onClick={() => setConfirming(true)}>
            {copy.submit}
          </button>
        </div>
      </header>

      {locale === "pt-BR" && attempt.certificationId !== "saa-c03" && <p className="locale-preview-notice session-locale-notice" lang="pt-BR" role="status">{copy.preview}</p>}
      <div className="session-body">
        {focusTimer && <div className="session-focus">{focusTimer}</div>}
        <SessionProgress answered={answered} questionCount={attempt.questionCount} position={position}
          locale={locale} mapOpen={mapOpen} onNavigate={setPosition} onOpenMap={() => setMapOpen(true)} />

        <article className="question-panel" lang={questionLanguage}>
          {attempt.mode !== "simulation" && <div className="question-meta" lang={locale}>
            <span>{domainTitle}</span>
            <span>{formatQuestionType(question.type, locale)} · {formatDifficulty(question.difficulty, locale)}</span>
          </div>}
          <h1 ref={questionHeadingRef} tabIndex={-1}>{currentQuestion.stem}</h1>
          {question.type === "multiple_response" && (
            <p className="instruction" lang={locale}>{attempt.certificationId === "saa-c03" ? copy.chooseAll : copy.chooseTwo}</p>
          )}
          {question.type === "ordering" && (
            <p className="instruction" lang={locale}>{copy.arrange}</p>
          )}
          <QuestionInput
            question={currentQuestion}
            response={pendingResponse?.questionId === question.id ? pendingResponse.response : question.response}
            disabled={question.checked === true || saving || submitting}
            onChange={(response) => void saveResponse(response)}
            locale={locale}
          />
          {(operationError || error) && <p className="session-error" lang={locale} role="alert">{operationError ?? error}</p>}
          <p className={attempt.mode === "simulation" ? "sr-only" : "save-status"} lang={locale} role="status" aria-live="polite">{saving ? copy.saving : attempt.mode === "simulation" ? "" : copy.saved}</p>
          <aside className="keyboard-help" lang={locale} aria-label={locale === "pt-BR" ? "Atalhos de teclado" : "Keyboard shortcuts"}>
            <span><kbd>A–E</kbd><kbd>1–5</kbd> {copy.choose}</span><span><kbd>←</kbd><kbd>→</kbd> {copy.navigate}</span>
            <span><kbd>F</kbd> {copy.flag}</span><span><kbd>N</kbd> {locale === "pt-BR" ? "anotações" : "notes"}</span>{attempt.mode === "practice" && <span><kbd>Enter</kbd> {copy.check}</span>}
            <span><kbd>Shift</kbd>+<kbd>Enter</kbd> {copy.submitShortcut}</span>
          </aside>

          {currentQuestion.feedback && (
            <section className={currentQuestion.feedback.correct ? "feedback correct" : "feedback incorrect"}>
              <strong>{currentQuestion.feedback.correct ? copy.correct : copy.review}</strong>
              <p lang={questionLanguage}>{currentQuestion.feedback.explanation}</p>
            </section>
          )}

          <div className="question-footer" lang={locale}>
            <div className="question-tools">
          <button type="button" lang={locale} className="note-toggle" aria-label={locale === "pt-BR" ? "Abrir ou fechar anotações" : "Open or close notes"} aria-expanded={notesOpen} aria-keyshortcuts="N" title={locale === "pt-BR" ? "Anotações (N)" : "Notes (N)"} onClick={() => setNotesOpen((open) => !open)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v5h4M8 12h8M8 16h6"/></svg>
            {(noteDrafts[question.id] ?? "").trim() && <span className="note-indicator" aria-hidden="true" />}
          </button>
              <button
                className={question.flagged ? "text-button flagged" : "text-button"}
                onClick={() => void toggleFlag()}
                disabled={saving}
              >
                {question.flagged ? copy.flagged : copy.flagForReview}
              </button>
              <label>
                {copy.confidence}
                <select
                  value={question.confidence ?? "medium"}
                  disabled={question.checked || saving || submitting}
                  onChange={(event) => {
                    void onSave({
                      questionId: question.id,
                      response: question.response,
                      confidence: event.target.value as "low" | "medium" | "high",
                      flagged: question.flagged,
                    }).catch(() => setOperationError(copy.confidenceFailed));
                  }}
                >
                  <option value="low">{copy.low}</option>
                  <option value="medium">{copy.medium}</option>
                  <option value="high">{copy.high}</option>
                </select>
              </label>
            </div>
            <div className="question-actions">
              <button
                className="button secondary compact"
                disabled={position === 0}
                onClick={() => setPosition((current) => current - 1)}
              >{copy.previous}</button>
              {attempt.mode === "practice" && !question.checked && (
                <button
                  className="button primary compact"
                  disabled={!hasCompleteResponse || saving || submitting}
                  onClick={() => void checkCurrentAnswer()}
                >{copy.checkAnswer}</button>
              )}
              <button
                className="button primary compact"
                disabled={position === attempt.questions.length - 1}
                onClick={() => setPosition((current) => current + 1)}
              >{copy.next}</button>
              <button className="button secondary compact mobile-submit" onClick={() => setConfirming(true)}>{copy.submitSession}</button>
            </div>
          </div>
          {hasUnsavedNotes && <p className="note-draft-status" lang={locale} role="status">{locale === "pt-BR" ? "Há anotações não salvas nesta sessão." : "Unsaved notes in this session."}</p>}
          {notesOpen && <section className="question-notes" lang={locale} aria-label={locale === "pt-BR" ? "Anotações da questão" : "Question notes"}>
            <label htmlFor="question-note">{locale === "pt-BR" ? "Sua anotação" : "Your note"}</label>
            <textarea ref={noteInputRef} id="question-note" maxLength={5000} rows={3} value={noteDrafts[question.id] ?? ""} disabled={submitting} placeholder={locale === "pt-BR" ? "Escreva algo para revisar depois…" : "Write something to review later…"} onChange={(event) => updateNote(question.id, event.target.value)} />
            <div className="question-notes-actions">
              <span role="status" aria-live="polite">{noteErrors.has(question.id)
                ? (locale === "pt-BR" ? "Não foi possível salvar a anotação." : "Could not save your note.")
                : noteDrafts[question.id] !== savedNotes[question.id] || savingNote
                  ? (locale === "pt-BR" ? "Salvando anotação…" : "Saving note…")
                  : noteDrafts[question.id]
                    ? (locale === "pt-BR" ? "Anotação salva." : "Note saved.")
                    : (locale === "pt-BR" ? "As anotações são salvas automaticamente." : "Notes save automatically.")}</span>
              {noteErrors.has(question.id) && <button type="button" className="button secondary compact" onClick={() => void saveDraft(question.id).catch(() => {})}>{locale === "pt-BR" ? "Tentar novamente" : "Retry"}</button>}
            </div>
          </section>}
        </article>
      </div>

      {mapOpen && <QuestionMapDrawer questions={attempt.questions} position={position} locale={locale}
        onClose={() => closeMap()} onNavigate={(index) => closeMap(index)} />}

      {confirming && (
        <div className="modal-backdrop" role="presentation">
          <section ref={modalRef} className="modal" role="dialog" aria-modal="true" aria-labelledby="submit-title">
            <span className="eyebrow">{copy.finalCheck}</span>
            <h2 id="submit-title">{copy.confirmTitle}</h2>
            <p>
              {attempt.questionCount - answered} {copy.remain}
            </p>
            {hasUnsavedNotes && <p>{locale === "pt-BR" ? "As anotações pendentes serão salvas antes da entrega." : "Unsaved notes will be saved before submission."}</p>}
            <div className="modal-actions">
              <button ref={cancelSubmitRef} className="button secondary" onClick={() => { setConfirming(false); submitTriggerRef.current?.focus(); }}>{copy.keepWorking} <kbd>Esc</kbd></button>
              <button className="button primary" disabled={submitting} onClick={() => void submitSession()}>{submitting ? copy.submitting : copy.submitNow}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function secondsRemaining(deadline: string | null): number {
  if (!deadline) return 0;
  return Math.max(0, Math.ceil((Date.parse(deadline) - Date.now()) / 1000));
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatQuestionType(type: QuestionType, locale: StudyLocale): string {
  if (locale === "en") return type.replace("_", " ");
  return {
    multiple_choice: "Múltipla escolha",
    multiple_response: "Múltiplas respostas",
    ordering: "Ordenação",
    matching: "Associação",
  }[type];
}

function formatDifficulty(difficulty: Difficulty, locale: StudyLocale): string {
  if (locale === "en") return difficulty;
  return { recall: "Memorização", application: "Aplicação", discrimination: "Distinção" }[difficulty];
}
