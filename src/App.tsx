import { Suspense, useEffect, useRef, useState } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import {
  INITIAL_SHOUTOUTS,
  type BookingRequest,
  type PageRoute,
  type ShoutOutCategory,
  type ShoutOutItem,
} from './data/clinic';
import { getCachedSkin, loadSkin } from './skins/loader';
import { createServerBooking, type CreateServerBookingResponse } from './utils/bookingsApi';
import { installGlobalButtonPressEffect } from './utils/globalButtonPress';

const SHOUTOUTS_STORAGE_KEY = 'krishna_dental_shoutouts_v2';
const APPRECIATED_STORAGE_KEY = 'krishna_dental_shoutout_likes_v2';
const LEGACY_BOOKINGS_STORAGE_KEY = 'krishna_dental_bookings_v1';

function readInitialRoute(): PageRoute {
  const pathname = window.location.pathname.replace(/\/+$/, '');
  if (pathname === '/desk') {
    return 'desk';
  }
  const hash = window.location.hash.replace('#', '');
  if (
    hash === 'treatments' ||
    hash === 'awards' ||
    hash === 'vision' ||
    hash === 'shoutout' ||
    hash === 'booking' ||
    hash === 'desk' ||
    hash === 'home'
  ) {
    return hash;
  }
  return 'home';
}

function readStoredShoutOuts(): ShoutOutItem[] {
  // Public testimonials are disabled until genuine, consented reviews can be
  // stored and moderated by the clinic. Do not rehydrate legacy browser entries.
  return INITIAL_SHOUTOUTS;
}


