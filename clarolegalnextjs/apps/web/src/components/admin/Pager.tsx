import Link from "next/link";
import { ADMIN_DEFAULT_PAGER, type AdminPagerLabels } from "@/modules/m4-locale";

export type PagerLabels = AdminPagerLabels;

function pageHref(path: string, param: string, offset: number, keep?: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(keep ?? {})) {
    if (value === undefined || value === "" || value === 0) continue;
    params.set(key, String(value));
  }
  if (offset > 0) params.set(param, String(offset));
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

function pageWindow(current: number, count: number) {
  const start = Math.max(1, Math.min(current - 2, count - 4));
  const end = Math.min(count, Math.max(start, 1) + 4);
  const first = Math.max(1, end - 4);
  const pages: number[] = [];
  for (let number = first; number <= end; number += 1) pages.push(number);
  return pages;
}

export function Pager({
  path,
  offset,
  limit,
  total,
  param = "offset",
  keep,
  pages = false,
  pager = ADMIN_DEFAULT_PAGER,
}: {
  path: string;
  offset: number;
  limit: number;
  total: number;
  param?: string;
  keep?: Record<string, string | number | undefined>;
  pages?: boolean;
  pager?: PagerLabels;
}) {
  if (total === 0) return null;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const current = Math.min(pageCount, Math.floor(offset / limit) + 1);
  if (!pages && pageCount === 1 && offset === 0) return null;

  const previous = offset > 0 ? pageHref(path, param, Math.max(0, offset - limit), keep) : null;
  const next = offset + limit < total ? pageHref(path, param, offset + limit, keep) : null;

  return (
    <nav className="pager" aria-label={pager.ariaLabel}>
      <span className="pager-range">
        {pager.showing(Math.min(offset + 1, total), Math.min(offset + limit, total), total)}
      </span>
      {pageCount > 1 ? (
        <span className="pager-links">
          {previous ? (
            <Link className="pager-link" href={previous}>
              {pager.previous}
            </Link>
          ) : (
            <span className="pager-link pager-link--disabled">{pager.previous}</span>
          )}
          {pages
            ? pageWindow(current, pageCount).map((number) =>
                number === current ? (
                  <span key={number} className="pager-link pager-link--current" aria-current="page">
                    {number}
                  </span>
                ) : (
                  <Link key={number} className="pager-link" href={pageHref(path, param, (number - 1) * limit, keep)}>
                    {number}
                  </Link>
                ),
              )
            : null}
          {next ? (
            <Link className="pager-link" href={next}>
              {pager.next}
            </Link>
          ) : (
            <span className="pager-link pager-link--disabled">{pager.next}</span>
          )}
        </span>
      ) : null}
    </nav>
  );
}

export function pageOffset(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw ?? 0);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 100000) {
    return 0;
  }
  return parsed;
}
