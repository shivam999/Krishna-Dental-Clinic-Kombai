import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  CLINIC_INFO,
  HEADER_QUICK_REASONS,
  type PageRoute,
} from '../data/clinic';
import { DoctorEmblem } from './DoctorEmblem';
import { DropdownSearchBar } from './DropdownSearchBar';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, options?: { reason?: string; scrollToForm?: boolean }) => void;
  savedCount: number;
}

export function Header({ currentPage, onNavigate, savedCount }: HeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const [quickReason, setQuickReason] = useState('');
  const [quickReasonOpen, setQuickReasonOpen] = useState(false);
  const [quickReasonSearch, setQuickReasonSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const headerRef = useRef<HTMLElement>(null);
  const quickReasonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!quickReasonOpen) {
      setQuickReasonSearch('');
      return;
    }
    const handleOutside = (event: Event) => {
      const el = quickReasonRef.current;
      if (!el) return;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.includes(el)) return;
      if (event.target instanceof Node && el.contains(event.target)) return;
      setQuickReasonOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setQuickReasonOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [quickReasonOpen]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const isInside = (el: HTMLElement | null, event: Event) => {
      if (!el) return false;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.length > 0) return path.includes(el);
      return event.target instanceof Node ? el.contains(event.target) : false;
    };
    const handleOutsideEvent = (event: Event) => {
      if (!isInside(headerRef.current, event)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    const handleWindowBlur = () => setMobileMenuOpen(false);
    const handleVisibilityChange = () => {
      if (document.hidden) setMobileMenuOpen(false);
    };
    window.addEventListener('pointerdown', handleOutsideEvent, true);
    window.addEventListener('mousedown', handleOutsideEvent, true);
    window.addEventListener('touchstart', handleOutsideEvent, true);
    window.addEventListener('focusin', handleOutsideEvent, true);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pointerdown', handleOutsideEvent, true);
      window.removeEventListener('mousedown', handleOutsideEvent, true);
      window.removeEventListener('touchstart', handleOutsideEvent, true);
      window.removeEventListener('focusin', handleOutsideEvent, true);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [mobileMenuOpen]);

  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const formattedTime = now.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const handleQuickSchedule = (e: FormEvent) => {
    e.preventDefault();
    const matched = HEADER_QUICK_REASONS.find((item) => item.label === quickReason);
    onNavigate('booking', { reason: matched?.bookingReason, scrollToForm: true });
  };

  const handleNavClick = (page: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <>
      {/* Top Utility Announcement Bar */}
      <div className="topbar-surface pt-[max(0.45rem,env(safe-area-inset-top))] pb-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] md:px-gutter-md text-center">
        <p className="font-label text-label-md hidden sm:flex items-center justify-center gap-2 tracking-wide">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#75B685]" aria-hidden="true" />
          <span className="topbar-surface-strong">Same-day appointments in Chilakaluripet</span>
          <span className="topbar-surface-sep" aria-hidden="true">·</span>
          <span>Mon–Sat 9:00 AM – 8:00 PM</span>
          <span className="topbar-surface-sep" aria-hidden="true">·</span>
          <span>Sun 10:30 AM – 3:00 PM</span>
        </p>
        <p className="font-label text-label-md sm:hidden">
          Chilakaluripet · Mon–Sat 9 AM–8 PM · Sun 10:30 AM–3 PM
        </p>
      </div>

      {/* Frosted Glass Main Header */}
      <header
        ref={headerRef}
        className="sticky top-0 z-30 glass-nav border-b border-outline-variant"
      >
        <div className="max-w-6xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-page-margin py-2.5 flex items-center justify-between gap-gutter-xs sm:gap-gutter-sm md:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-container text-on-surface hover:border-primary/50 hover:text-primary transition-colors duration-state-change shrink-0 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="group flex items-center gap-2.5 sm:gap-3 rounded-full cursor-pointer text-left min-w-0"
            >
              <span
                className={`inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full emblem-ring p-0.5 shrink-0 overflow-hidden transition-transform duration-150 ${
                  currentPage === 'home' ? 'home-logo-heartbeat' : 'group-hover:-translate-y-0.5'
                }`}
              >
                <DoctorEmblem className="w-full h-full" />
              </span>
              <span className="font-headline text-[13px] leading-[1.15] sm:text-[17px] sm:leading-tight font-medium tracking-[-0.015em] text-on-surface group-hover:text-primary line-clamp-2 sm:line-clamp-none transition-colors">
                {CLINIC_INFO.clinicName}
              </span>
            </button>
          </div>

          {/* Integrated Pill Schedule Bar (Desktop / Laptop / Landscape Tablet Layout) */}
          <form
            onSubmit={handleQuickSchedule}
            className="hidden lg:flex items-center gap-gutter-sm rounded-full border border-outline-variant bg-surface-container pl-gutter-md pr-1.5 py-1 shadow-sm shrink-0"
          >
            <div ref={quickReasonRef} className="relative">
              <button
                type="button"
                aria-label="Reason for visit"
                aria-haspopup="listbox"
                aria-expanded={quickReasonOpen}
                onClick={() => setQuickReasonOpen((prev) => !prev)}
                className="inline-flex items-center justify-between gap-1.5 rounded-full border-0 bg-transparent py-2 pr-1 max-w-[165px] xl:max-w-[205px] font-body text-body-sm text-on-surface cursor-pointer"
              >
                <span className={`truncate ${quickReason ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                  {quickReason || 'Reason for visit'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-muted shrink-0 transition-transform duration-150 ${
                    quickReasonOpen ? 'rotate-180 text-primary' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {quickReasonOpen && (
                <div
                  role="listbox"
                  aria-label="Reason for visit"
                  className="absolute left-0 top-[calc(100%+10px)] w-64 rounded-2xl border border-outline-variant ios-picker-menu shadow-xl z-50 overflow-hidden flex flex-col"
                >
                  {(() => {
                    const q = quickReasonSearch.trim().toLowerCase();
                    const filteredQuickReasons = q
                      ? [
                          ...HEADER_QUICK_REASONS.filter((item) =>
                            item.label.toLowerCase().startsWith(q),
                          ),
                          ...HEADER_QUICK_REASONS.filter(
                            (item) =>
                              !item.label.toLowerCase().startsWith(q) &&
                              item.label.toLowerCase().includes(q),
                          ),
                        ]
                      : HEADER_QUICK_REASONS;

                    return (
                      <>
                        <DropdownSearchBar
                          open={quickReasonOpen}
                          value={quickReasonSearch}
                          onChange={setQuickReasonSearch}
                          placeholder="Type to filter reason..."
                          onEnter={() => {
                            if (filteredQuickReasons.length === 0) return;
                            setQuickReason(filteredQuickReasons[0].label);
                            setQuickReasonOpen(false);
                          }}
                        />
                        <div className="p-1.5 flex flex-col gap-0.5 max-h-56 overflow-y-auto">
                          {filteredQuickReasons.length === 0 ? (
                            <div className="px-3 py-2.5 text-center font-body text-body-sm text-muted">
                              No matching reasons
                            </div>
                          ) : (
                            filteredQuickReasons.map((item) => {
                              const isSelected = quickReason === item.label;
                              return (
                                <button
                                  key={item.label}
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => {
                                    setQuickReason(item.label);
                                    setQuickReasonOpen(false);
                                  }}
                                  className={`ios-picker-option w-full rounded-xl px-3 py-2 text-left font-body text-body-sm flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                                    isSelected
                                      ? 'bg-surface-variant text-primary font-medium'
                                      : 'text-on-surface hover:bg-surface-container-high'
                                  }`}
                                >
                                  <span className="leading-snug">{item.label}</span>
                                  {isSelected && (
                                    <Check
                                      className="w-3.5 h-3.5 text-primary shrink-0"
                                      strokeWidth={2.5}
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
            <span className="h-5 w-px bg-outline-variant" aria-hidden="true" />
            <div className="flex items-center gap-gutter-xs px-gutter-xs">
              <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                {CLINIC_INFO.locationShort}
              </span>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg font-semibold">Schedule</span>
            </button>
          </form>

          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm">
            {/* Dark / Light Mode Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center gap-1.5 min-w-[44px] h-11 px-2.5 xl:px-3.5 rounded-full border border-outline-variant bg-surface-container text-on-surface hover:border-primary/50 hover:text-primary transition-colors duration-state-change shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              )}
              <span className="hidden xl:inline font-label text-label-md">
                {isDark ? 'Light' : 'Dark'}
              </span>
            </button>

            {/* Mobile compact phone icon */}
            <a
              href={CLINIC_INFO.phoneHref}
              aria-label={`Call ${CLINIC_INFO.phoneDisplay}`}
              className="sm:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-container text-primary hover:border-primary/50 transition-colors duration-state-change shrink-0"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
            </a>

            {/* Desktop phone pill */}
            <a
              href={CLINIC_INFO.phoneHref}
              className="hidden sm:inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container px-gutter-md py-2.5 font-mono text-body-sm text-on-surface hover:border-primary/50 hover:text-primary tabular-nums transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>{CLINIC_INFO.phoneDisplay}</span>
            </a>

            {/* Mobile Book button */}
            <button
              type="button"
              onClick={() => handleNavClick('booking')}
              aria-label="Book appointment"
              className="sm:hidden relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-secondary text-on-secondary text-label-md font-mono flex items-center justify-center tabular-nums">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Desktop Book / Patient button */}
            <button
              type="button"
              onClick={() => handleNavClick('booking')}
              aria-label="Book appointment"
              className="hidden sm:inline-flex relative items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-container text-on-surface hover:border-primary/50 hover:text-primary transition-colors duration-state-change shrink-0 cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary text-label-md font-mono font-semibold flex items-center justify-center tabular-nums">
                  {savedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Clinic Quick Drawer (when Menu icon is clicked) */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="mobile-drawer border-t border-outline-variant bg-surface-container-low/98 backdrop-blur-xl px-gutter-md md:px-page-margin py-gutter-md"
          >
            <div className="max-w-6xl mx-auto flex flex-col gap-gutter-md">
              <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {([
                  ['home', 'Home'],
                  ['treatments', 'Treatments & Services'],
                  ['awards', 'Awards & Certifications'],
                  ['vision', 'Vision & Philosophy'],
                  ['shoutout', 'Patient ShoutOuts'],
                  ['booking', 'Book an Appointment'],
                ] as const).map(([page, label]) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handleNavClick(page)}
                    aria-current={currentPage === page ? 'page' : undefined}
                    className={`rounded-xl border px-3 py-3 text-left text-sm font-label transition-colors cursor-pointer ${
                      currentPage === page
                        ? 'border-primary/60 bg-surface-variant text-primary font-semibold'
                        : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary/40'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </nav>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-2 border-t border-outline-variant">
                <div className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-on-surface">
                    {CLINIC_INFO.clinicName}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {CLINIC_INFO.address}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-0.5 pt-0.5">
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="inline-flex items-center gap-1 font-mono text-label-md text-primary hover:underline tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{CLINIC_INFO.phoneDisplay}</span>
                    </a>
                    <a
                      href={CLINIC_INFO.alternatePhoneHref}
                      className="inline-flex items-center gap-1 font-mono text-label-md text-primary hover:underline tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Alt: {CLINIC_INFO.alternatePhoneDisplay}</span>
                    </a>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <a
                    href={CLINIC_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full border border-outline bg-surface-container font-label text-label-md text-on-surface hover:border-primary/50 hover:text-primary whitespace-nowrap"
                  >
                    <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span>Directions</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleNavClick('booking')}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-md font-semibold hover:bg-primary-hover cursor-pointer whitespace-nowrap"
                  >
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>Book appointment</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clean Sub-Navigation + Live Date & Time */}
        <nav
          id="main-nav"
          aria-label="Primary navigation"
          className="hidden md:block bg-surface-container-low/80 border-t border-outline-variant"
        >
          <div className="max-w-6xl mx-auto pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] md:px-page-margin py-1.5 md:py-2 flex flex-wrap items-center justify-between gap-x-gutter-md gap-y-1.5">
            <div className="flex flex-wrap items-center justify-start gap-x-gutter-md lg:gap-x-gutter-lg gap-y-1">
              {([
                ['home', 'Home'],
                ['treatments', 'Treatments & Services'],
                ['awards', 'Awards & Certifications'],
                ['vision', 'Vision & Philosophy'],
                ['shoutout', 'ShoutOut'],
                ['booking', 'Book Appointment'],
              ] as const).map(([page, label]) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => handleNavClick(page)}
                  aria-current={currentPage === page ? 'page' : undefined}
                  className={`font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change py-1 ${
                    currentPage === page
                      ? 'text-primary border-b-2 border-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <time
              dateTime={now.toISOString()}
              aria-label="Current date and time"
              className="inline-flex items-center gap-1.5 font-mono text-label-md text-muted tabular-nums whitespace-nowrap shrink-0"
            >
              <Clock className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>{formattedDate}</span>
              <span className="opacity-45" aria-hidden="true">
                ·
              </span>
              <span className="text-on-surface font-medium">{formattedTime}</span>
            </time>
          </div>
        </nav>
      </header>
    </>
  );
}
