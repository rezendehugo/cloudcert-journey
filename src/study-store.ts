import type { StoredAttempt, StudyStore } from "../shared/study-service.ts";

/** One database per deployment path, including GitHub Pages project sites. */
export function indexedStudyStore(name: string): StudyStore {
  let connection: Promise<IDBDatabase> | undefined;
  function open(): Promise<IDBDatabase> {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        if (!globalThis.indexedDB) { reject(new Error("Browser storage is unavailable.")); return; }
        const request = indexedDB.open(name, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("attempts", { keyPath: "id" });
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
  async function transaction<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore, done: (value: T) => void, fail: (error: unknown) => void) => void): Promise<T> {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction("attempts", mode);
      let value: T;
      let failure: unknown;
      const fail = (error: unknown) => { failure = error; tx.abort(); };
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error("Could not save study data."));
      tx.onerror = () => { failure ??= tx.error; };
      try { work(tx.objectStore("attempts"), (result) => { value = result; }, fail); }
      catch (error) { fail(error); }
    });
  }
  return {
    all: () => transaction<StoredAttempt[]>("readonly", (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result as StoredAttempt[]);
    }),
    put: (record) => transaction<void>("readwrite", (store, done) => { store.put(record); done(undefined); }),
    update: (id, change) => transaction<StoredAttempt>("readwrite", (store, done, fail) => {
      const request = store.get(id);
      request.onsuccess = () => {
        try {
          if (!request.result) throw new Error("Attempt not found");
          const next = change(request.result as StoredAttempt);
          store.put(next);
          done(next);
        } catch (error) { fail(error); }
      };
    }),
    clear: () => transaction<void>("readwrite", (store, done) => { store.clear(); done(undefined); }),
  };
}
