import { Calendar } from 'lucide-react';
import { CLINIC_INFO, getValidSocialLinks, type PageRoute } from '../data/clinic';
import { VISION_CLOSING, VISION_POSITIONING } from '../data/vision';
import { DoctorEmblem } from './DoctorEmblem';
import { SocialLinks } from './SocialLinks';

interface FooterProps {
  onNavigate: (page: PageRoute, options?: { reason?: string; scrollToForm?: boolean }) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const hasSocialLinks = getValidSocialLinks().length > 0;

  return (
    <footer className="px-2 sm:px-4 md:px-6 pt-6 pb-2 sm:pb-4 bg-surface">
      <div className="max-w-7xl mx-auto rounded-[24px] md:rounded-[32px] surface-footer rim-footer overflow-hidden">
        <div
          className={`max-w-6xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-page-margin py-8 md:py-12 grid grid-cols-1 sm:grid-cols-2 ${
            hasSocialLinks ? 'lg:grid-cols-[1.35fr_1fr_0.9fr_0.85fr]' : 'md:grid-cols-3'
          } gap-gutter-lg md:gap-gutter-xl`}
        >
          <div className="flex flex-col gap-gutter-xs sm:gap-gutter-sm sm:col-span-2 lg:col-span-1">
            {/* Clinic Signboard Card with Official Emblem */}
            <div
              role="img"
              aria-label="Krishna Dental Clinic by Dr. Saravan Kumar Vemula, B.D.S., Lead General Dentist and Bio Clear Specialist"
              className="w-full max-w-[360px] rounded-2xl footer-signboard-card overflow-hidden mb-gutter-xs"
            >
              <div className="h-[2px] w-full bg-gradient-to-r from-primary-container via-primary to-secondary" />
              <div className="p-3.5 flex items-center gap-3">
                <div className="w-16 h-16 rounded-full emblem-ring flex items-center justify-center p-2 shrink-0 overflow-hidden">
                  <DoctorEmblem className="w-full h-full" />
                </div>
                <div className="min-w-0 flex flex-col gap-0.5">
                  <span className="font-display text-[14px] leading-tight font-semibold tracking-wider text-primary uppercase">
                    {CLINIC_INFO.clinicName}
                  </span>
                  <div className="h-px w-full bg-outline-variant my-0.5" />
                  <span className="font-headline text-[13px] leading-snug font-medium text-on-surface">
                    Dr. Saravan Kumar Vemula, B.D.S.
                  </span>
                  <span className="font-body text-xs leading-snug text-on-surface-variant">
                    Lead General Dentist and Bio Clear Specialist
                  </span>
                  <span className="font-mono text-xs font-medium text-primary tabular-nums pt-0.5">
                    {CLINIC_INFO.locationShort} · {CLINIC_INFO.phoneDisplay} / {CLINIC_INFO.alternatePhoneDisplay}
                  </span>
                </div>
              </div>
            </div>

            <span className="font-headline text-title-lg font-medium text-on-surface">
              {CLINIC_INFO.clinicName}
            </span>
            <p className="font-body text-body-sm text-on-surface-variant">{CLINIC_INFO.address}</p>
            <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
              <DoctorEmblem className="w-5 h-5 shrink-0" />
              <span>{CLINIC_INFO.doctorFull}</span>
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-title text-title-md text-on-surface">Clinic Hours &amp; Phone</span>
            <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
              Mon – Sat: {CLINIC_INFO.hoursWeekday}
            </span>
            <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
              Sun: {CLINIC_INFO.hoursSunday}
            </span>
            <div className="pt-gutter-xs flex flex-col gap-1">
              <a
                href={CLINIC_INFO.phoneHref}
                className="font-mono text-body-sm text-primary hover:underline tabular-nums w-fit"
              >
                Phone: {CLINIC_INFO.phoneDisplay}
              </a>
              <a
                href={CLINIC_INFO.alternatePhoneHref}
                className="font-mono text-body-sm text-primary hover:underline tabular-nums w-fit"
              >
                Alt: {CLINIC_INFO.alternatePhoneDisplay}
              </a>
            </div>
            <div className="pt-gutter-sm flex flex-col gap-0.5">
              <span className="font-label text-label-md text-muted">Email us</span>
              <a
                href="mailto:krishnadentalclinic91@gmail.com"
                className="font-body text-body-sm text-primary hover:underline break-all w-fit"
              >
                krishnadentalclinic91@gmail.com
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-0.5 items-start">
            <span className="font-title text-title-md text-on-surface mb-1">Quick Links</span>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="py-1 font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('treatments')}
              className="py-1 font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Treatments &amp; Services
            </button>
            <button
              type="button"
              onClick={() => onNavigate('awards')}
              className="py-1 font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Awards &amp; Certifications
            </button>
            <button
              type="button"
              onClick={() => onNavigate('vision')}
              className="py-1 font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Vision &amp; Philosophy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shoutout')}
              className="py-1 font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Patient ShoutOuts
            </button>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="py-1 font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Book an Appointment
            </button>
          </div>

          {hasSocialLinks && (
            <div className="flex flex-col gap-gutter-sm items-start">
              <span className="font-title text-title-md text-on-surface">Follow us</span>
              <SocialLinks variant="light" />
            </div>
          )}
        </div>

        {/* Bottom Closing Commitment Band */}
        <div className="surface-footer-closing">
          <div className="max-w-6xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-page-margin pt-gutter-md md:pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] md:pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1 max-w-2xl">
              <p className="font-label text-label-sm uppercase tracking-[0.14em] text-hero-accent">
                {VISION_POSITIONING.tagline}
              </p>
              <p className="font-headline text-[15px] md:text-title-md font-medium text-hero-text text-balance leading-snug">
                {VISION_CLOSING.statement}
              </p>
              <p className="font-body text-xs md:text-body-sm italic text-hero-muted">
                {VISION_CLOSING.signature}
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('booking', { scrollToForm: true })}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full hero-cta-primary transition-colors duration-state-change font-label text-label-md font-semibold cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Book an appointment</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
