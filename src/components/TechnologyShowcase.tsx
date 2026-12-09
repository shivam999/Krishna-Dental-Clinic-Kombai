import { ArrowRight } from 'lucide-react';
import {
  CLINIC_CREDENTIALS,
  ILLUSTRATIVE_RENDERS,
  ILLUSTRATIVE_RENDER_CAPTION,
} from '../data/clinic';
import { ClinicImage } from './ClinicImage';

export interface TechnologyShowcaseProps {
  /** Navigates to the treatments route. */
  onViewTreatments: () => void;
}

/**
 * Clinical standards — pairs a captioned equipment render with the clinic's
 * stated credentials. The render illustrates; the ledger carries the evidence.
 * Records are separated by rules rather than boxed into cards.
 */
export function TechnologyShowcase({ onViewTreatments }: TechnologyShowcaseProps) {
  const render = ILLUSTRATIVE_RENDERS.operatory;

  return (
    <section
      aria-labelledby="clinical-standards-heading"
      className="bg-surface-container-low border-t border-border-panel py-gutter-xl md:py-section"
    >
      <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-lg md:gap-gutter-xl">
        <h2
          id="clinical-standards-heading"
          className="font-headline text-headline-lg-mobile md:text-headline-lg font-light text-on-surface text-balance max-w-prose"
        >
          Clinical standards
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
          <ul className="flex flex-col lg:col-span-5 lg:col-start-8 lg:row-start-1">
            {CLINIC_CREDENTIALS.map((credential) => (
              <li
                key={credential.label}
                className="border-t border-outline-variant first:border-t-0 first:pt-0 py-gutter-md flex flex-col gap-gutter-xs"
              >
                <span className="font-label text-label-md text-primary uppercase tracking-[0.08em]">
                  {credential.label}
                </span>
                <h3 className="font-title text-title-lg text-on-surface text-balance">
                  {credential.title}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {credential.detail}
                </p>
              </li>
            ))}
          </ul>

          <figure className="lg:col-span-7 lg:col-start-1 lg:row-start-1 flex flex-col gap-gutter-sm">
            <div className="overflow-hidden rounded-2xl border border-border-panel bg-surface-container-lowest">
              <ClinicImage
                src={render.src}
                srcSet={render.srcSet}
                sizes="(min-width: 1024px) 672px, (min-width: 768px) 90vw, 100vw"
                alt={render.alt}
                width={render.width}
                height={render.height}
                loading="lazy"
                fetchPriority="low"
                className="w-full h-auto block object-cover"
              />
            </div>
            <figcaption className="font-body text-body-sm text-muted">
              {ILLUSTRATIVE_RENDER_CAPTION}
            </figcaption>
          </figure>
        </div>

        <div>
          <button
            type="button"
            onClick={onViewTreatments}
            className="inline-flex items-center justify-center gap-gutter-xs px-6 py-2.5 rounded-full border border-border-avatar bg-surface-container-lowest text-primary hover:border-primary/60 hover:bg-surface-variant transition-colors duration-state-change font-label text-label-lg cursor-pointer whitespace-nowrap"
          >
            <span>View treatments</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
