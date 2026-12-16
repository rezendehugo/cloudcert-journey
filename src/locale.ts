import type { StudyLocale } from "../shared/types.ts";

export const LOCALE_KEY = "cloud-certification-lab:locale";

export interface LocalePreference {
  locale: StudyLocale;
  cleanUrl: string;
}

/** English remains the default; a learner's explicit language choice persists locally. */
export function readLocalePreference(storage: Pick<Storage, "getItem" | "setItem">, href: string): LocalePreference {
  const url = new URL(href);
  // Preserve compatibility with links used while PT-BR was an invite-only preview.
  if (url.searchParams.get("canary") === "pt-BR") {
    storage.setItem(LOCALE_KEY, "pt-BR");
    url.searchParams.delete("canary");
  }

  const requested = storage.getItem(LOCALE_KEY);
  const locale: StudyLocale = requested === "pt-BR" ? "pt-BR" : "en";
  return { locale, cleanUrl: `${url.pathname}${url.search}${url.hash}` };
}

export function writeLocalePreference(
  storage: Pick<Storage, "setItem">,
  locale: StudyLocale,
): void {
  storage.setItem(LOCALE_KEY, locale);
}
