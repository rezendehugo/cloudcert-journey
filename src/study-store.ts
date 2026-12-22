import { enrollReview, nextReview, reviewCandidates, type ReviewCard } from "../shared/review.ts";
import type { StoredAttempt, StudyStore } from "../shared/study-service.ts";

/** One database per deployment path, including GitHub Pages project sites. */
export function indexedStudyStore(name: string) {
  let connection: Promise<IDBDatabase> | undefined;
  function open(): Promise<IDBDatabase> {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        if (!globalThis.indexedDB) { reject(new Error("Browser storage is unavailable.")); return; }
        const request = indexedDB.open(name, 2);
        request.onupgradeneeded = (event) => {
          if (event.oldVersion < 1) request.result.createObjectStore("attempts", { keyPath: "id" });
          request.result.createObjectStore("reviews", { keyPath: "key" });
        };
        request.onerror = () => reject(request.error ?? new Error("Could not open study storage."));
        request.onblocked = () => reject(new Error("Close other study tabs and try again."));
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => { db.close(); connection = undefined; };
          resolve(db);
        };
      });
      void connection.catch(() => { connection = undefined; });
    }
    return connection;
  }
  async function transaction<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore, done: (value: T) => void, fail: (error: unknown) => void, tx: IDBTransaction) => void, stores = ["attempts"]): Promise<T> {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      let value: T;
      let failure: unknown;
      const fail = (error: unknown) => { failure = error; tx.abort(); };
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error("Could not save study data."));
      tx.onerror = () => { failure ??= tx.error; };
      try { work(tx.objectStore(stores[0]!), (result) => { value = result; }, fail, tx); }
      catch (error) { fail(error); }
    });
  }
  const attempts: StudyStore = {
    all: () => transaction<StoredAttempt[]>("readonly", (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result as StoredAttempt[]);
    }),
    put: (record) => transaction<void>("readwrite", (store, done) => { store.put(record); done(undefined); }),
    update: (id, change) => transaction<StoredAttempt>("readwrite", (store, done, fail, tx) => {
      const request = store.get(id);
      request.onsuccess = () => {
        try {
          if (!request.result) throw new Error("Attempt not found");
          const previous = request.result as StoredAttempt;
          const next = change(previous);
          const wasActive = previous.status === "active";
          if (wasActive && next.status !== "active") {
            const reviews = tx.objectStore("reviews");
            const now = Date.parse(next.submittedAt ?? next.startedAt);
            for (const item of reviewCandidates(next.questions)) {
              const card = enrollReview(next.certificationId, item.question.id, now);
              const get = reviews.get(card.key);
              get.onsuccess = () => {
                const existing = get.result as ReviewCard | undefined;
                if (!existing) reviews.add(card);
                else if (existing.dueAt > now) reviews.put({ ...existing, dueAt: now });
              };
            }
          }
          store.put(next);
          done(next);
        } catch (error) { fail(error); }
      };
    }, ["attempts", "reviews"]),
    clear: () => transaction<void>("readwrite", (store, done, _fail, tx) => {
      store.clear();
      tx.objectStore("reviews").clear();
      done(undefined);
    }, ["attempts", "reviews"]),
  };
  return {
    ...attempts,
    allReviews: () => transaction<ReviewCard[]>("readonly", (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result as ReviewCard[]);
    }, ["reviews"]),
    addReview: (card: ReviewCard) => transaction<void>("readwrite", (store, done) => {
      const request = store.get(card.key);
      request.onsuccess = () => {
        if (!request.result) store.add(card);
        done(undefined);
      };
    }, ["reviews"]),
    gradeReview: (card: ReviewCard, correct: boolean, now: number) => transaction<ReviewCard>("readwrite", (store, done, fail) => {
      const request = store.get(card.key);
      request.onsuccess = () => {
        const current = request.result as ReviewCard | undefined;
        if (!current || current.dueAt !== card.dueAt || current.dueAt > now) {
          fail(new Error("This review has already changed. Reopen the review queue."));
          return;
        }
        const next = nextReview(current, correct, now);
        store.put(next);
        done(next);
      };
    }, ["reviews"]),
  };
}
