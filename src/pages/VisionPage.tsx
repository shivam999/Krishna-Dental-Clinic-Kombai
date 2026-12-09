import {
  Calendar,
  IndianRupee,
  MessageSquareText,
  Phone,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { CLINIC_INFO, type PageRoute } from '../data/clinic';
import { VISION_PAGE, VISION_PILLARS, type VisionPillar } from '../data/vision';
import { SocialLinks } from '../components/SocialLinks';
import { VisionPhilosophySection } from '../components/VisionPhilosophySection';

interface VisionPageProps {
  onNavigate: (page: PageRoute, options?: { reason?: string; scrollToForm?: boolean }) => void;
}

const PILLAR_ICONS: Record<NonNullable<VisionPillar['icon']>, LucideIcon> = {
  explain: MessageSquareText,
  price: IndianRupee,
  modern: Sparkles,
  safety: ShieldCheck,
};

export function VisionPage({ onNavigate }: VisionPageProps) {
  return (
    <>
      {/* Hero Banner */}
      <div className="px-2 sm:px-4 md:px-6 pt-4 md:pt-6 bg-surface">
        <section className="max-w-7xl mx-auto rounded-[24px] md:rounded-[32px] surface-hero rim-hero text-hero-text py-10 md:py-16 overflow-hidden">
          <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            {/* Left: Eyebrow, Inter Display H1 with Restrained Fraunces Italic Accent, Lead & Actions */}
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg vision-reveal">
              <div className="flex flex-col gap-gutter-md">
                <p className="font-label text-label-sm text-hero-accent tracking-[0.14em] uppercase">
                  {VISION_PAGE.eyebrow}
                </p>

                <h1 className="font-display font-light text-[2rem] sm:text-5xl lg:text-[3.25rem] leading-[1.12] tracking-[-0.03em] text-balance text-hero-text">
                  {VISION_PAGE.headline.before}
                  <em className="font-serif italic font-normal text-hero-accent">
                    {VISION_PAGE.headline.accent}
                  </em>
                  {VISION_PAGE.headline.after}
                </h1>

                <p className="font-body text-body-md sm:text-body-lg text-hero-body leading-relaxed max-w-prose text-pretty">
                  {VISION_PAGE.lead}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm sm:gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('booking', { scrollToForm: true })}
                  className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-6 py-3 rounded-full hero-cta-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg font-semibold">Book online</span>
                </button>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-6 py-3 rounded-full hero-cta-secondary transition-colors duration-state-change whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-hero-accent shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg">Call to book</span>
                </a>
              </div>
            </div>

            {/* Right: Four Core Pillars 2x2 Frosted Glass Grid */}
            <div className="lg:col-span-6">
              <h2 className="sr-only">Why patients choose us</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {VISION_PILLARS.map((pillar) => {
                  const Icon = pillar.icon ? PILLAR_ICONS[pillar.icon] : ShieldCheck;
                  return (
                    <div
                      key={pillar.title}
                      className="vision-pillar-aura glass-card rounded-2xl p-5 flex flex-col gap-gutter-sm"
                    >
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl hero-surface-chip text-hero-accent shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-title text-title-md text-hero-text">
                        {pillar.title}
                      </h3>
                      <p className="font-body text-body-sm text-hero-body leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Editorial Body Sections */}
      <VisionPhilosophySection />

      {/* Closing Commitment Band */}
      <div className="px-2 sm:px-4 md:px-6 pb-4 bg-surface">
        <section
          aria-label="Book your visit"
          className="max-w-7xl mx-auto rounded-[24px] md:rounded-[32px] surface-treatments rim-treatments text-hero-text py-10 md:py-16 overflow-hidden"
        >
          <div className="max-w-3xl mx-auto px-gutter-md md:px-page-margin text-center flex flex-col items-center gap-gutter-md">
            <p className="font-body text-body-lg sm:text-[1.2rem] leading-relaxed text-hero-text max-w-prose text-balance">
              {VISION_PAGE.closing.statement}
            </p>
            <p className="font-serif italic font-normal text-[1.375rem] sm:text-[1.75rem] leading-snug text-hero-accent text-balance">
              {VISION_PAGE.closing.signature}
            </p>
            <div className="pt-gutter-sm flex flex-wrap items-center justify-center gap-gutter-sm sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('booking', { scrollToForm: true })}
                className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-6 py-3 rounded-full hero-cta-primary transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-lg font-semibold">Book online</span>
              </button>
              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-6 py-3 rounded-full hero-cta-secondary transition-colors duration-state-change whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-hero-accent shrink-0" aria-hidden="true" />
                <span className="font-label text-label-lg">Call to book</span>
              </a>
            </div>
            <SocialLinks variant="dark" className="justify-center pt-gutter-xs" />
          </div>
        </section>
      </div>
    </>
  );
}
