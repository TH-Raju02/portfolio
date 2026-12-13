/** Joins truthy class names. Tiny replacement for clsx — avoids an extra dependency. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Formats a "YYYY-MM" (or "YYYY") string as "Feb 2024" / "2024". */
export function formatMonth(value?: string | null): string {
  if (!value) return '';
  const [y, m] = value.split('-');
  if (!m) return y ?? '';
  const idx = Number(m) - 1;
  return `${MONTHS[idx] ?? ''} ${y}`.trim();
}

export function formatRange(start?: string | null, end?: string | null, current?: boolean): string {
  const s = formatMonth(start);
  const e = current ? 'Present' : formatMonth(end);
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

/** Duration between two YYYY-MM values (inclusive of start month), e.g. "1 yr 3 mos". */
export function formatDuration(start?: string | null, end?: string | null, current?: boolean, now = new Date()) {
  if (!start) return '';
  const [sy, sm] = start.split('-').map(Number);
  let ey: number, em: number;
  if (current || !end) {
    ey = now.getUTCFullYear();
    em = now.getUTCMonth() + 1;
  } else {
    [ey, em] = end.split('-').map(Number) as [number, number];
  }
  if (!sy || !sm || !ey || !em) return '';
  const months = (ey - sy) * 12 + (em - sm) + 1;
  if (months <= 0) return '';
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y} yr${y > 1 ? 's' : ''}` : '', m ? `${m} mo${m > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ');
}

export function formatDate(d: Date | string | number | null | undefined): string {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(d: Date | string | number | null | undefined): string {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Serialises a value for safe embedding in a <script type="application/ld+json"> element. */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .split(String.fromCharCode(0x2028))
    .join('\\u2028')
    .split(String.fromCharCode(0x2029))
    .join('\\u2029');
}

/** Turns Mongoose lean docs into plain, serialisable objects (ObjectId/Date → string). */
export function serialize<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
