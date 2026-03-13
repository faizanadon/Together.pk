import { format, parseISO, isPast, isFuture, isToday, differenceInDays } from 'date-fns';

// ─── Date Formatting ──────────────────────────────────────────────────────────

export const formatEventDate = (dateStr: string): string => {
  try {
    return format(parseISO(dateStr), 'EEEE, MMMM d, yyyy');
  } catch {
    return dateStr;
  }
};

export const formatShortDate = (dateStr: string): string => {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy');
  } catch {
    return dateStr;
  }
};

export const formatTime = (time: string): string => {
  // Input: "18:00" → "6:00 PM"
  try {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const h12 = hours % 12 || 12;
    return `${h12}:${String(minutes).padStart(2, '0')} ${period}`;
  } catch {
    return time;
  }
};

export const formatDateMonth = (dateStr: string): { month: string; day: string } => {
  try {
    const d = parseISO(dateStr);
    return {
      month: format(d, 'MMM').toUpperCase(),
      day: format(d, 'dd'),
    };
  } catch {
    return { month: '—', day: '—' };
  }
};

export const formatRelativeDate = (dateStr: string): string => {
  try {
    const d = parseISO(dateStr);
    if (isToday(d)) return 'Today';
    const diff = differenceInDays(d, new Date());
    if (diff === 1) return 'Tomorrow';
    if (diff > 1 && diff <= 7) return `In ${diff} days`;
    if (diff > 7 && diff <= 30) return `In ${Math.floor(diff / 7)} week${Math.floor(diff / 7) > 1 ? 's' : ''}`;
    return formatShortDate(dateStr);
  } catch {
    return dateStr;
  }
};

// ─── Event State Checks ────────────────────────────────────────────────────────

export const isEventPast = (dateStr: string): boolean => {
  try {
    return isPast(parseISO(dateStr));
  } catch {
    return false;
  }
};

export const isEventToday = (dateStr: string): boolean => {
  try {
    return isToday(parseISO(dateStr));
  } catch {
    return false;
  }
};

export const isDeadlinePassed = (deadlineStr: string | null): boolean => {
  if (!deadlineStr) return false;
  try {
    return isPast(parseISO(deadlineStr));
  } catch {
    return false;
  }
};

// ─── Time Formatting ─────────────────────────────────────────────────────────

export const formatTimeRange = (start: string, end: string): string => {
  return `${formatTime(start)} – ${formatTime(end)}`;
};

// ─── Timestamp ───────────────────────────────────────────────────────────────

export const formatTimestamp = (ts: string): string => {
  try {
    return format(parseISO(ts), 'dd MMM yyyy, h:mm a');
  } catch {
    return ts;
  }
};
