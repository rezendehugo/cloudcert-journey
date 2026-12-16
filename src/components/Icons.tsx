import type { ReactNode } from "react";

export function Icon({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <span className="icon" aria-label={label} aria-hidden={label ? undefined : true}>
      {children}
    </span>
  );
}

export const icons = {
  home: "⌂",
  learn: "◫",
  practice: "✦",
  simulation: "◷",
  results: "▥",
  bank: "⇅",
  check: "✓",
  flag: "⚑",
};
