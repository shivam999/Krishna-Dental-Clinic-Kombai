import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  INITIAL_SHOUTOUTS,
  type BookingRequest,
  type PageRoute,
  type ShoutOutCategory,
  type ShoutOutItem,
  type TreatmentCategory,
} from './data/clinic';
import { AwardsPage } from './pages/AwardsPage';
import { BookingPage } from './pages/BookingPage';
import { HomePage } from './pages/HomePage';
import { ShoutOutPage } from './pages/ShoutOutPage';
import { TreatmentsPage } from './pages/TreatmentsPage';

const SHOUTOUTS_STORAGE_KEY = 'krishna_dental_shoutouts_v2';
const APPRECIATED_STORAGE_KEY = 'krishna_dental_shoutout_likes_v2';

function readInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '');
  if (
    hash === 'treatments' ||
    hash === 'awards' ||
    hash === 'shoutout' ||
    hash === 'booking' ||
    hash === 'home'
  ) {
    return hash;
  }
  return 'home';
}

function readStoredShoutOuts(): ShoutOutItem[] {
  try {
    const raw = window.localStorage.getItem(SHOUTOUTS_STORAGE_KEY);
    if (!raw) return INITIAL_SHOUTOUTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_SHOUTOUTS;
  } catch {
    return INITIAL_SHOUTOUTS;
  }
}

function readStoredAppreciatedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(APPRECIATED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}


export default function App() {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [currentPage, setCurrentPage] = useState<PageRoute>(readInitialRoute);
  const [treatmentCategory, setTreatmentCategory] = useState<TreatmentCategory>('all');
  const [preselectedReason, setPreselectedReason] = useState<string | undefined>(undefined);
  const [savedBookings, setSavedBookings] = useState<BookingRequest[]>([]);
  const [shoutouts, setShoutouts] = useState<ShoutOutItem[]>(readStoredShoutOuts);
  const [appreciatedIds, setAppreciatedIds] = useState<string[]>(readStoredAppreciatedIds);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(readInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: 'Krishna Dental Clinic — Chilakaluripet, Palnadu',
      treatments: 'Treatments & Pricing — Krishna Dental Clinic',
      awards: 'Awards & Recognition — Krishna Dental Clinic',
      shoutout: 'Patient ShoutOuts — Krishna Dental Clinic',
      booking: 'Book an Appointment — Krishna Dental Clinic',
    };
    document.title = titles[currentPage];
  }, [currentPage]);

  const handleNavigate = (
    page: PageRoute,
    options?: { reason?: string; category?: TreatmentCategory },
  ) => {
    if (page === 'booking') {
      setPreselectedReason(options?.reason);
    }
    if (options?.category) {
      setTreatmentCategory(options.category);
    } else if (page === 'treatments' && currentPage !== 'treatments') {
      setTreatmentCategory('all');
    }

    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitBooking = (
    input: Omit<BookingRequest, 'id' | 'createdAt'>,
  ): BookingRequest => {
    const created: BookingRequest = {
      ...input,
      id: `kdc-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...savedBookings];
    setSavedBookings(next);
    return created;
  };

  const handleCancelBooking = (id: string) => {
    const next = savedBookings.filter((b) => b.id !== id);
    setSavedBookings(next);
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
    try {
      window.localStorage.setItem(APPRECIATED_STORAGE_KEY, JSON.stringify(nextLiked));
      window.localStorage.setItem(SHOUTOUTS_STORAGE_KEY, JSON.stringify(nextShoutouts));
    } catch {
      // Ignore storage quota issues
    }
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
    };
    const nextShoutouts = [created, ...shoutouts];
    const nextLiked = [...appreciatedIds, created.id];
    setShoutouts(nextShoutouts);
    setAppreciatedIds(nextLiked);
    try {
      window.localStorage.setItem(SHOUTOUTS_STORAGE_KEY, JSON.stringify(nextShoutouts));
      window.localStorage.setItem(APPRECIATED_STORAGE_KEY, JSON.stringify(nextLiked));
    } catch {
      // Ignore storage quota issues
    }
  };

  const appShell = (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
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

      <main className="flex-1">
        {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
        {currentPage === 'treatments' && (
          <TreatmentsPage
            activeCategory={treatmentCategory}
            onSelectCategory={setTreatmentCategory}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'awards' && <AwardsPage onNavigate={handleNavigate} />}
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
            savedBookings={savedBookings}
            onSubmitBooking={handleSubmitBooking}
            onCancelBooking={handleCancelBooking}
          />
        )}
      </main>

      <Footer onNavigate={(page) => handleNavigate(page)} />
    </div>
  );

  if (!mapsApiKey) {
    return appShell;
  }

  return (
    <APIProvider apiKey={mapsApiKey} language="en" region="IN">
      {appShell}
    </APIProvider>
  );
}
