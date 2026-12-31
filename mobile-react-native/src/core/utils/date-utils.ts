/** Date parsing and formatting helpers that preserve local dates. */
export function parseDate(value: string): Date {
  const trimmed = value.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
      0,
      0,
      0,
      0,
    );
  }
  // Normalize SQL-style timestamps with a space separator for JavaScript runtimes.
  const isoLike = trimmed.replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:)/, '$1T$2');
  const d = new Date(isoLike);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Invalid date format: ${value}`);
  }
  return d;
}

export function tryParseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || value.trim().length === 0) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/** Format a local calendar date as YYYY-MM-DD. */
export function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const yyyy = y >= 0 && y <= 9999 ? String(y).padStart(4, '0') : String(y);
  return `${yyyy}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function localMidnight(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Day differences truncate toward zero (unlike Math.floor for negatives). */
export function diffInDays(later: Date, earlier: Date): number {
  return Math.trunc((later.getTime() - earlier.getTime()) / 86_400_000);
}
