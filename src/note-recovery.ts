// A small recovery journal protects edits made before IndexedDB finishes saving.
function prefix() {
  return `cloud-certification-lab:${new URL(import.meta.env.BASE_URL, window.location.origin).pathname}:note-draft:`;
}

function key(attemptId: string, questionId: string) {
  return prefix() + encodeURIComponent(attemptId) + ":" + encodeURIComponent(questionId);
}

export function rememberNoteDraft(attemptId: string, questionId: string, note: string) {
  try { window.localStorage.setItem(key(attemptId, questionId), note); } catch { /* Storage may be unavailable. */ }
}

export function forgetNoteDraft(attemptId: string, questionId: string, note: string) {
  try {
    const id = key(attemptId, questionId);
    if (window.localStorage.getItem(id) === note) window.localStorage.removeItem(id);
  } catch { /* Storage may be unavailable. */ }
}

export function noteDrafts() {
  const drafts: Array<{ attemptId: string; questionId: string; note: string }> = [];
  try {
    const start = prefix();
    for (let index = 0; index < window.localStorage.length; index++) {
      const id = window.localStorage.key(index);
      if (!id?.startsWith(start)) continue;
      const parts = id.slice(start.length).split(":");
      if (parts.length !== 2) continue;
      try {
        const note = window.localStorage.getItem(id);
        if (note !== null && note.length <= 5000) drafts.push({
          attemptId: decodeURIComponent(parts[0]!), questionId: decodeURIComponent(parts[1]!), note,
        });
      } catch { /* Ignore malformed journal entries. */ }
    }
  } catch { /* Storage may be unavailable. */ }
  return drafts;
}

export function clearNoteDrafts() {
  for (const draft of noteDrafts()) forgetNoteDraft(draft.attemptId, draft.questionId, draft.note);
}
