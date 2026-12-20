import Image from "next/image";
import { FaLaptopCode } from "react-icons/fa6";

// Fila de la sección "Experiencia y educación": período, logo de la organización,
// cargo o programa, organización y un resumen opcional. Mismo lenguaje visual que
// `project-row`. El logo va sobre un recuadro blanco porque la mayoría de los
// isotipos son oscuros y se pierden sobre el fondo tinta; es decorativo (alt
// vacío) porque el nombre de la organización ya aparece como texto al lado.
export function TimelineRow({
  period,
  title,
  org,
  location,
  summary,
  logo,
}: {
  period: string;
  title: string;
  org: string;
  location: string;
  summary?: string;
  /** Ruta del isotipo en `public/`; `null` muestra el ícono genérico. */
  logo: string | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 border-b border-[var(--color-rule)] py-7 md:grid-cols-[200px_1fr_1.1fr] md:gap-8 md:py-9">
      <div className="font-mono text-[10px] tracking-[var(--tracking-widest)] text-bone-dim md:pt-2 md:text-[11px]">
        {period}
      </div>
      <div className="flex min-w-0 items-start gap-4 md:gap-5">
        <span
          aria-hidden
          data-testid="timeline-logo"
          className="mt-0.5 flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white p-2 md:size-12"
        >
          {logo ? (
            <Image
              src={logo}
              alt=""
              width={32}
              height={32}
              className="size-full object-contain"
            />
          ) : (
            <FaLaptopCode className="size-6 text-ink" />
          )}
        </span>
        <div className="min-w-0">
          <div className="font-serif text-[clamp(22px,5vw,32px)] leading-[1.08] tracking-[var(--tracking-tight)]">
            {title}
          </div>
          <div className="mt-2 font-mono text-[10px] tracking-[var(--tracking-widest)] text-bone-muted">
            {org} · {location}
          </div>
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
