import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Phone, ShieldCheck, X } from 'lucide-react';
import {
  CLINIC_AWARDS,
  CLINIC_CREDENTIALS,
  CLINIC_IMAGES,
  CLINIC_INFO,
  type AwardCategory,
  type AwardItem,
  type PageRoute,
} from '../data/clinic';
import { ClinicImage } from '../components/ClinicImage';

interface AwardsPageProps {
  onNavigate: (page: PageRoute, options?: { reason?: string; scrollToForm?: boolean }) => void;
}

const AWARD_TABS: {
  id: AwardCategory;
  desktopLabel: string;
  mobileLabel: string;
}[] = [
  { id: 'all', desktopLabel: 'All recognitions', mobileLabel: 'All' },
  { id: 'clinical', desktopLabel: 'Training & Education', mobileLabel: 'Training' },

  { id: 'accreditation', desktopLabel: 'Memberships', mobileLabel: 'Membership' },
];

export function AwardsPage({ onNavigate }: AwardsPageProps) {
  const [activeCategory, setActiveCategory] = useState<AwardCategory>('all');
  const [selectedAward, setSelectedAward] = useState<AwardItem | null>(null);

  useEffect(() => {
    if (!selectedAward) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedAward(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedAward]);

  const visibleAwards =
    activeCategory === 'all'
      ? CLINIC_AWARDS
      : CLINIC_AWARDS.filter((award) => award.category === activeCategory);

  return (
    <>
      {/* Hero Banner */}
      <div className="px-2 sm:px-4 md:px-6 pt-4 md:pt-6 bg-surface">
        <section className="max-w-7xl mx-auto rounded-[24px] md:rounded-[32px] surface-hero rim-hero text-hero-text py-8 md:py-12 overflow-hidden">
          <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            {/* Left: Headline + Pill CTAs */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-hero-accent tracking-[0.14em] uppercase">
                  {CLINIC_INFO.doctorFull}
                </span>
                <h1 className="font-display text-[2rem] sm:text-[2.5rem] leading-[1.12] tracking-[-0.025em] font-light text-hero-text text-balance">
                  Awards &amp; certifications
                </h1>
                <p className="font-body text-body-md text-hero-body text-pretty leading-relaxed">
                  Explore Dr. Saravan Kumar Vemula’s professional training, continuing dental education, clinical masterclasses and membership certificates.
                </p>
              </div>

              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm sm:gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('booking', { scrollToForm: true })}
                  className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-5 sm:px-6 py-3 rounded-full hero-cta-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <span className="font-label text-label-lg font-semibold">Book online</span>
                </button>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-5 sm:px-6 py-3 rounded-full hero-cta-secondary transition-colors duration-state-change whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-hero-accent shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg">Call to book</span>
                </a>
              </div>
            </div>

            {/* Center: Doctor Treating Patient */}
            <div className="lg:col-span-3 flex justify-center">
              <ClinicImage
                src={CLINIC_IMAGES.doctorTreatingPatient}
                alt={`${CLINIC_INFO.doctorFull} treating a patient at ${CLINIC_INFO.clinicName}`}
                width={821}
                height={1100}
                loading="eager"
                fallbackLabel={CLINIC_INFO.doctorFull}
                className="w-44 lg:w-full max-w-xs rounded-2xl border border-white/15 object-cover aspect-[3/4] shadow-xl"
              />
            </div>

            {/* Right: Frosted Glass Recognition Summary Callout Box */}
            <div className="lg:col-span-4 flex flex-col items-center gap-gutter-sm md:gap-gutter-md">
              <div className="w-full glass-card rounded-2xl p-6 text-center flex flex-col items-center gap-1.5 shadow-xl">
                <span className="font-label text-label-sm text-hero-accent uppercase tracking-[0.14em]">
                  Credentials &amp; Recognition
                </span>
                <div className="flex items-baseline justify-center gap-gutter-xs">
                  <span className="font-display text-display-lg-mobile md:text-[2.5rem] font-light text-hero-text tabular-nums">
                    {CLINIC_AWARDS.length} certificates
                  </span>
                </div>
                <p className="font-body text-body-sm text-hero-body">
                  Training, education &amp; membership
                </p>
              </div>
              <p className="font-body text-body-sm text-hero-muted text-center">
                Certificates supplied by the clinic
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Filter Tabs & Awards Grid */}
      <section className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl md:py-section">
        {CLINIC_AWARDS.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-gutter-xs sm:gap-gutter-sm mb-gutter-lg md:mb-gutter-xl"
            role="tablist"
            aria-label="Award categories"
          >
            {AWARD_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 rounded-full border font-label text-label-md sm:text-label-lg transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-primary text-on-primary border-primary font-semibold'
                      : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary/50 hover:text-on-surface'
                  }`}
                >
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.desktopLabel}</span>
                </button>
              );
            })}
          </div>
        )}

        {visibleAwards.length === 0 && (
          <div className="rounded-2xl border border-dashed border-outline bg-surface-container-lowest p-8 md:p-12 text-center">
            <h2 className="font-title text-title-lg text-on-surface">Awards &amp; certifications</h2>
            <p className="mt-2 max-w-2xl mx-auto font-body text-body-md text-on-surface-variant">
              The certificates below document continuing education, hands-on clinical training, professional development and membership. Select any certificate to view its details.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch">
          {visibleAwards.map((award) => (
            <article
              key={award.id}
              className="h-full bg-surface-container-lowest border border-border-credential rounded-2xl p-gutter-md md:p-5 flex flex-col justify-between gap-gutter-md lux-card-hover"
            >
              <button
                type="button"
                onClick={() => setSelectedAward(award)}
                className="block w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container cursor-zoom-in"
                aria-label={`View ${award.title} certificate`}
              >
                <img
                  src={award.image}
                  alt={`${award.title} certificate`}
                  width={award.imageWidth}
                  height={award.imageHeight}
                  className="w-full aspect-[4/3] object-contain bg-surface-container p-1"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <div className="flex flex-col gap-gutter-xs sm:gap-gutter-sm">
                <header className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-muted">
                      {award.categoryLabel} · {award.location}
                    </span>
                    <span className="font-mono text-label-md text-primary bg-surface-variant border border-primary/30 px-2.5 py-0.5 rounded-full tabular-nums shrink-0 whitespace-nowrap">
                      {award.year}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface">{award.title}</h2>
                  <p className="font-body text-body-sm text-primary">{award.organization}</p>
                </header>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {award.description}
                </p>
              </div>
              <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-muted truncate">
                  {award.recipient}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAward(award)}
                  className="font-label text-label-lg text-primary hover:underline cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Certificate details
                </button>
              </footer>
            </article>
          ))}
        </div>

        {/* Clinical Standards & Registrations Strip */}
        <div className="mt-gutter-xl md:mt-section surface-treatments rim-treatments rounded-[24px] p-gutter-lg md:p-8 flex flex-col gap-gutter-lg overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h2 className="font-headline text-headline-md font-light text-hero-text">
                Professional development
              </h2>
              <p className="font-body text-body-md text-hero-body">
                These certificates reflect ongoing learning across restorative dentistry, implant protocols, orthodontic-related care and endodontics.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('booking', { scrollToForm: true })}
              className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3 rounded-full hero-cta-primary transition-colors duration-state-change shrink-0 cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              <span className="font-label text-label-lg font-semibold">
                Book a consultation
              </span>
            </button>
          </div>

          {CLINIC_CREDENTIALS.length === 0 && (
            <p className="rounded-xl hero-surface-card p-5 font-body text-body-sm text-hero-body">
              Additional statutory registrations and clinic compliance documents are not represented by this certificate gallery.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {CLINIC_CREDENTIALS.map((cred) => (
              <div
                key={cred.title}
                className="hero-surface-card rounded-2xl p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center gap-gutter-xs text-hero-accent">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md">{cred.label}</span>
                </div>
                <h3 className="font-title text-title-md text-hero-text">{cred.title}</h3>
                <p className="font-body text-body-sm text-hero-body">{cred.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Citation Detail Modal */}
      {selectedAward && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="award-modal-title"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-gutter-sm sm:p-gutter-md pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-y-auto"
          onClick={() => setSelectedAward(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] max-h-[90dvh] overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] bg-surface-container-lowest border border-border-avatar rounded-2xl p-gutter-md sm:p-gutter-lg md:p-gutter-xl my-auto flex flex-col gap-gutter-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm text-primary">
                <Award className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-md">
                  {selectedAward.categoryLabel} · {selectedAward.year}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAward(null)}
                aria-label="Close certificate details"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-border-avatar bg-surface-container text-on-surface-variant hover:border-primary/60 hover:text-primary transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <img
              src={selectedAward.image}
              alt={`${selectedAward.title} certificate`}
              width={selectedAward.imageWidth}
              height={selectedAward.imageHeight}
              decoding="async"
              className="w-full max-h-64 object-contain rounded-xl border border-outline-variant bg-surface-container p-1.5"
            />
            <div className="flex flex-col gap-gutter-xs">
              <h2 id="award-modal-title" className="font-headline text-headline-md text-on-surface">
                {selectedAward.title}
              </h2>
              <p className="font-title text-title-md text-primary">{selectedAward.organization}</p>
            </div>

            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {selectedAward.citation}
            </p>

            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-gutter-md flex flex-col gap-2">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-muted">Recipient</span>
                <span className="font-label text-label-md text-on-surface">
                  {selectedAward.recipient}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-muted">Location</span>
                <span className="font-label text-label-md text-on-surface">
                  {selectedAward.location}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-muted">Year awarded</span>
                <span className="font-mono text-mono-md text-primary tabular-nums">
                  {selectedAward.year}
                </span>
              </div>
            </div>

            <div className="pt-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm md:gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
                <span>Certificate supplied by the clinic</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedAward(null);
                  onNavigate('booking', { scrollToForm: true });
                }}
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Book visit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
