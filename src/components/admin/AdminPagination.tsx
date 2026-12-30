import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface AdminPaginationProps {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  pageSizeOptions?: number[];
  itemLabel?: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

/**
 * Reusable pagination footer for Safari Desk lists and tables.
 * Uses tabular figures and clean, single-line accessible controls.
 */
export function AdminPagination({
  totalItems,
  currentPage,
  pageSize,
  pageSizeOptions = [6, 12, 24],
  itemLabel = 'items',
  onPageChange,
  onPageSizeChange,
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);

  const visiblePages = useMemo(() => {
    const pages: (number | 'ellipsis-start' | 'ellipsis-end')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (safePage > 3) pages.push('ellipsis-start');

    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);

    if (safePage < totalPages - 2) pages.push('ellipsis-end');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  if (totalItems === 0) return null;

  return (
    <nav
      aria-label={`${itemLabel} pagination`}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-[#1B2E1F]/12 text-xs text-[#1B2E1F]/78"
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <span className="tabular-nums text-[11px] sm:text-xs">
          Showing <strong className="font-semibold text-[#122117]">{startIdx}–{endIdx}</strong> of{' '}
          <strong className="font-semibold text-[#122117]">{totalItems}</strong> {itemLabel}
        </span>
        <span className="text-[#1B2E1F]/30" aria-hidden="true">
          ·
        </span>
        <label className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs">
          <span>Per page</span>
          <select
            aria-label={`Items per page for ${itemLabel}`}
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="min-h-[30px] sm:min-h-[32px] px-2 rounded-lg bg-[#FFFCF5] border border-[#1B2E1F]/20 text-xs text-[#122117] tabular-nums focus:outline-none focus:border-[#1B2E1F]"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Previous page"
            className="inline-flex items-center gap-1 min-h-[32px] sm:min-h-[36px] px-2.5 rounded-lg border border-[#1B2E1F]/20 bg-[#FFFCF5] text-[#122117] font-medium hover:bg-[#EAE3D5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div className="flex items-center gap-1">
            {visiblePages.map((entry) =>
              typeof entry === 'number' ? (
                <button
                  key={entry}
                  type="button"
                  aria-current={entry === safePage ? 'page' : undefined}
                  aria-label={`Page ${entry}`}
                  onClick={() => onPageChange(entry)}
                  className={`min-w-[32px] sm:min-w-[36px] h-[32px] sm:h-[36px] px-2 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    entry === safePage
                      ? 'bg-[#1B2E1F] text-[#FFFCF5]'
                      : 'bg-[#FFFCF5] border border-[#1B2E1F]/18 text-[#122117] hover:bg-[#EAE3D5]'
                  }`}
                >
                  {entry}
                </button>
              ) : (
                <span
                  key={entry}
                  className="px-1 text-[#1B2E1F]/45 select-none"
                  aria-hidden="true"
                >
                  …
                </span>
              )
            )}
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Next page"
            className="inline-flex items-center gap-1 min-h-[32px] sm:min-h-[36px] px-2.5 rounded-lg border border-[#1B2E1F]/20 bg-[#FFFCF5] text-[#122117] font-medium hover:bg-[#EAE3D5] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}
    </nav>
  );
}

interface ClearFiltersButtonProps {
  onClick: () => void;
}

export function ClearFiltersButton({ onClick }: ClearFiltersButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 min-h-[28px] sm:min-h-[34px] px-2 sm:px-2.5 rounded-lg border border-[#1B2E1F]/20 bg-transparent text-[11px] sm:text-xs font-medium text-[#1B2E1F]/80 hover:text-[#122117] hover:bg-[#EAE3D5]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
    >
      <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
      <span>Clear</span>
    </button>
  );
}

/**
 * Helper hook that keeps a list paginated and resets/clamps safely on filter changes.
 */
export function usePagination<T>(items: T[], defaultPageSize = 6) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize,
    pageItems,
    totalItems: items.length,
    totalPages,
  };
}
