import type { CertificationId } from "../../shared/types.ts";

export function CertificationIcon({ id }: { id: CertificationId }) {
  return (
    <svg className="certification-icon" data-certification-icon={id} data-icon-shape={id === "saa-c03" ? "drafting-compass" : undefined} aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {id === "clf-c02" ? <path d="M14 34h20a8 8 0 0 0 1-16 11 11 0 0 0-21-1 8.5 8.5 0 0 0 0 17Z" /> :
        id === "saa-c03" ? <><circle cx="24" cy="12" r="4" /><path d="M24 8V5M21 15 11 39l5-5M27 15l10 24-5-5M16 27c5 4 11 4 16 0" /></> :
        id === "aif-c01" ? <><rect x="11" y="15" width="26" height="22" rx="6" /><path d="M24 9v6M20 9h8M11 24H7m34 0h-4M18 29h12" /><circle cx="18.5" cy="23" r="1.5" fill="currentColor" stroke="none" /><circle cx="29.5" cy="23" r="1.5" fill="currentColor" stroke="none" /></> :
          <><rect x="9" y="16" width="30" height="22" rx="3" /><path d="M18 16v-4a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4M9 25h30M21 25v3h6v-3" /></>}
    </svg>
  );
}
