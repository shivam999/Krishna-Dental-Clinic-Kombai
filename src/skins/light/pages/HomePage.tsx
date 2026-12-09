import { lazy, Suspense, useEffect, useState } from 'react';
import { MapPin, Navigation, Phone } from 'lucide-react';
import {
  CLINIC_IMAGES,
  CLINIC_INFO,
  type BookingRequest,
  type PageRoute,
} from '../../../data/clinic';
import { ClinicImage } from '../components/ClinicImage';
import { DoctorEmblem } from '../components/DoctorEmblem';
import { HomeVisionPreview } from '../components/HomeVisionPreview';
import { SocialLinks } from '../components/SocialLinks';
import { TechnologyShowcase } from '../components/TechnologyShowcase';
import type { CreateServerBookingResponse } from '../../../utils/bookingsApi';

const ClinicDirectionsMap = lazy(() =>
  import('../components/ClinicDirectionsMap').then((m) => ({ default: m.ClinicDirectionsMap })),
);
const QuickBookingModal = lazy(() =>
  import('../components/QuickBookingModal').then((m) => ({ default: m.QuickBookingModal })),
);

interface HomePageProps {
  onNavigate?: (
    page: PageRoute,
    options?: { reason?: string; scrollToForm?: boolean },
  ) => void;
  savedBookings: BookingRequest[];
  onSubmitBooking: (
    booking: Omit<BookingRequest, 'id' | 'createdAt'>,
  ) => Promise<CreateServerBookingResponse>;
}

function isMobilePhoneDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;

  const ua = navigator.userAgent || '';
  const isExplicitTablet =
    /iPad|Tablet|PlayBook|Silk|Kindle|Nexus 7|Nexus 9|Nexus 10|SM-T|GT-P|KFAPWI/i.test(ua) ||
    (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);

  if (isExplicitTablet) return false;

  const minScreenDim = Math.min(
    window.screen.width || window.innerWidth,
    window.screen.height || window.innerHeight,
  );

  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData;
  if (typeof uaData?.mobile === 'boolean') {
    return uaData.mobile && minScreenDim < 600;
  }

  const isPhoneUa =
    /iPhone|iPod|Windows Phone|IEMobile|Opera Mini|BlackBerry|BB10/i.test(ua) ||
    (/Android/i.test(ua) && /Mobile/i.test(ua));

  return isPhoneUa && minScreenDim < 600;
}

