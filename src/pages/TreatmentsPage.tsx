import { useState } from 'react';
import {
  CLINIC_IMAGES,
  CLINIC_INFO,
  HOMEPAGE_TREATMENTS,
  ILLUSTRATIVE_RENDERS,
  type PageRoute,
} from '../data/clinic';
import { ClinicImage } from '../components/ClinicImage';

const SERVICES: readonly [title: string, description: string, bookingReason: string][] = [
  ['Bioclear specialist treatment', 'Advanced restorative technique for selected cases.', 'Bioclear treatment consultation'],
  ['Biomimetic dentistry', 'Conservative restorative care focused on preserving natural tooth structure.', 'Biomimetic dentistry consultation'],
  ['Bredent implant system', 'Dental implant consultation and implant services using the Bredent system.', 'Bredent dental implant consultation'],
  ['Full mouth rehabilitation', 'Comprehensive planning to restore oral function, bite and appearance.', 'Full mouth rehabilitation'],
  ['Laser dentistry', 'Laser-assisted dental procedures where clinically appropriate.', 'Laser dentistry consultation'],
  ['TMD treatment', 'Assessment and management planning for temporomandibular disorders.', 'TMD / jaw joint treatment'],
  ['Deprogrammers & sports splints', 'Oral appliances selected and fitted according to individual needs.', 'Deprogrammers / sports splints'],
  ['Orthodontics – MBT, self-ligating & PITS', 'Orthodontic treatment options based on individual assessment.', 'Orthodontics (MBT / self-ligating / PITS)'],
  ['Myofunctional appliances', 'Appliance options following orthodontic and functional assessment.', 'Myofunctional appliances'],
  ['Invisalign & clear aligners', 'Aligner-based orthodontic correction for suitable cases.', 'Invisalign / clear aligner treatment'],
  ['Crowns & bridges', 'Fixed restorative solutions to protect or replace teeth.', 'Crowns, Bridges, or Dentures'],
  ['Root canal treatment', 'Endodontic care to manage infection and preserve natural teeth where possible.', 'Toothache / Root Canal Consultation'],
  ['Periodontal flap surgery', 'Gum surgery with laser-assisted or non-laser approaches as clinically indicated.', 'Periodontal flap surgery'],
  ['General dental checkups & cleaning', 'Routine oral health examination and preventive care.', 'General Checkup & Cleaning'],
  ['Tooth extraction & wisdom tooth care', 'Assessment and treatment planning for teeth requiring removal.', 'Tooth Extraction / Wisdom Tooth'],
  ['Teeth whitening & veneers', 'Cosmetic options based on tooth condition and patient goals.', 'Teeth Whitening & Veneers'],
];

const GROUPS = [
  'All',
  'Restorative',
  'Implants',
  'Orthodontics',
  'Laser & Gum',
  'TMD & Appliances',
  'General & Cosmetic',
] as const;

type TreatmentGroup = (typeof GROUPS)[number];

function classify(title: string): TreatmentGroup {
  const lower = title.toLowerCase();
  if (lower.includes('implant')) return 'Implants';
  if (lower.includes('orthodont') || lower.includes('aligner') || lower.includes('myofunctional'))
    return 'Orthodontics';
  if (lower.includes('laser') || lower.includes('periodontal')) return 'Laser & Gum';
  if (lower.includes('tmd') || lower.includes('splint') || lower.includes('deprogrammer'))
    return 'TMD & Appliances';
  if (
    lower.includes('bioclear') ||
    lower.includes('biomimetic') ||
    lower.includes('crown') ||
    lower.includes('root canal') ||
    lower.includes('rehabilitation')
  )
    return 'Restorative';
  return 'General & Cosmetic';
}

