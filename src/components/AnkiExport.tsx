import { useState } from "react";
import type { StudyLocale } from "../../shared/types.ts";
import { buildAnkiTsv, type AnkiCard } from "../anki-export.ts";
import { downloadText } from "../resultExport.ts";

export function AnkiExport({ locale, filename, loadCards, allowNotes = false }: {
  locale: StudyLocale;
  filename: string;
  loadCards: (includeNotes: boolean) => AnkiCard[] | Promise<AnkiCard[]>;
  allowNotes?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(false);
  const [cards, setCards] = useState<AnkiCard[]>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const pt = locale === "pt-BR";

  async function preview(includeNotes: boolean) {
    setNotes(includeNotes);
    setCards(undefined);
    setLoading(true);
    setError(false);
    try { setCards(await loadCards(includeNotes)); }
    catch { setError(true); }
    finally { setLoading(false); }
  }

  return <div className="anki-export">
    <button className="button secondary" aria-expanded={open} onClick={() => {
      setOpen(!open);
      if (!open) void preview(false);
    }}>{pt ? "Exportar para o Anki" : "Export to Anki"}</button>
    {open && <section className="anki-preview" aria-label={pt ? "Prévia do Anki" : "Anki preview"}>
      {allowNotes && <label><input type="checkbox" checked={notes} disabled={loading} onChange={(event) => void preview(event.target.checked)} /> {pt ? "Incluir minhas anotações" : "Include my notes in Anki"}</label>}
      {loading && <p role="status">{pt ? "Preparando cartões…" : "Preparing cards…"}</p>}
      {error && <p role="alert">{pt ? "Não foi possível preparar os cartões." : "Could not prepare cards."}</p>}
      {cards && <p role="status">{pt ? `Cartões disponíveis (${cards.length})` : `Cards ready (${cards.length})`}</p>}
      {cards?.[0] && <>
        <details><summary>{pt ? "Ver um cartão" : "Preview one card"}</summary>
          <dl><dt>{pt ? "Frente" : "Front"}</dt><dd>{cards[0].front}</dd>
            <dt>{pt ? "Verso" : "Back"}</dt><dd>{cards[0].back.join("\n")}</dd></dl>
        </details>
        <button className="button primary compact" onClick={() => downloadText(filename, buildAnkiTsv(cards), "text/tab-separated-values")}>{pt ? "Baixar TSV" : "Download TSV"}</button>
      </>}
      <a href="https://github.com/rezendehugo/cloudcert-journey/blob/beta/next/docs/ANKI.md">{pt ? "Como importar no Anki" : "Anki import instructions"}</a>
    </section>}
  </div>;
}
