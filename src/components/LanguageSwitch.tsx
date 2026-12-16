import type { StudyLocale } from "../../shared/types.ts";

export function LanguageSwitch({ locale, onChange }: { locale: StudyLocale; onChange: (locale: StudyLocale) => void }) {
  return <span className="language-control">
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18M5 7.5h14M5 16.5h14" /></svg>
    <select className="language-switch" aria-label={locale === "en" ? "Language" : "Idioma"} value={locale} onChange={(event) => onChange(event.target.value as StudyLocale)}>
      <option value="en">EN</option><option value="pt-BR">PT</option>
    </select>
  </span>;
}
