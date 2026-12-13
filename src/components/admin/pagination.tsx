import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Server-rendered pager driven by ?page=; other query params are preserved. */
export function Pagination({ page, pages, basePath, params = {} }: { page: number; pages: number; basePath: string; params?: Record<string, string> }) {
  if (pages <= 1) return null;
  const href = (p: number) => `${basePath}?${new URLSearchParams({ ...params, page: String(p) })}`;
  const cls = 'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ring-1 ring-line hover:bg-surface';
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-muted">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cls}>
          <ChevronLeft size={14} aria-hidden /> Newer
        </Link>
      ) : (
        <span />
      )}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className={cls}>
          Older <ChevronRight size={14} aria-hidden />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function pageParam(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n > 0 && n < 10_000 ? n : 1;
}
