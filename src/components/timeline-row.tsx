// Fila de la sección "Experiencia y educación": período, cargo o programa,
// organización y un resumen opcional. Mismo lenguaje visual que `project-row`.
export function TimelineRow({
  period,
  title,
  org,
  location,
  summary,
}: {
  period: string;
  title: string;
  org: string;
  location: string;
  summary?: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 border-b border-[var(--color-rule)] py-7 md:grid-cols-[200px_1fr_1.1fr] md:gap-8 md:py-9">
      <div className="font-mono text-[10px] tracking-[var(--tracking-widest)] text-bone-dim md:pt-2 md:text-[11px]">
        {period}
      </div>
      <div className="min-w-0">
        <div className="font-serif text-[clamp(22px,5vw,32px)] leading-[1.08] tracking-[var(--tracking-tight)]">
          {title}
        </div>
        <div className="mt-2 font-mono text-[10px] tracking-[var(--tracking-widest)] text-bone-muted">
          {org} · {location}
        </div>
      </div>
      {summary ? (
        <p className="text-[14px] leading-[1.6] text-bone-muted md:pt-1 md:text-[15px]">
          {summary}
        </p>
      ) : (
        <div className="hidden md:block" />
      )}
    </div>
  );
}
