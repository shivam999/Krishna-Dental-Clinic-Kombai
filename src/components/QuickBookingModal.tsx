import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import {
  CLINIC_INFO,
  INDIAN_STATES,
  OTHER_VISIT_REASON,
  VISIT_REASONS,
  type BookingRequest,
} from '../data/clinic';
import { downloadAppointmentPdf } from '../utils/appointmentPdf';
import { DoctorEmblem } from './DoctorEmblem';

interface QuickBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitBooking: (booking: Omit<BookingRequest, 'id' | 'createdAt'>) => BookingRequest;
}

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

function getLocalTodayIso(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMaxBookingDateIso(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const day = referenceDate.getDate();
  const targetMonthIndex = month + 1;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = targetMonthIndex % 12;
  const maxDayInTargetMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(day, maxDayInTargetMonth);
  return `${String(targetYear).padStart(4, '0')}-${String(normalizedMonth + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

function isDateSunday(dateStr: string): boolean {
  if (!dateStr) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return false;
  return new Date(y, m - 1, d).getDay() === 0;
}

function getClinicHourBounds(dateStr: string): { minMinutes: number; maxMinutes: number } {
  if (isDateSunday(dateStr)) {
    return { minMinutes: 10 * 60 + 30, maxMinutes: 15 * 60 };
  }
  return { minMinutes: 9 * 60, maxMinutes: 20 * 60 };
}

function validatePartialTimeInput(raw: string): { allowed: boolean; error?: string } {
  if (!raw) return { allowed: true };
  if (!/^[\d:\s]*$/.test(raw)) {
    return { allowed: false, error: 'Use numbers and : only (HH : MM).' };
  }
  if ((raw.match(/:/g) || []).length > 1) {
    return { allowed: false };
  }

  const parts = raw.split(':');
  const hourDigits = (parts[0] || '').replace(/\s/g, '');

  if (parts.length === 1) {
    if (hourDigits.length > 4) return { allowed: false };
    if (hourDigits.length >= 2) {
      const h = Number(hourDigits.slice(0, 2));
      if (h > 23) {
        return { allowed: false, error: 'Hours must be between 01 and 12 (or 00–23).' };
      }
    }
    if (hourDigits.length === 3 && Number(hourDigits.slice(2, 3)) > 5) {
      return { allowed: false, error: 'Minutes must be between 00 and 59.' };
    }
    if (hourDigits.length === 4 && Number(hourDigits.slice(2, 4)) > 59) {
      return { allowed: false, error: 'Minutes must be between 00 and 59.' };
    }
    return { allowed: true };
  }

  const minDigits = (parts[1] || '').replace(/\s/g, '');
  if (hourDigits.length > 2 || minDigits.length > 2) {
    return { allowed: false };
  }
  if (hourDigits.length > 0 && Number(hourDigits) > 23) {
    return { allowed: false, error: 'Hours must be between 01 and 12 (or 00–23).' };
  }
  if (minDigits.length === 1 && Number(minDigits) > 5) {
    return { allowed: false, error: 'Minutes must be between 00 and 59.' };
  }
  if (minDigits.length === 2 && Number(minDigits) > 59) {
    return { allowed: false, error: 'Minutes must be between 00 and 59.' };
  }
  return { allowed: true };
}

function parseHhMmInput(raw: string): { hours: number; minutes: number } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const colonMatch = trimmed.match(/^(\d{1,2})\s*:\s*(\d{2})$/);
  const compactMatch = trimmed.match(/^(\d{2})(\d{2})$/);
  const match = colonMatch || compactMatch;
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return { hours, minutes };
}

function resolveTimeToMinutes(
  parsed: { hours: number; minutes: number },
  period: 'AM' | 'PM',
): number {
  if (parsed.hours === 0) return parsed.minutes;
  if (parsed.hours >= 13) return parsed.hours * 60 + parsed.minutes;
  let hours24 = parsed.hours;
  if (period === 'PM' && hours24 !== 12) hours24 += 12;
  if (period === 'AM' && hours24 === 12) hours24 = 0;
  return hours24 * 60 + parsed.minutes;
}

function formatResolvedMinutesTo12(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
}

function formatIsoToDisplay(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function parseFlexibleDateToIso(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let year: number;
  let month: number;
  let day: number;

  const isoMatch = trimmed.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  const compactMatch = trimmed.match(/^(\d{2})(\d{2})(\d{4})$/);

  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else if (compactMatch) {
    day = Number(compactMatch[1]);
    month = Number(compactMatch[2]);
    year = Number(compactMatch[3]);
  } else {
    return null;
  }

  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getMaxDaysInMonth(month: number, year?: number): number {
  if (month === 2) {
    if (!year) return 29;
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeap ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

function validatePartialDateInput(raw: string): { allowed: boolean; error?: string } {
  if (!raw) return { allowed: true };
  if (!/^[\d/.-]*$/.test(raw)) {
    return { allowed: false, error: 'Use numbers and / or - only (DD/MM/YYYY).' };
  }
  if (raw.length > 10) return { allowed: false };

  const hasSeparator = /[/.-]/.test(raw);
  if (!hasSeparator) {
    if (raw.length > 8) return { allowed: false };
    const isYearPrefix = raw.length >= 3 && (raw.startsWith('19') || raw.startsWith('20'));
    if (raw.length === 2) {
      const val = Number(raw);
      if (val === 0 || val > 31) {
        return { allowed: false, error: 'Day must be between 01 and 31.' };
      }
    } else if (!isYearPrefix && raw.length >= 4) {
      const day = Number(raw.slice(0, 2));
      const month = Number(raw.slice(2, 4));
      if (day < 1 || day > 31) {
        return { allowed: false, error: 'Day must be between 01 and 31.' };
      }
      if (month < 1 || month > 12) {
        return { allowed: false, error: 'Month must be between 01 and 12.' };
      }
      const year = raw.length === 8 ? Number(raw.slice(4, 8)) : undefined;
      const maxDay = getMaxDaysInMonth(month, year);
      if (day > maxDay) {
        return { allowed: false, error: `That month only has ${maxDay} days.` };
      }
    }
    return { allowed: true };
  }

  const parts = raw.split(/[/.-]/);
  if (parts.length > 3) return { allowed: false };

  const isIsoOrder = parts[0].length > 2;
  if (isIsoOrder) {
    const [yearPart = '', monthPart = '', dayPart = ''] = parts;
    if (yearPart.length > 4 || monthPart.length > 2 || dayPart.length > 2) {
      return { allowed: false };
    }
    if (monthPart.length === 2) {
      const m = Number(monthPart);
      if (m < 1 || m > 12) {
        return { allowed: false, error: 'Month must be between 01 and 12.' };
      }
    } else if (parts.length === 3 && monthPart.length === 1 && Number(monthPart) === 0) {
      return { allowed: false, error: 'Month must be between 01 and 12.' };
    }
    if (dayPart.length === 2) {
      const d = Number(dayPart);
      const m = monthPart ? Number(monthPart) : undefined;
      const y = yearPart.length === 4 ? Number(yearPart) : undefined;
      const maxDay = m && m >= 1 && m <= 12 ? getMaxDaysInMonth(m, y) : 31;
      if (d < 1 || d > maxDay) {
        return { allowed: false, error: `Day must be between 01 and ${maxDay}.` };
      }
    }
    return { allowed: true };
  }

  const [dayPart = '', monthPart = '', yearPart = ''] = parts;
  if (dayPart.length > 2 || monthPart.length > 2 || yearPart.length > 4) {
    return { allowed: false };
  }
  if (dayPart.length === 2) {
    const d = Number(dayPart);
    if (d < 1 || d > 31) {
      return { allowed: false, error: 'Day must be between 01 and 31.' };
    }
  } else if (parts.length >= 2 && dayPart.length === 1 && Number(dayPart) === 0) {
    return { allowed: false, error: 'Day must be between 01 and 31.' };
  }
  if (monthPart.length === 2) {
    const m = Number(monthPart);
    if (m < 1 || m > 12) {
      return { allowed: false, error: 'Month must be between 01 and 12.' };
    }
  } else if (parts.length === 3 && monthPart.length === 1 && Number(monthPart) === 0) {
    return { allowed: false, error: 'Month must be between 01 and 12.' };
  }

  const parsedDay = dayPart ? Number(dayPart) : undefined;
  const parsedMonth =
    monthPart && (monthPart.length === 2 || parts.length === 3) ? Number(monthPart) : undefined;
  const parsedYear = yearPart.length === 4 ? Number(yearPart) : undefined;

  if (parsedDay && parsedMonth && parsedMonth >= 1 && parsedMonth <= 12) {
    const maxDay = getMaxDaysInMonth(parsedMonth, parsedYear);
    if (parsedDay > maxDay) {
      return { allowed: false, error: `That month only has ${maxDay} days.` };
    }
  }

  return { allowed: true };
}


export function QuickBookingModal({
  isOpen,
  onClose,
  onSubmitBooking,
}: QuickBookingModalProps) {
  const [now, setNow] = useState(() => new Date());
  const todayStr = getLocalTodayIso(now);
  const maxDateStr = getMaxBookingDateIso(now);
  const maxDateDisplay = formatIsoToDisplay(maxDateStr);

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [phoneInputError, setPhoneInputError] = useState<string | null>(null);
  const [patientCity, setPatientCity] = useState('');
  const [patientState, setPatientState] = useState('Andhra Pradesh');
  const [visitReason, setVisitReason] = useState(VISIT_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [reasonMenuOpen, setReasonMenuOpen] = useState(false);
  const [visitDate, setVisitDate] = useState(() => getLocalTodayIso());
  const [dateText, setDateText] = useState(() => formatIsoToDisplay(getLocalTodayIso()));
  const [dateInputError, setDateInputError] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [timeText, setTimeText] = useState('');
  const [timePeriod, setTimePeriod] = useState<'AM' | 'PM'>(() =>
    new Date().getHours() >= 12 ? 'PM' : 'AM',
  );
  const [timeInputError, setTimeInputError] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRequest | null>(null);

  const dateFieldRef = useRef<HTMLDivElement>(null);
  const reasonFieldRef = useRef<HTMLDivElement>(null);
  const reasonLabelRef = useRef<HTMLLabelElement>(null);
  const reasonListRef = useRef<HTMLDivElement>(null);
  const selectedReasonOptionRef = useRef<HTMLButtonElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const submenuDismissedRef = useRef(false);

  const resetForm = () => {
    const freshNow = new Date();
    const freshToday = getLocalTodayIso(freshNow);
    setNow(freshNow);
    setPatientName('');
    setPatientPhone('');
    setPhoneInputError(null);
    setPatientCity('');
    setPatientState('Andhra Pradesh');
    setVisitReason(VISIT_REASONS[0]);
    setCustomReason('');
    setReasonMenuOpen(false);
    setVisitDate(freshToday);
    setDateText(formatIsoToDisplay(freshToday));
    setDateInputError(null);
    setCalendarOpen(false);
    setCalendarMonth({ year: freshNow.getFullYear(), month: freshNow.getMonth() });
    setTimeText('');
    setTimePeriod(freshNow.getHours() >= 12 ? 'PM' : 'AM');
    setTimeInputError(null);
    setNotes('');
    setFormError(null);
    setConfirmedBooking(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    resetForm();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;
    const focusTimer = isFinePointer
      ? window.setTimeout(() => {
          nameInputRef.current?.focus();
        }, 60)
      : undefined;
    return () => {
      document.body.style.overflow = prevOverflow;
      if (focusTimer !== undefined) {
        window.clearTimeout(focusTimer);
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (reasonMenuOpen) {
          setReasonMenuOpen(false);
        } else if (calendarOpen) {
          setCalendarOpen(false);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, reasonMenuOpen, calendarOpen, onClose]);

  useEffect(() => {
    if (!calendarOpen) return;
    const isInside = (el: HTMLElement | null, event: Event) => {
      if (!el) return false;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.length > 0) return path.includes(el);
      return event.target instanceof Node ? el.contains(event.target) : false;
    };
    const handleOutsideEvent = (event: Event) => {
      if (!isInside(dateFieldRef.current, event)) {
        submenuDismissedRef.current = true;
        window.setTimeout(() => {
          submenuDismissedRef.current = false;
        }, 0);
        setCalendarOpen(false);
      }
    };
    const handleWindowBlur = () => setCalendarOpen(false);
    const handleVisibilityChange = () => {
      if (document.hidden) setCalendarOpen(false);
    };
    window.addEventListener('pointerdown', handleOutsideEvent, true);
    window.addEventListener('mousedown', handleOutsideEvent, true);
    window.addEventListener('touchstart', handleOutsideEvent, true);
    window.addEventListener('focusin', handleOutsideEvent, true);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pointerdown', handleOutsideEvent, true);
      window.removeEventListener('mousedown', handleOutsideEvent, true);
      window.removeEventListener('touchstart', handleOutsideEvent, true);
      window.removeEventListener('focusin', handleOutsideEvent, true);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [calendarOpen]);

  useEffect(() => {
    if (!reasonMenuOpen) return;
    const rafId = window.requestAnimationFrame(() => {
      const listEl = reasonListRef.current;
      const itemEl = selectedReasonOptionRef.current;
      if (listEl && itemEl) {
        const itemTop = itemEl.offsetTop;
        const itemBottom = itemTop + itemEl.offsetHeight;
        if (itemTop < listEl.scrollTop || itemBottom > listEl.scrollTop + listEl.clientHeight) {
          listEl.scrollTop = Math.max(0, itemTop - (listEl.clientHeight - itemEl.offsetHeight) / 2);
        }
      }
    });
    const isInside = (el: HTMLElement | null, event: Event) => {
      if (!el) return false;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.length > 0) return path.includes(el);
      return event.target instanceof Node ? el.contains(event.target) : false;
    };
    const handleOutsideEvent = (event: Event) => {
      if (
        !isInside(reasonFieldRef.current, event) &&
        !isInside(reasonLabelRef.current, event)
      ) {
        submenuDismissedRef.current = true;
        window.setTimeout(() => {
          submenuDismissedRef.current = false;
        }, 0);
        setReasonMenuOpen(false);
      }
    };
    const handleWindowBlur = () => setReasonMenuOpen(false);
    const handleVisibilityChange = () => {
      if (document.hidden) setReasonMenuOpen(false);
    };
    window.addEventListener('pointerdown', handleOutsideEvent, true);
    window.addEventListener('mousedown', handleOutsideEvent, true);
    window.addEventListener('touchstart', handleOutsideEvent, true);
    window.addEventListener('focusin', handleOutsideEvent, true);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointerdown', handleOutsideEvent, true);
      window.removeEventListener('mousedown', handleOutsideEvent, true);
      window.removeEventListener('touchstart', handleOutsideEvent, true);
      window.removeEventListener('focusin', handleOutsideEvent, true);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [reasonMenuOpen]);

  const isSundaySelected = isDateSunday(visitDate);
  const isBeyondBookingWindow = Boolean(visitDate && visitDate > maxDateStr);
  const { minMinutes: clinicMinMinutes, maxMinutes: clinicMaxMinutes } =
    getClinicHourBounds(visitDate);

  const handleTimeTextChange = (raw: string) => {
    const isDeleting = raw.length < timeText.length;

    if (isDeleting && timeText.endsWith(' : ') && raw === timeText.slice(0, -1)) {
      setTimeText(timeText.slice(0, -3));
      setTimeInputError(null);
      return;
    }

    if (raw !== '' && !isDeleting) {
      const check = validatePartialTimeInput(raw);
      if (!check.allowed) {
        if (check.error) {
          setTimeInputError(check.error);
        }
        return;
      }
    }

    let formatted = raw;
    if (!isDeleting && !raw.includes(':')) {
      const digitsOnly = raw.replace(/\s/g, '');
      if (digitsOnly.length === 3) {
        formatted = `${digitsOnly.slice(0, 2)} : ${digitsOnly.slice(2)}`;
      } else if (digitsOnly.length === 4) {
        formatted = `${digitsOnly.slice(0, 2)} : ${digitsOnly.slice(2, 4)}`;
      }
    }

    setTimeText(formatted);
    setTimeInputError(null);
  };

  const handleTimeTextBlur = () => {
    const trimmed = timeText.trim();
    if (!trimmed) {
      setTimeInputError(null);
      return;
    }
    const parsed = parseHhMmInput(trimmed);
    if (!parsed) {
      setTimeInputError('Enter a valid time in HH : MM format.');
      return;
    }
    if (parsed.hours >= 13) {
      setTimePeriod('PM');
      setTimeText(
        `${String(parsed.hours - 12).padStart(2, '0')} : ${String(parsed.minutes).padStart(2, '0')}`,
      );
    } else if (parsed.hours === 0) {
      setTimePeriod('AM');
      setTimeText(`12 : ${String(parsed.minutes).padStart(2, '0')}`);
    } else {
      setTimeText(
        `${String(parsed.hours).padStart(2, '0')} : ${String(parsed.minutes).padStart(2, '0')}`,
      );
    }
    setTimeInputError(null);
  };

  const timeValidationError = (() => {
    if (isBeyondBookingWindow) {
      return `Appointments can only be booked up to 1 month in advance (through ${maxDateDisplay}).`;
    }
    if (timeInputError) {
      return timeInputError;
    }
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    if (!timeText.trim()) {
      if (visitDate === todayStr && currentMinutes >= clinicMaxMinutes) {
        return `Clinic hours for today have ended. Please choose tomorrow or a date through ${maxDateDisplay}.`;
      }
      return null;
    }
    const parsed = parseHhMmInput(timeText);
    if (!parsed) {
      return null;
    }
    const mins = resolveTimeToMinutes(parsed, timePeriod);
    if (mins < clinicMinMinutes || mins > clinicMaxMinutes) {
      return isSundaySelected
        ? 'Please choose a time between 10:30 AM and 3:00 PM on Sundays.'
        : 'Please choose a time between 9:00 AM and 8:00 PM.';
    }
    if (visitDate === todayStr && mins <= currentMinutes) {
      return 'That time has already passed today. Please choose an upcoming time or another date.';
    }
    return null;
  })();

  if (!isOpen) return null;

  const handleDateTextChange = (raw: string) => {
    const isSingleCharDelete = raw.length === dateText.length - 1;
    if (raw !== '' && !isSingleCharDelete) {
      const check = validatePartialDateInput(raw);
      if (!check.allowed) {
        if (check.error) setDateInputError(check.error);
        return;
      }
    }

    setDateText(raw);
    setDateInputError(null);
    const trimmed = raw.trim();
    if (!trimmed) {
      setVisitDate('');
      return;
    }

    const parsedIso = parseFlexibleDateToIso(trimmed);
    if (parsedIso) {
      setVisitDate(parsedIso);
      if (parsedIso < todayStr) {
        setDateInputError('Please choose today or an upcoming date.');
      } else if (parsedIso > maxDateStr) {
        setDateInputError(
          `Appointments can only be booked up to 1 month in advance (through ${maxDateDisplay}).`,
        );
      } else {
        const [y, m] = parsedIso.split('-').map(Number);
        setCalendarMonth({ year: y, month: m - 1 });
      }
    }
  };

  const handleDateTextBlur = () => {
    const trimmed = dateText.trim();
    if (!trimmed) {
      setDateInputError(null);
      return;
    }
    const parsedIso = parseFlexibleDateToIso(trimmed);
    if (parsedIso) {
      setVisitDate(parsedIso);
      setDateText(formatIsoToDisplay(parsedIso));
      if (parsedIso < todayStr) {
        setDateInputError('Please choose today or an upcoming date.');
      } else if (parsedIso > maxDateStr) {
        setDateInputError(
          `Appointments can only be booked up to 1 month in advance (through ${maxDateDisplay}).`,
        );
      } else {
        const [y, m] = parsedIso.split('-').map(Number);
        setCalendarMonth({ year: y, month: m - 1 });
        setDateInputError(null);
      }
    } else {
      setDateInputError('Enter a valid date (DD/MM/YYYY) or select from the calendar.');
    }
  };

  const handleSelectCalendarDate = (iso: string) => {
    if (iso < todayStr || iso > maxDateStr) return;
    setVisitDate(iso);
    setDateText(formatIsoToDisplay(iso));
    const [y, m] = iso.split('-').map(Number);
    setCalendarMonth({ year: y, month: m - 1 });
    setDateInputError(null);
    setCalendarOpen(false);
  };

  const handleToggleCalendar = () => {
    setReasonMenuOpen(false);
    setCalendarOpen((prev) => {
      const next = !prev;
      if (next) {
        const candidate = parseFlexibleDateToIso(dateText) || visitDate || todayStr;
        const baseIso =
          candidate < todayStr ? todayStr : candidate > maxDateStr ? maxDateStr : candidate;
        const [y, m] = baseIso.split('-').map(Number);
        if (y && m) {
          setCalendarMonth({ year: y, month: m - 1 });
        }
      }
      return next;
    });
  };

  const firstDayOfMonth = new Date(calendarMonth.year, calendarMonth.month, 1).getDay();
  const daysInMonth = new Date(calendarMonth.year, calendarMonth.month + 1, 0).getDate();
  const calendarMonthLabel = new Date(calendarMonth.year, calendarMonth.month, 1).toLocaleDateString(
    'en-US',
    { month: 'long', year: 'numeric' },
  );
  const [maxYear, maxMonth] = maxDateStr.split('-').map(Number);
  const canGoPrevMonth =
    calendarMonth.year > now.getFullYear() ||
    (calendarMonth.year === now.getFullYear() && calendarMonth.month > now.getMonth());
  const canGoNextMonth =
    calendarMonth.year < maxYear ||
    (calendarMonth.year === maxYear && calendarMonth.month < maxMonth - 1);

  const shiftCalendarMonth = (delta: number) => {
    setCalendarMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const handlePhoneChange = (raw: string) => {
    const hasInvalidChars = /\D/.test(raw);
    const digitsOnly = raw.replace(/\D/g, '');
    const exceedsMax = digitsOnly.length > 10;
    const sanitized = digitsOnly.slice(0, 10);

    setPatientPhone(sanitized);

    if (hasInvalidChars) {
      setPhoneInputError('Enter numbers only (no letters or special characters).');
    } else if (exceedsMax) {
      setPhoneInputError('Mobile number cannot exceed 10 digits.');
    } else {
      setPhoneInputError(null);
    }
  };

  const handlePhoneBlur = () => {
    if (patientPhone.length > 0 && patientPhone.length < 10) {
      setPhoneInputError('Please enter a valid 10-digit mobile number.');
    } else {
      setPhoneInputError(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = patientName.trim();
    const digitsOnly = patientPhone.replace(/\D/g, '');
    const trimmedCity = patientCity.trim();
    const trimmedState = patientState.trim();
    const submitNow = new Date();

    if (trimmedName.length < 2) {
      setFormError('Please enter the patient full name.');
      return;
    }

    if (digitsOnly.length !== 10) {
      setPhoneInputError('Please enter a valid 10-digit mobile number.');
      setFormError('Please enter a valid 10-digit mobile number so our desk can confirm.');
      return;
    }

    if (trimmedCity.length < 2) {
      setFormError('Please enter the patient village, town, or city.');
      return;
    }

    if (!trimmedState) {
      setFormError('Please select a state.');
      return;
    }

    const trimmedCustomReason = customReason.trim();
    if (visitReason === OTHER_VISIT_REASON && trimmedCustomReason.length < 2) {
      setFormError('Please specify your reason for visit.');
      return;
    }

    const resolvedVisitReason =
      visitReason === OTHER_VISIT_REASON ? `Others - ${trimmedCustomReason}` : visitReason;

    const resolvedVisitDate = parseFlexibleDateToIso(dateText);
    if (!resolvedVisitDate) {
      setDateInputError('Enter a valid date (DD/MM/YYYY) or select from the calendar.');
      setFormError('Please enter a valid appointment date (DD/MM/YYYY) or select one from the calendar.');
      return;
    }

    const submitTodayIso = getLocalTodayIso(submitNow);
    const submitMaxIso = getMaxBookingDateIso(submitNow);

    if (resolvedVisitDate < submitTodayIso) {
      setDateInputError('Please choose today or an upcoming date.');
      setFormError('Please choose today or a future date for your appointment.');
      return;
    }

    if (resolvedVisitDate > submitMaxIso) {
      const maxLabel = formatIsoToDisplay(submitMaxIso);
      setDateInputError(
        `Appointments can only be booked up to 1 month in advance (through ${maxLabel}).`,
      );
      setFormError(
        `Appointments can only be booked up to 1 month in advance (through ${maxLabel}).`,
      );
      return;
    }

    const submitSunday = isDateSunday(resolvedVisitDate);
    const { minMinutes: submitMinMinutes, maxMinutes: submitMaxMinutes } =
      getClinicHourBounds(resolvedVisitDate);
    const parsedTime = parseHhMmInput(timeText);

    if (!parsedTime) {
      setTimeInputError('Enter a valid time in HH : MM format.');
      setFormError('Please enter a preferred time in HH : MM format.');
      return;
    }

    const chosenMinutes = resolveTimeToMinutes(parsedTime, timePeriod);

    if (chosenMinutes < submitMinMinutes || chosenMinutes > submitMaxMinutes) {
      setFormError(
        submitSunday
          ? 'Please choose a preferred time between 10:30 AM and 3:00 PM on Sundays.'
          : 'Please choose a preferred time between 9:00 AM and 8:00 PM.',
      );
      return;
    }

    if (
      resolvedVisitDate === submitTodayIso &&
      chosenMinutes <= submitNow.getHours() * 60 + submitNow.getMinutes()
    ) {
      setFormError(
        'Selected time has already passed. Please choose an upcoming time or another date.',
      );
      return;
    }

    setPhoneInputError(null);
    setTimeInputError(null);

    const created = onSubmitBooking({
      patientName: trimmedName,
      patientPhone: digitsOnly,
      patientCity: trimmedCity,
      patientState: trimmedState,
      visitReason: resolvedVisitReason,
      visitDate: resolvedVisitDate,
      timeSlot: formatResolvedMinutesTo12(chosenMinutes),
      notes: notes.trim(),
    });

    setConfirmedBooking(created);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-booking-modal-title"
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-md flex items-center justify-center p-gutter-sm sm:p-gutter-md pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-y-auto"
      onClick={() => {
        if (submenuDismissedRef.current) {
          submenuDismissedRef.current = false;
          return;
        }
        onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] max-h-[90dvh] overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-2xl my-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-primary-container text-on-primary-container px-gutter-md sm:px-gutter-lg py-gutter-md flex items-start justify-between gap-gutter-md sticky top-0 z-10">
          <div className="flex flex-col gap-0.5">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase tracking-wider text-on-primary-container/90">
              <DoctorEmblem variant="dark" className="w-5 h-5 shrink-0" />
              <span>{CLINIC_INFO.clinicName} · {CLINIC_INFO.doctorFull}</span>
            </span>
            <h2
              id="quick-booking-modal-title"
              className="font-headline text-title-lg sm:text-headline-md text-on-primary-container"
            >
              {confirmedBooking ? 'Appointment Submitted Successfully' : 'Book Your Appointment'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment popup"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-on-primary/35 text-on-primary-container hover:bg-on-primary/15 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Content */}
        {confirmedBooking ? (
          <div className="p-gutter-lg sm:p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <div className="w-14 h-14 rounded-full bg-surface-variant text-primary flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-gutter-xs max-w-md">
              <h3 className="font-headline text-headline-md text-on-surface">
                Submitted successfully!
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Thank you, <strong className="text-on-surface font-medium">{confirmedBooking.patientName}</strong>. Your appointment request has been received and our Chilakaluripet clinic desk will confirm shortly on{' '}
                <span className="font-mono text-on-surface tabular-nums">{confirmedBooking.patientPhone}</span>.
              </p>
            </div>

            <div className="w-full rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md text-left grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Treatment / Reason
                </span>
                <span className="font-title text-title-md text-on-surface">
                  {confirmedBooking.visitReason}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Date &amp; Preferred Time
                </span>
                <span className="font-mono text-mono-md text-primary tabular-nums">
                  {formatIsoToDisplay(confirmedBooking.visitDate)} · {confirmedBooking.timeSlot}
                </span>
              </div>
              {(confirmedBooking.patientCity || confirmedBooking.patientState) && (
                <div className="flex flex-col gap-0.5 sm:col-span-2 pt-gutter-xs border-t border-outline-variant/60">
                  <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Village / Town / City &amp; State
                  </span>
                  <span className="font-body text-body-md text-on-surface">
                    {[confirmedBooking.patientCity, confirmedBooking.patientState]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-gutter-xs flex flex-wrap items-center justify-center gap-gutter-sm w-full">
              <button
                type="button"
                onClick={() => downloadAppointmentPdf(confirmedBooking)}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full border border-primary bg-surface-variant text-primary hover:bg-primary hover:text-on-primary font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Download PDF</span>
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-gutter-lg py-2.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:text-primary font-label text-label-lg transition-colors cursor-pointer"
              >
                Book another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-xl py-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            {/* Patient Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Patient full name</span>
                <input
                  ref={nameInputRef}
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Lakshmi Narayana"
                  className="w-full rounded border border-outline bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Mobile number</span>
                <div className="relative flex items-center">
                  <Phone
                    className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    autoComplete="tel-national"
                    required
                    value={patientPhone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    onBlur={handlePhoneBlur}
                    placeholder="9848012345"
                    aria-invalid={phoneInputError ? true : undefined}
                    className={`w-full rounded border bg-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-mono text-mono-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-1 ${
                      phoneInputError
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline focus:border-primary focus:ring-primary'
                    }`}
                  />
                </div>
                {phoneInputError && (
                  <span className="font-body text-body-sm text-error">{phoneInputError}</span>
                )}
              </label>
            </div>

            {/* Patient Village / Town / City & State */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">
                  Village / Town / City
                </span>
                <div className="relative flex items-center">
                  <MapPin
                    className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="quick-patient-city"
                    type="text"
                    required
                    value={patientCity}
                    onChange={(e) => setPatientCity(e.target.value)}
                    placeholder="e.g. Chilakaluripet"
                    className="w-full rounded border border-outline bg-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">State</span>
                <select
                  id="quick-patient-state"
                  required
                  value={patientState}
                  onChange={(e) => setPatientState(e.target.value)}
                  className="ios-select w-full rounded-2xl border border-outline bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                >
                  {INDIAN_STATES.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Reason & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-start">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  ref={reasonLabelRef}
                  htmlFor="quick-visit-reason"
                  className="self-start font-label text-label-md text-on-surface"
                >
                  Reason for visit
                </label>
                <div ref={reasonFieldRef} className="relative">
                  <button
                    id="quick-visit-reason"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={reasonMenuOpen}
                    aria-controls="quick-visit-reason-listbox"
                    onClick={() => {
                      setCalendarOpen(false);
                      setReasonMenuOpen((prev) => !prev);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const currentIdx = VISIT_REASONS.indexOf(visitReason);
                        const delta = e.key === 'ArrowDown' ? 1 : -1;
                        const nextIdx =
                          (currentIdx + delta + VISIT_REASONS.length) % VISIT_REASONS.length;
                        setVisitReason(VISIT_REASONS[nextIdx]);
                        if (!reasonMenuOpen) setReasonMenuOpen(true);
                      }
                    }}
                    className={`ios-picker-trigger w-full rounded-2xl border bg-surface-container-lowest px-gutter-md py-3 font-body text-body-md text-on-surface flex items-center justify-between gap-gutter-sm text-left transition-colors duration-150 cursor-pointer focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                      reasonMenuOpen ? 'border-primary ring-1 ring-primary' : 'border-outline'
                    }`}
                  >
                    <span className="truncate">{visitReason}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-on-surface-variant shrink-0 transition-transform duration-150 ease-out ${
                        reasonMenuOpen ? 'rotate-180 text-primary' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id="quick-visit-reason-listbox"
                    role="listbox"
                    aria-label="Select reason for visit"
                    aria-hidden={!reasonMenuOpen}
                    className={`absolute left-0 right-0 bottom-[calc(100%+6px)] z-30 ios-picker-menu rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-[0_20px_55px_-12px_rgba(12,24,25,0.28),0_6px_18px_-5px_rgba(12,24,25,0.12)] antialiased overflow-hidden will-change-[opacity,transform] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      reasonMenuOpen
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-1.5 pointer-events-none'
                    }`}
                  >
                    <div
                      ref={reasonListRef}
                      className="max-h-[42dvh] sm:max-h-60 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-outline-variant hover:[&::-webkit-scrollbar-thumb]:bg-outline p-1.5 flex flex-col gap-0.5"
                    >
                      {VISIT_REASONS.map((reason) => {
                        const isSelected = visitReason === reason;
                        return (
                          <button
                            key={reason}
                            ref={isSelected ? selectedReasonOptionRef : undefined}
                            type="button"
                            role="option"
                            tabIndex={reasonMenuOpen ? 0 : -1}
                            aria-selected={isSelected}
                            onClick={() => {
                              setVisitReason(reason);
                              if (reason !== OTHER_VISIT_REASON) setCustomReason('');
                              setReasonMenuOpen(false);
                            }}
                            className={`ios-picker-option w-full rounded-xl px-3.5 py-3 text-left font-body text-body-md flex items-center justify-between gap-gutter-sm transition-colors duration-150 cursor-pointer ${
                              isSelected
                                ? 'bg-surface-variant text-primary font-medium'
                                : 'text-on-surface hover:bg-surface-variant/70'
                            }`}
                          >
                            <span className="leading-snug">{reason}</span>
                            {isSelected && (
                              <Check
                                className="w-4 h-4 text-primary shrink-0"
                                strokeWidth={2.5}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                {visitReason === OTHER_VISIT_REASON && (
                  <input
                    id="quick-visit-reason-other"
                    type="text"
                    required
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Please specify your reason for visit"
                    aria-label="Specify your reason for visit"
                    className="mt-1 w-full rounded border border-outline bg-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                )}
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="quick-visit-date"
                  className="self-start font-label text-label-md text-on-surface"
                >
                  Preferred date
                </label>
                <div ref={dateFieldRef} className="relative">
                  <div className="relative flex items-center">
                    <input
                      id="quick-visit-date"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      required
                      value={dateText}
                      onChange={(e) => handleDateTextChange(e.target.value)}
                      onBlur={handleDateTextBlur}
                      placeholder="DD/MM/YYYY"
                      className={`w-full rounded border bg-surface-container-lowest pl-gutter-md pr-11 py-2.5 font-mono text-mono-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-1 ${
                        dateInputError
                          ? 'border-error focus:border-error focus:ring-error'
                          : 'border-outline focus:border-primary focus:ring-primary'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handleToggleCalendar}
                      aria-label={calendarOpen ? 'Close calendar' : 'Open calendar'}
                      aria-expanded={calendarOpen}
                      aria-haspopup="dialog"
                      className="absolute right-1.5 inline-flex items-center justify-center w-9 h-9 rounded text-primary hover:bg-surface-variant transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  {calendarOpen && (
                    <div
                      role="dialog"
                      aria-label="Choose appointment date"
                      className="absolute left-0 right-0 sm:left-auto sm:right-0 max-w-full sm:w-72 top-[calc(100%+6px)] z-30 rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-sm sm:p-gutter-md shadow-xl flex flex-col gap-gutter-sm"
                    >
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <button
                          type="button"
                          disabled={!canGoPrevMonth}
                          onClick={() => shiftCalendarMonth(-1)}
                          aria-label="Previous month"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-outline-variant text-on-surface hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="font-title text-title-md text-on-surface">
                          {calendarMonthLabel}
                        </span>
                        <button
                          type="button"
                          disabled={!canGoNextMonth}
                          onClick={() => shiftCalendarMonth(1)}
                          aria-label="Next month"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-outline-variant text-on-surface hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 text-center">
                        {WEEKDAY_LABELS.map((dayName) => (
                          <span
                            key={dayName}
                            className="font-label text-label-sm text-on-surface-variant py-1"
                          >
                            {dayName}
                          </span>
                        ))}
                        {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                          <span key={`empty-${idx}`} aria-hidden="true" />
                        ))}
                        {Array.from({ length: daysInMonth }, (_, idx) => {
                          const dayNum = idx + 1;
                          const iso = `${String(calendarMonth.year).padStart(4, '0')}-${String(
                            calendarMonth.month + 1,
                          ).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                          const isOutOfRange = iso < todayStr || iso > maxDateStr;
                          const isSelected = iso === visitDate && !isOutOfRange;
                          const isToday = iso === todayStr;
                          return (
                            <button
                              key={iso}
                              type="button"
                              disabled={isOutOfRange}
                              aria-pressed={isSelected}
                              onClick={() => handleSelectCalendarDate(iso)}
                              className={`h-9 w-full rounded-lg font-mono text-body-sm tabular-nums transition-colors ${
                                isOutOfRange
                                  ? 'text-outline opacity-40 cursor-not-allowed'
                                  : isSelected
                                    ? 'bg-primary text-on-primary font-semibold cursor-pointer'
                                    : isToday
                                      ? 'border border-primary text-primary font-semibold hover:bg-surface-variant cursor-pointer'
                                      : 'text-on-surface hover:bg-surface-variant cursor-pointer'
                              }`}
                            >
                              {dayNum}
                            </button>
                          );
                        })}
                      </div>

                      <div className="pt-gutter-xs border-t border-outline-variant flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleSelectCalendarDate(todayStr)}
                          className="font-label text-label-md text-primary hover:underline cursor-pointer"
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => setCalendarOpen(false)}
                          className="font-label text-label-md text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {dateInputError ? (
                  <span className="font-body text-body-sm text-error">{dateInputError}</span>
                ) : (
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Type DD/MM/YYYY or tap calendar · up to {maxDateDisplay}
                  </span>
                )}

                {isSundaySelected && !isBeyondBookingWindow && (
                  <span className="font-body text-body-sm text-tertiary">
                    Sunday hours are 10:30 AM – 3:00 PM (morning session only).
                  </span>
                )}
              </div>
            </div>

            {/* Preferred Time */}
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="quick-visit-time" className="font-label text-label-md text-on-surface">
                Preferred time
              </label>
              <div className="flex items-stretch gap-gutter-sm">
                <div className="relative flex-1 flex items-center">
                  <Clock
                    className="w-4 h-4 absolute left-3 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="quick-visit-time"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    required
                    value={timeText}
                    disabled={isBeyondBookingWindow}
                    onChange={(e) => handleTimeTextChange(e.target.value)}
                    onBlur={handleTimeTextBlur}
                    placeholder="HH : MM"
                    aria-invalid={timeValidationError ? true : undefined}
                    aria-describedby="quick-visit-time-hint"
                    className={`w-full rounded border bg-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-mono text-mono-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-1 disabled:opacity-50 disabled:cursor-not-allowed ${
                      timeValidationError
                        ? 'border-error focus:border-error focus:ring-error'
                        : 'border-outline focus:border-primary focus:ring-primary'
                    }`}
                  />
                </div>
                <div
                  role="group"
                  aria-label="AM or PM"
                  className="inline-flex rounded border border-outline bg-surface-container-lowest overflow-hidden shrink-0"
                >
                  {(['AM', 'PM'] as const).map((period) => {
                    const isActive = timePeriod === period;
                    return (
                      <button
                        key={period}
                        type="button"
                        disabled={isBeyondBookingWindow}
                        aria-pressed={isActive}
                        onClick={() => {
                          setTimePeriod(period);
                          setTimeInputError(null);
                        }}
                        className={`px-3.5 py-2.5 font-mono text-mono-md transition-colors duration-state-change cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          isActive
                            ? 'bg-primary text-on-primary font-semibold'
                            : 'text-on-surface hover:bg-surface-variant'
                        }`}
                      >
                        {period}
                      </button>
                    );
                  })}
                </div>
              </div>
              {timeValidationError ? (
                <span id="quick-visit-time-hint" className="font-body text-body-sm text-error">
                  {timeValidationError}
                </span>
              ) : (
                <span id="quick-visit-time-hint" className="font-body text-body-sm text-on-surface-variant">
                  {isSundaySelected
                    ? `Format HH : MM · Sunday hours: ${CLINIC_INFO.hoursSunday}`
                    : `Format HH : MM · Clinic hours: ${CLINIC_INFO.hoursWeekday} (Mon – Sat)`}
                </span>
              )}
            </div>

            {/* Notes */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Symptoms or notes (optional)
              </span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share any tooth pain, sensitivity, or preferred language (Telugu / English / Hindi)"
                className="w-full rounded border border-outline bg-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            {formError && (
              <div
                role="alert"
                className="bg-error-container border border-error rounded-lg p-gutter-sm flex items-start gap-gutter-sm text-on-error-container"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-body text-body-sm">{formError}</span>
              </div>
            )}

            <div className="pt-gutter-xs border-t border-outline-variant flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-lg py-2.5 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary font-label text-label-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Submit appointment</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