export function HomePage({ onNavigate, savedBookings, onSubmitBooking }: HomePageProps) {
  const [quickBookOpen, setQuickBookOpen] = useState(false);
  const [isMobilePhone, setIsMobilePhone] = useState(() => isMobilePhoneDevice());

  useEffect(() => {
    const updateDeviceType = () => setIsMobilePhone(isMobilePhoneDevice());
    window.addEventListener('resize', updateDeviceType);
    window.addEventListener('orientationchange', updateDeviceType);
    return () => {
      window.removeEventListener('resize', updateDeviceType);
      window.removeEventListener('orientationchange', updateDeviceType);
    };
  }, []);

  return (
    <>
      {/* Consultation & Dental Checkup Fee Banner — Visible Immediately Above the Fold */}
      <section
        aria-label="Consultation and checkup fee"
        className="bg-secondary-container text-on-secondary-container border-b border-secondary/30"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-2.5 flex items-center justify-between gap-gutter-sm sm:gap-gutter-md">
          <div className="flex flex-wrap items-center gap-x-gutter-sm sm:gap-x-gutter-md gap-y-0.5 min-w-0">
            <div className="flex items-baseline gap-1 shrink-0">
              <span className="font-display text-title-lg sm:text-headline-md text-tertiary tabular-nums leading-none">
                {CLINIC_INFO.consultationFee}
              </span>
              <span className="font-label text-label-sm sm:text-label-md text-on-secondary-container/80 whitespace-nowrap">
                / visit
              </span>
            </div>

            <div className="hidden sm:block w-px h-5 bg-secondary/35 shrink-0" aria-hidden="true" />

            <p className="font-body text-body-sm sm:text-body-md text-on-secondary-container leading-snug">
              <strong className="font-display font-semibold text-tertiary">
                Consultation &amp; Dental Checkup Fee
              </strong>
              <span className="hidden lg:inline text-on-secondary-container/90">
                {' '}· Includes full oral examination &amp; written treatment plan
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setQuickBookOpen(true)}
            className="inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change font-label text-label-md sm:text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book checkup
          </button>
        </div>
      </section>

      {/* Full-Width Hero Banner with Seamless Full-Height Doctor Portrait */}
      <section className="bg-primary-container text-on-primary-container relative overflow-hidden pt-gutter-lg lg:py-0">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-center lg:min-h-[430px] xl:min-h-[460px]">
          {/* Left: Bold Headline + Dual White Pill CTAs */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg lg:py-gutter-lg z-10">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-display text-[26px] leading-[32px] sm:text-[30px] sm:leading-[38px] md:text-[34px] md:leading-[42px] tracking-[-0.5px] font-semibold text-on-primary-container text-balance">
                General, restorative and specialist dentistry in Chilakaluripet.
              </h1>
              <p className="font-body text-body-md text-on-primary-container/95 text-pretty max-w-md">
                No advance payment. Pay at the clinic after your consultation.
              </p>
            </div>

            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-gutter-sm sm:gap-gutter-md">
              <button
                type="button"
                onClick={() => setQuickBookOpen(true)}
                className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-md sm:px-gutter-lg py-3 rounded-full bg-surface-container-lowest text-primary hover:bg-surface-variant transition-colors duration-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="font-label text-label-lg">Book online</span>
              </button>
              <a
                href={isMobilePhone ? CLINIC_INFO.phoneHref : CLINIC_INFO.whatsappHref}
                target={isMobilePhone ? undefined : '_blank'}
                rel={isMobilePhone ? undefined : 'noopener noreferrer'}
                className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-md sm:px-gutter-lg py-3 rounded-full bg-surface-container-lowest text-primary hover:bg-surface-variant transition-colors duration-state-change whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-lg">Call to book</span>
              </a>
            </div>

            <span className="hidden sm:flex flex-wrap items-center gap-x-gutter-md gap-y-1 font-body text-body-sm text-on-primary-container">
              <span className="whitespace-nowrap">Open Mon–Sat: {CLINIC_INFO.hoursWeekday}</span>
              <span className="whitespace-nowrap">Sun: {CLINIC_INFO.hoursSunday}</span>
            </span>

            <SocialLinks variant="dark" />
          </div>

          {/* Center: Seamless hero portrait */}
          <div className="lg:col-span-7 self-end flex justify-center items-end relative">
            <div className="relative w-full max-w-[380px] sm:max-w-[420px] lg:max-w-[520px] flex items-end justify-center [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_16%,black_84%,transparent_100%)] [mask-image:linear-gradient(to_right,transparent_0%,black_16%,black_84%,transparent_100%)]">
              <ClinicImage
                src={CLINIC_IMAGES.doctorHeroTeal}
                alt={`${CLINIC_INFO.doctorFull} at ${CLINIC_INFO.clinicName}`}
                width={747}
                height={1000}
                loading="eager"
                fetchPriority="high"
                fallbackLabel={CLINIC_INFO.doctorFull}
                className="w-full h-[340px] sm:h-[400px] lg:h-[430px] xl:h-[460px] object-cover object-top block [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_100%)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_100%)]"
              />
            </div>
          </div>

        </div>

        {/* Dentist identity stated once, directly under the portrait */}
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin border-t border-on-primary/25 py-gutter-md md:py-5 grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-lg items-start">
          <div className="md:col-span-4 flex items-start gap-gutter-sm">
            <DoctorEmblem variant="dark" className="w-9 h-9 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5 min-w-0">
              <h2 className="font-display text-title-lg text-on-primary leading-snug">
                {CLINIC_INFO.doctorFull}
              </h2>
              <p className="font-body text-body-sm text-on-primary/90">{CLINIC_INFO.doctorRole}</p>
            </div>
          </div>

          <p className="md:col-span-5 font-body text-body-sm text-on-primary/95 leading-relaxed">
            Over a decade of experience in treating dental conditions and performing dental
            procedures, caring for approximately 22,000 patients (OP&apos;s) to date.
            <span className="block mt-1 text-on-primary/85">{CLINIC_INFO.dentalEducation}</span>
          </p>

          <dl className="md:col-span-3 flex items-start gap-gutter-md">
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="font-body text-xs text-on-primary/85">Years of experience</dt>
              <dd className="font-display text-headline-md text-on-primary tabular-nums">10+</dd>
            </div>
            <div className="w-px self-stretch bg-on-primary/25" aria-hidden="true" />
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="font-body text-xs text-on-primary/85">
                Patients (OP&apos;s) cared for &amp; counting
              </dt>
              <dd className="font-display text-headline-md text-on-primary tabular-nums">22,000</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Clinical standards: equipment render paired with the clinic's stated credentials */}
      <TechnologyShowcase onViewTreatments={() => onNavigate?.('treatments')} />

      {/* Concise Vision & Core Pillars Preview */}
      <HomeVisionPreview onReadFullVision={() => onNavigate?.('vision')} />

      {/* Clinic Hours & Directions in Chilakaluripet */}
      <section
        id="clinic-directions"
        className="bg-surface-variant border-t border-outline-variant py-gutter-xl md:py-section"
      >
        <div className="max-w-6xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                  Visit us in Chilakaluripet
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Located opposite Sri Venkateswara Arya Vysya Kalyana Mandapam in Chilakaluripet,
                  with ground-floor access and convenient parking.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm sm:gap-gutter-md">
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg">Open Google Maps</span>
                </a>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 rounded-full border border-outline-variant bg-surface-container-lowest font-mono text-mono-md text-primary hover:border-primary tabular-nums transition-colors duration-state-change whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{CLINIC_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={CLINIC_INFO.alternatePhoneHref}
                  aria-label={`Alternate phone ${CLINIC_INFO.alternatePhoneDisplay}`}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-3 rounded-full border border-outline-variant bg-surface-container-lowest font-mono text-mono-md text-primary hover:border-primary tabular-nums transition-colors duration-state-change whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Alt: {CLINIC_INFO.alternatePhoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm md:gap-gutter-md pb-gutter-sm md:pb-gutter-md border-b border-outline-variant">
                <span className="font-title text-title-md text-on-surface">
                  <span className="sm:hidden">Mon – Sat</span>
                  <span className="hidden sm:inline">Monday – Saturday</span>
                </span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {CLINIC_INFO.hoursWeekday}
                </span>
              </div>
              <div className="flex items-start justify-between gap-gutter-sm md:gap-gutter-md pb-gutter-sm md:pb-gutter-md border-b border-outline-variant">
                <span className="font-title text-title-md text-on-surface">Sunday</span>
                <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                  {CLINIC_INFO.hoursSunday}
                </span>
              </div>
              <div className="flex items-start gap-gutter-sm">
                <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">
                    {CLINIC_INFO.clinicName}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {CLINIC_INFO.address}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Suspense
            fallback={
              <div
                aria-label="Loading directions map"
                className="w-full h-[320px] sm:h-[420px] lg:h-[460px] rounded-lg border border-outline-variant bg-surface-container-low flex items-center justify-center font-body text-body-sm text-on-surface-variant"
              >
                Loading clinic map…
              </div>
            }
          >
            <ClinicDirectionsMap />
          </Suspense>
        </div>
      </section>

      {quickBookOpen && (
        <Suspense fallback={null}>
          <QuickBookingModal
            isOpen={quickBookOpen}
            onClose={() => setQuickBookOpen(false)}
            savedBookings={savedBookings}
            onSubmitBooking={onSubmitBooking}
          />
        </Suspense>
      )}
    </>
  );
}