function AppContent() {
  const { theme } = useTheme();
  const [, setSkinTick] = useState(0);
  const skin = getCachedSkin(theme);
  const [currentPage, setCurrentPage] = useState<PageRoute>(readInitialRoute);
  const [preselectedReason, setPreselectedReason] = useState<string | undefined>(undefined);
  const [bookingFormFocusTick, setBookingFormFocusTick] = useState(0);
  const [savedBookings, setSavedBookings] = useState<BookingRequest[]>([]);
  const [shoutouts, setShoutouts] = useState<ShoutOutItem[]>(readStoredShoutOuts);
  const [appreciatedIds, setAppreciatedIds] = useState<string[]>([]);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const internalNavigationRef = useRef(false);

  useEffect(() => {
    if (skin) return;
    let alive = true;
    loadSkin(theme)
      .then(() => {
        if (alive) setSkinTick((n) => n + 1);
      })
      .catch(() => {
        // The skin chunk could not be fetched (offline); the splash stays until a retry.
      });
    return () => {
      alive = false;
    };
  }, [theme, skin]);

  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_BOOKINGS_STORAGE_KEY);
      window.localStorage.removeItem(SHOUTOUTS_STORAGE_KEY);
      window.localStorage.removeItem(APPRECIATED_STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
    return installGlobalButtonPressEffect();
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const nextPage = readInitialRoute();
      setCurrentPage(nextPage);
      if (internalNavigationRef.current) {
        internalNavigationRef.current = false;
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: 'Krishna Dental Clinic — Chilakaluripet, Palnadu',
      treatments: 'Treatments & Services — Krishna Dental Clinic',
      awards: 'Awards & Certifications — Krishna Dental Clinic',
      vision: 'Vision & Clinical Philosophy — Krishna Dental Clinic',
      shoutout: 'Patient ShoutOuts — Krishna Dental Clinic',
      booking: 'Book an Appointment — Krishna Dental Clinic',
      desk: 'Clinic Desk Bookings — Krishna Dental Clinic',
    };
    document.title = titles[currentPage];

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = currentPage === 'desk' ? 'noindex,nofollow' : 'index,follow';
  }, [currentPage]);

  const handleNavigate = (
    page: PageRoute,
    options?: { reason?: string; scrollToForm?: boolean },
  ) => {
    if (page === 'booking') {
      setPreselectedReason(options?.reason);
      if (options?.scrollToForm) {
        setBookingFormFocusTick((prev) => prev + 1);
      } else {
        setBookingFormFocusTick(0);
      }
    }

    setCurrentPage(page);
    if (page !== 'desk' && window.location.pathname.replace(/\/+$/, '') === '/desk') {
      window.history.replaceState(null, '', page === 'home' ? '/' : `/#${page}`);
    } else {
      const nextHash = page === 'home' ? '' : `#${page}`;
      if (window.location.hash !== nextHash) {
        internalNavigationRef.current = true;
        window.location.hash = nextHash;
      }
    }
    if (!(page === 'booking' && options?.scrollToForm)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmitBooking = async (
    input: Omit<BookingRequest, 'id' | 'createdAt'>,
  ): Promise<CreateServerBookingResponse> => {
    const result = await createServerBooking(input);
    if (!result.ok) {
      return result;
    }

    setSavedBookings((prev) => [
      result.booking,
      ...prev.filter((b) => b.id !== result.booking.id),
    ]);
    return result;
  };

  const handleDismissSavedBooking = (id: string) => {
    setSavedBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const handleToggleAppreciate = (id: string) => {
    const alreadyLiked = appreciatedIds.includes(id);
    const nextLiked = alreadyLiked
      ? appreciatedIds.filter((item) => item !== id)
      : [...appreciatedIds, id];
    const nextShoutouts = shoutouts.map((item) =>
      item.id === id
        ? { ...item, appreciations: Math.max(0, item.appreciations + (alreadyLiked ? -1 : 1)) }
        : item,
    );
    setAppreciatedIds(nextLiked);
    setShoutouts(nextShoutouts);
    // Appreciation counts remain session-only until a moderated server workflow exists.
  };

  const handleAddShoutOut = (input: {
    authorName: string;
    location: string;
    category: Exclude<ShoutOutCategory, 'all'>;
    treatment: string;
    rating: number;
    message: string;
  }) => {
    const monthYear = new Date().toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
    const created: ShoutOutItem = {
      ...input,
      id: `so-${Date.now()}`,
      dateLabel: monthYear,
      appreciations: 1,
      // Visitor-submitted entries are not clinic-verified.
      verified: false,
    };
    const nextShoutouts = [created, ...shoutouts];
    const nextLiked = [...appreciatedIds, created.id];
    setShoutouts(nextShoutouts);
    setAppreciatedIds(nextLiked);
    // Visitor submissions remain in this browser session only and are not
    // published as clinic-verified testimonials.
  };

  if (!skin) {
    return (
      <div role="status" aria-live="polite" className="min-h-[100dvh] bg-surface text-on-surface-variant">
        <span className="sr-only">Loading…</span>
      </div>
    );
  }

  const { Header, Footer, HomePage, AwardsPage, BookingPage, ClinicDeskPage, ShoutOutPage, TreatmentsPage, VisionPage } = skin;

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col bg-surface text-on-surface font-body overflow-x-clip">
      <a
        href="#main-content"
        className="skip-link"
      >
        Skip to main content
      </a>
      {mapsQuotaExceeded && (
        <div className="bg-urgent-bg border-b border-urgent-border text-urgent-text px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-urgent-strong hover:opacity-80"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        savedCount={savedBookings.length}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 page-transition" key={currentPage}>
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            savedBookings={savedBookings}
            onSubmitBooking={handleSubmitBooking}
          />
        )}
        {currentPage !== 'home' && (
          <Suspense
            fallback={
              <div
                role="status"
                aria-live="polite"
                className="max-w-6xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl text-center font-body text-body-md text-on-surface-variant"
              >
                Loading page…
              </div>
            }
          >
            {currentPage === 'treatments' && <TreatmentsPage onNavigate={handleNavigate} />}
            {currentPage === 'awards' && <AwardsPage onNavigate={handleNavigate} />}
            {currentPage === 'vision' && <VisionPage onNavigate={handleNavigate} />}
            {currentPage === 'shoutout' && (
              <ShoutOutPage
                shoutouts={shoutouts}
                appreciatedIds={appreciatedIds}
                onToggleAppreciate={handleToggleAppreciate}
                onAddShoutOut={handleAddShoutOut}
                onNavigate={handleNavigate}
              />
            )}
            {currentPage === 'booking' && (
              <BookingPage
                initialReason={preselectedReason}
                scrollToFormTrigger={bookingFormFocusTick}
                savedBookings={savedBookings}
                onSubmitBooking={handleSubmitBooking}
                onDismissSavedBooking={handleDismissSavedBooking}
              />
            )}
            {currentPage === 'desk' && <ClinicDeskPage />}
          </Suspense>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
