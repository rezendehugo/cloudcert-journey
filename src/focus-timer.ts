export const focusPresets = { 15: 3, 25: 5, 50: 10 } as const;
export type FocusPreset = keyof typeof focusPresets;
export interface FocusState {
  preset: FocusPreset;
  phase: "focus" | "break";
  remaining: number;
  endsAt: number | null;
}

export function createFocusTimer(preset: FocusPreset = 25, phase: FocusState["phase"] = "focus"): FocusState {
  return { preset, phase, remaining: 60 * (phase === "focus" ? preset : focusPresets[preset]), endsAt: null };
}

export function focusSeconds(state: FocusState, now: number) {
  return state.endsAt === null ? state.remaining : Math.max(0, Math.ceil((state.endsAt - now) / 1000));
}

export function toggleFocusTimer(state: FocusState, now: number): FocusState {
  return state.endsAt === null
    ? { ...state, endsAt: now + state.remaining * 1000 }
    : { ...state, remaining: focusSeconds(state, now), endsAt: null };
}

export function nextFocusPhase(state: FocusState, now: number) {
  return toggleFocusTimer(createFocusTimer(state.preset, state.phase === "focus" ? "break" : "focus"), now);
}

function storageKey() {
  const base = new URL(import.meta.env.BASE_URL, location.origin).pathname;
  return `cloud-certification-lab:${base}:focus-timer`;
}

export function readFocusTimer(): FocusState {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey()) ?? "null") as FocusState | null;
    if (state && [15, 25, 50].includes(state.preset) && ["focus", "break"].includes(state.phase) &&
        Number.isFinite(state.remaining) && state.remaining >= 0 && state.remaining <= 3000 &&
        (state.endsAt === null || Number.isFinite(state.endsAt))) return state;
  } catch { /* Invalid or unavailable storage. */ }
  return createFocusTimer();
}

export function saveFocusTimer(state: FocusState | null) {
  try {
    if (state) localStorage.setItem(storageKey(), JSON.stringify(state));
    else localStorage.removeItem(storageKey());
  } catch { /* Timer remains usable for this page visit. */ }
}

export function timerForAttempt(state: FocusState, mode: "practice" | "simulation", timed: boolean, now: number): FocusState {
  if (mode === "simulation") return createFocusTimer(state.preset);
  return timed && state.endsAt !== null ? toggleFocusTimer(state, now) : state;
}
