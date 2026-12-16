import type { StudyLocale } from "../../shared/types.ts";

export function LanguageSwitch({ locale, onChange }: { locale: StudyLocale; onChange: (locale: StudyLocale) => void }) {
  return <button className="language-switch" type="button" data-locale={locale} aria-label={locale === "en" ? "Switch language to Português (Brasil)" : "Mudar idioma para English"} onClick={() => onChange(locale === "en" ? "pt-BR" : "en")}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18M5 7.5h14M5 16.5h14" /></svg><span>{locale === "en" ? "EN · PT" : "PT · EN"}</span></button>;
}
