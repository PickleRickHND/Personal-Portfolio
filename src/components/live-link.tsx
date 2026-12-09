// Enlace al sitio en producción de un proyecto. Sin hooks para poder usarse
// tanto en server components (case study) como en client components (Featured).
// Abre en pestaña nueva con `noopener noreferrer` para no exponer window.opener.
export function LiveLink({
  href,
  label,
  newTabLabel,
}: {
  href: string;
  label: string;
  newTabLabel: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-3 rounded-full border border-[var(--color-rule)] px-5 py-2.5 text-[13px] text-bone-muted transition-colors hover:border-[var(--color-bone)] hover:text-bone sm:px-6 sm:py-3 sm:text-[14px]"
    >
      {label}
      <span aria-hidden="true" className="font-serif text-[18px] leading-none">
        ↗
      </span>
      <span className="sr-only">({newTabLabel})</span>
    </a>
  );
}
