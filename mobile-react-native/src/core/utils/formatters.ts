const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function parseDoubleStrict(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isNaN(value) ? null : value;
  const s = String(value).trim();
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isNaN(n) ? null : n;
}

function groupInt(intDigits: string): string {
  return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** CarCare application module. */
export const AppFormatters = {
  currency(value: unknown): string {
    if (value === null || value === undefined) return '—';
    const parsed = parseDoubleStrict(value);
    if (parsed === null) return '—';
    const negative = parsed < 0;
    const fixed = Math.abs(parsed).toFixed(2);
    const [intPart, fracPart] = fixed.split('.');
    return `${negative ? '-' : ''}€${groupInt(intPart)}.${fracPart ?? '00'}`;
  },

  date(value: Date | null | undefined): string {
    if (!value) return '—';
    return `${pad2(value.getDate())} ${MONTHS_SHORT[value.getMonth()]} ${value.getFullYear()}`;
  },

  shortDate(value: Date | null | undefined): string {
    if (!value) return '—';
    return `${pad2(value.getDate())}/${pad2(value.getMonth() + 1)}/${value.getFullYear()}`;
  },

  mileage(value: number | null | undefined): string {
    if (value === null || value === undefined) return '—';
    const negative = value < 0;
    return `${negative ? '-' : ''}${groupInt(String(Math.abs(Math.trunc(value))))} km`;
  },

  /** intl DateFormat.jm() in en_US -> '3:04 PM'. */
  timeJm(value: Date): string {
    const hours24 = value.getHours();
    const period = hours24 >= 12 ? 'PM' : 'AM';
    const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return `${h12}:${pad2(value.getMinutes())} ${period}`;
  },
};
