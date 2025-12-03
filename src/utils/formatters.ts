// ============================================
// Currency Formatting
// ============================================

const DEFAULT_CURRENCY = "TND";
const DEFAULT_LOCALE = "fr-TN";

interface CurrencyOptions {
  currency?: string;
  locale?: string;
  showSymbol?: boolean;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

export function formatCurrency(
  amount: number,
  options: CurrencyOptions = {}
): string {
  const {
    currency = DEFAULT_CURRENCY,
    locale = DEFAULT_LOCALE,
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
  } = options;

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(amount);
  } catch {
    // Fallback for unsupported locales/currencies
    return `${amount.toFixed(maximumFractionDigits)} ${currency}`;
  }
}

export function formatPrice(amount: number | undefined | null): string {
  if (amount === undefined || amount === null || amount === 0) {
    return "Gratuit";
  }

  return formatCurrency(amount);
}

export function formatPriceCompact(amount: number): string {
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}k TND`;
  }

  return formatCurrency(amount);
}

// ============================================
// Number Formatting
// ============================================

export function formatNumber(value: number, locale: string = "fr-TN"): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatCompactNumber(
  value: number,
  _locale: string = "fr"
): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return value.toString();
}

export function formatPercentage(value: number, decimals: number = 0): string {
  return `${value.toFixed(decimals)}%`;
}

// ============================================
// File Size Formatting
// ============================================

export function formatFileSize(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let unitIndex = 0;
  let size = bytes;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

// ============================================
// String Formatting
// ============================================

export function truncate(
  text: string,
  maxLength: number,
  suffix: string = "..."
): string {
  if (text.length <= maxLength) {
    return text;
  }

  return text.slice(0, maxLength - suffix.length).trimEnd() + suffix;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function titleCase(text: string): string {
  return text
    .split(" ")
    .map((word) => capitalize(word))
    .join(" ");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function pluralize(
  count: number,
  singular: string,
  plural?: string
): string {
  const pluralForm = plural || `${singular}s`;
  return count === 1 ? singular : pluralForm;
}

// ============================================
// Display Helpers
// ============================================

export function formatCourseLevel(level: string): string {
  const levels: Record<string, string> = {
    beginner: "Débutant",
    intermediate: "Intermédiaire",
    advanced: "Avancé",
  };

  return levels[level] || level;
}

export function formatCourseType(type: string): string {
  const types: Record<string, string> = {
    free: "Gratuit",
    paid: "Payant",
    preview: "Aperçu",
  };

  return types[type] || type;
}

export function formatRole(role: string): string {
  const roles: Record<string, string> = {
    student: "Étudiant",
    teacher: "Enseignant",
    admin: "Administrateur",
  };

  return roles[role] || role;
}

export function formatPaymentStatus(status: string): string {
  const statuses: Record<string, string> = {
    pending: "En attente",
    success: "Réussi",
    failed: "Échoué",
  };

  return statuses[status] || status;
}

export function formatQuestionType(type: string): string {
  const types: Record<string, string> = {
    mcq: "Choix multiple",
    true_false: "Vrai/Faux",
    short: "Réponse courte",
  };

  return types[type] || type;
}

/**
 * Extracts initials from a name (first letter of first two words).
 */
export function getInitials(name?: string): string {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