export function TreatmentsPage({
  onNavigate,
}: {
  onNavigate: (page: PageRoute, options?: { reason?: string; scrollToForm?: boolean }) => void;
}) {
  const [filter, setFilter] = useState<TreatmentGroup>('All');
  const shown = SERVICES.filter(([title]) => filter === 'All' || classify(title) === filter);
  const countFor = (group: TreatmentGroup) =>
    group === 'All' ? SERVICES.length : SERVICES.filter(([title]) => classify(title) === group).length;
  const render = ILLUSTRATIVE_RENDERS.dentalModel;

  return (
    <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-6 md:py-10">
      <header className="surface-treatments rim-treatments rounded-[24px] md:rounded-[32px] p-6 md:p-10 mb-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center overflow-hidden">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h1 className="font-display text-[2rem] md:text-[2.75rem] leading-[1.12] tracking-[-0.03em] font-light text-hero-text">
            Treatments &amp; Services
          </h1>
          <p className="font-body text-body-md text-hero-body max-w-2xl leading-relaxed">
            Explore general, restorative, implant, orthodontic, laser-assisted and specialist dental
            services. Treatment recommendations are made after clinical examination.
          </p>
        </div>
        <div className="lg:col-span-5">
          <ClinicImage
            src={CLINIC_IMAGES.doctorSculptingLab}
            alt={`${CLINIC_INFO.doctorFull} sculpting a dental model in the laboratory at ${CLINIC_INFO.clinicName}`}
            width={1100}
            height={821}
            loading="eager"
            fallbackLabel={CLINIC_INFO.doctorFull}
            className="w-full rounded-2xl border border-white/15 object-cover aspect-[4/3] shadow-xl"
          />
        </div>
      </header>

      {/* Popular Everyday Treatments & Visit Durations */}
      <section className="mb-gutter-xl pb-gutter-xl border-b border-outline-variant">
        <div className="flex flex-col gap-gutter-xs max-w-prose mb-gutter-lg">
          <h2 className="font-headline text-headline-md md:text-headline-lg font-light text-on-surface text-balance">
            Popular treatments &amp; visit times
          </h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Common preventive, pain-relief, restorative and tooth-replacement appointments with
            typical visit durations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-start">
          {HOMEPAGE_TREATMENTS.map((item) => (
            <article
              key={item.id}
              className="bg-surface-container-lowest border border-border-treatment rounded-2xl p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-sm md:gap-gutter-md lux-card-hover"
            >
              <div className="flex flex-col gap-gutter-xs sm:gap-gutter-sm">
                <header className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-on-surface">{item.title}</h3>
                  <p className="font-body text-body-sm text-primary">{item.subtitle}</p>
                </header>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-2">
                <span className="font-mono text-label-md text-muted tabular-nums">
                  {item.durationOrVisits}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(item.targetPage, {
                      reason: item.bookingReason,
                      scrollToForm: item.targetPage === 'booking',
                    })
                  }
                  className="font-label text-label-lg text-primary hover:underline cursor-pointer"
                >
                  {item.actionLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Model render as the transition into the full service directory */}
      <section className="mb-gutter-xl pb-gutter-xl border-b border-outline-variant">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <figure className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <ClinicImage
              src={render.src}
              srcSet={render.srcSet}
              sizes="(min-width: 1024px) 480px, (min-width: 768px) 90vw, 100vw"
              alt={render.alt}
              width={render.width}
              height={render.height}
              loading="lazy"
              className="w-full h-auto block rounded-2xl border border-border-treatment object-cover"
            />
            <figcaption className="font-body text-body-sm text-muted">
              Illustrative dental model.
            </figcaption>
          </figure>

          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <h2
              id="service-directory-heading"
              className="font-headline text-headline-md md:text-headline-lg font-light text-on-surface text-balance"
            >
              All specialist &amp; general services
            </h2>
            <div className="flex flex-wrap gap-2">
              {GROUPS.map((group) => {
                const isActive = filter === group;
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFilter(group)}
                    className={`inline-flex items-baseline gap-1.5 rounded-full px-4 py-2 min-h-[40px] border font-label text-label-md sm:text-label-lg cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-primary text-on-primary border-primary font-semibold'
                        : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary/50 hover:text-on-surface'
                    }`}
                  >
                    <span>{group}</span>
                    <span className="font-mono text-label-sm tabular-nums opacity-70">
                      {countFor(group)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="service-directory-heading">
        {shown.length === 0 ? (
          <div className="border border-outline-variant rounded-2xl p-gutter-lg flex flex-col items-start gap-gutter-sm">
            <p className="font-body text-body-md text-on-surface-variant">
              No services are listed under {filter}.
            </p>
            <button
              type="button"
              onClick={() => setFilter('All')}
              className="font-label text-label-lg text-primary hover:underline underline-offset-4 cursor-pointer"
            >
              Show all services
            </button>
          </div>
        ) : (
          <ul className="list-none border-y border-outline-variant divide-y divide-outline-variant">
            {shown.map(([title, desc, bookingReason]) => (
              <li
                key={title}
                className="py-gutter-md transition-colors hover:bg-surface-container-low"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-x-gutter-md gap-y-gutter-xs items-baseline">
                  <h3 className="md:col-span-4 font-title text-title-lg text-on-surface text-balance">
                    {title}
                  </h3>
                  <p className="md:col-span-6 font-body text-body-sm text-on-surface-variant leading-relaxed">
                    {desc}
                  </p>
                  <div className="md:col-span-2 md:text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('booking', { reason: bookingReason, scrollToForm: true })
                      }
                      className="font-label text-label-lg text-primary hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      Book consultation
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-gutter-xl text-body-sm text-muted">
        Availability and suitability vary by individual diagnosis. Please contact the clinic for an
        assessment.
      </p>
    </div>
  );
}
