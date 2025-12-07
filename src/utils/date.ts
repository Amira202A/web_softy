import {
  format,
  formatDistanceToNow,
  formatDuration,
  intervalToDuration,
  parseISO,
  isValid,
} from "date-fns";
import { fr, enUS } from "date-fns/locale";
import type { FirestoreTimestamp } from "@/types";

// ============================================
// Date Formatting
// ============================================

type LocaleKey = "fr" | "en";

const locales = {
  fr,
  en: enUS,
};

export function getLocale(locale: LocaleKey = "fr") {
  return locales[locale];
}

export function formatDate(
  date: Date | string | number,
  formatStr: string = "dd/MM/yyyy",
  locale: LocaleKey = "fr"
): string {
  const dateObj = typeof date === "string" ? parseISO(date) : new Date(date);

  if (!isValid(dateObj)) {
    return "Date invalide";
  }

  return format(dateObj, formatStr, { locale: locales[locale] });
}

export function formatDateTime(
  date: Date | string | number,
  locale: LocaleKey = "fr"
): string {
  return formatDate(date, "dd/MM/yyyy HH:mm", locale);
}

export function formatRelativeTime(
  date: Date | string | number,
  locale: LocaleKey = "fr"
): string {
  const dateObj = typeof date === "string" ? parseISO(date) : new Date(date);

  if (!isValid(dateObj)) {
    return "Date invalide";
  }

  return formatDistanceToNow(dateObj, {
    addSuffix: true,
    locale: locales[locale],
  });
}

export function formatDurationFromSeconds(
  seconds: number,
  locale: LocaleKey = "fr"
): string {
  const duration = intervalToDuration({ start: 0, end: seconds * 1000 });

  return formatDuration(duration, {
    format: ["hours", "minutes", "seconds"],
    locale: locales[locale],
  });
}

export function formatVideoDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

export function formatMonthYear(
  date: Date | string | number,
  locale: LocaleKey = "fr"
): string {
  return formatDate(date, "MMMM yyyy", locale);
}

// ============================================
// Date Validation
// ============================================

export function isExpired(date: Date | string | number): boolean {
  const dateObj = typeof date === "string" ? parseISO(date) : new Date(date);
  return dateObj < new Date();
}

export function isUpcoming(date: Date | string | number): boolean {
  const dateObj = typeof date === "string" ? parseISO(date) : new Date(date);
  return dateObj > new Date();
}

export function isWithinRange(
  date: Date | string | number,
  startDate: Date | string | number,
  endDate: Date | string | number
): boolean {
  const d = typeof date === "string" ? parseISO(date) : new Date(date);
  const start =
    typeof startDate === "string" ? parseISO(startDate) : new Date(startDate);
  const end =
    typeof endDate === "string" ? parseISO(endDate) : new Date(endDate);

  return d >= start && d <= end;
}

// ============================================
// Timestamp Conversion
// ============================================

export function timestampToDate(
  timestamp: { seconds: number; nanoseconds: number } | Date
): Date {
  if (timestamp instanceof Date) {
    return timestamp;
  }

  return new Date(timestamp.seconds * 1000 + timestamp.nanoseconds / 1000000);
}

/**
 * Formats a Firestore timestamp to a localized date string.
 * Handles Firestore Timestamp objects, Date objects, and undefined values.
 */
export function formatFirestoreDate(
  timestamp: { seconds: number; toDate?: () => Date } | Date | undefined,
  fallback: string = "N/A"
): string {
  if (!timestamp) return fallback;
  if (timestamp instanceof Date) {
    return timestamp.toLocaleDateString();
  }
  if ("toDate" in timestamp && typeof timestamp.toDate === "function") {
    return timestamp.toDate().toLocaleDateString();
  }
  if ("seconds" in timestamp) {
    return new Date(timestamp.seconds * 1000).toLocaleDateString();
  }
  return fallback;
}

/**
 * Formats a date relative to now (Today, Yesterday, X days ago, or full date).
 */
export function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

export function toDate(timestamp: FirestoreTimestamp | undefined): Date | null {
  if (!timestamp) return null;
  if (timestamp instanceof Date) return timestamp;
  if (
    typeof timestamp === "object" &&
    "toDate" in timestamp &&
    typeof timestamp.toDate === "function"
  ) {
    return timestamp.toDate();
  }
  if (typeof timestamp === "object" && "seconds" in timestamp) {
    return new Date(timestamp.seconds * 1000);
  }
  return null;
}
