import { useEffect, useId, useRef, useState } from "react";
import type { StudyLocale } from "../../shared/types.ts";
import { createFocusTimer, focusPresets, focusSeconds, nextFocusPhase, toggleFocusTimer, type FocusPreset, type FocusState } from "../focus-timer.ts";

export function FocusTimer({ state, onChange, locale }: {
  state: FocusState;
  onChange: (state: FocusState) => void;
  locale: StudyLocale;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const [, setTick] = useState(0);
  const pt = locale === "pt-BR";
  const seconds = focusSeconds(state, Date.now());
  const active = state.endsAt !== null && seconds > 0;
  const finished = seconds === 0;
  const display = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setTick((tick) => tick + 1), 250);
    return () => window.clearInterval(id);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  const label = pt ? "Timer de foco" : "Focus timer";
  const phase = state.phase === "focus" ? (pt ? "Foco" : "Focus") : (pt ? "Pausa" : "Break");
  const resumed = state.remaining < createFocusTimer(state.preset, state.phase).remaining;
  const action = finished ? (state.phase === "focus" ? (pt ? "Iniciar pausa" : "Start break") : (pt ? "Iniciar foco" : "Start focus"))
    : active ? (pt ? "Pausar" : "Pause") : resumed ? (pt ? "Retomar" : "Resume") : (pt ? "Iniciar" : "Start");

  return <section ref={root} className="focus-timer" aria-label={label} onKeyDown={(event) => {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    setOpen(false);
    trigger.current?.focus();
  }}>
    <button ref={trigger} type="button" className="focus-timer-trigger" data-active={active}
      aria-label={label} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => setOpen(!open)}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 7c2-2.5 5-.6 7 .8 2.1 1.7 3.2 4.2 2.5 6.9-.7 3.2-4 5.3-9.5 5.3s-8.8-2.1-9.5-5.3C1.8 12 2.9 9.5 5 7.8 7 6.4 10 4.5 12 7Z" />
        <path d="M12 7V3m0 4L8 4m4 3 4-3" />
      </svg>
      <span role="timer">{display}</span>
    </button>
    {open && <div className="focus-timer-panel" id={panelId}>
      <strong>{phase}</strong>
      <label>{pt ? "Intervalo" : "Interval"} <select value={state.preset} disabled={active}
        onChange={(event) => onChange(createFocusTimer(Number(event.target.value) as FocusPreset))}>
        {Object.entries(focusPresets).map(([study, rest]) => <option key={study} value={study}>{study}/{rest} min</option>)}
      </select></label>
      <div className="study-today-actions">
        <button className="focus-timer-action" onClick={() => onChange(finished
          ? nextFocusPhase(state, Date.now()) : toggleFocusTimer(state, Date.now()))}>
          {action}
        </button>
        <button className="text-button" onClick={() => onChange(createFocusTimer(state.preset))}>{pt ? "Reiniciar" : "Reset"}</button>
      </div>
    </div>}
    {finished && <span className="sr-only" role="status">{pt ? "Tempo encerrado" : "Time is up"}</span>}
  </section>;
}
