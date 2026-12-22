import { useEffect, useState } from "react";
import type { StudyLocale } from "../../shared/types.ts";
import { createFocusTimer, focusPresets, focusSeconds, nextFocusPhase, toggleFocusTimer, type FocusPreset, type FocusState } from "../focus-timer.ts";

export function FocusTimer({ state, onChange, locale }: {
  state: FocusState;
  onChange: (state: FocusState) => void;
  locale: StudyLocale;
}) {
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

  return <section className="focus-timer" aria-label={pt ? "Timer de foco" : "Focus timer"}>
    <label>{pt ? "Timer de foco" : "Focus timer"} <select value={state.preset} disabled={active}
      onChange={(event) => onChange(createFocusTimer(Number(event.target.value) as FocusPreset))}>
      {Object.entries(focusPresets).map(([study, rest]) => <option key={study} value={study}>{study}/{rest} min</option>)}
    </select></label>
    <div className="study-today-actions">
      <span>{state.phase === "focus" ? (pt ? "Foco" : "Focus") : (pt ? "Pausa" : "Break")}</span>
      <strong role="timer">{display}</strong>
      <button className="button secondary compact" onClick={() => onChange(finished
        ? nextFocusPhase(state, Date.now()) : toggleFocusTimer(state, Date.now()))}>
        {finished ? (state.phase === "focus" ? (pt ? "Iniciar pausa" : "Start break") : (pt ? "Iniciar foco" : "Start focus"))
          : active ? (pt ? "Pausar" : "Pause") : (pt ? (state.remaining < createFocusTimer(state.preset, state.phase).remaining ? "Retomar" : "Iniciar") : (state.remaining < createFocusTimer(state.preset, state.phase).remaining ? "Resume" : "Start"))}
      </button>
      <button className="text-button" onClick={() => onChange(createFocusTimer(state.preset))}>{pt ? "Reiniciar" : "Reset"}</button>
    </div>
    {finished && <span role="status">{pt ? "Tempo encerrado" : "Time is up"}</span>}
  </section>;
}
