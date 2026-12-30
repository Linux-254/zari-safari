import { Search } from 'lucide-react';
import { ReactNode } from 'react';
import { ClearFiltersButton } from './AdminPagination';

export interface AdminFilterOption {
  value: string;
  label: string;
}

export interface AdminFilterTab {
  id: string;
  label: string;
}

interface AdminFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  searchAriaLabel?: string;
  selectFilter?: {
    ariaLabel: string;
    value: string;
    onChange: (value: string) => void;
    options: AdminFilterOption[];
  };
  tabs?: readonly AdminFilterTab[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  countText?: string;
  secondaryRail?: ReactNode;
}

export function AdminFilterBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  searchAriaLabel = 'Search',
  selectFilter,
  tabs,
  activeTab,
  onTabChange,
  hasActiveFilters,
  onResetFilters,
  countText,
  secondaryRail,
}: AdminFilterBarProps) {
  return (
    <div className="bg-[#FFFCF5] border border-[#1B2E1F]/14 rounded-xl p-2 sm:p-2.5 space-y-2">
      <div className="flex flex-col lg:flex-row lg:items-center gap-2">
        {/* Search + Dropdown paired on one compact row */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-0 lg:max-w-sm">
            <Search
              aria-hidden="true"
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1B2E1F]/45 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchAriaLabel}
              className="w-full min-h-[34px] sm:min-h-[38px] pl-8 sm:pl-9 pr-2.5 rounded-lg bg-[#F4EFE5]/65 border border-[#1B2E1F]/16 text-xs sm:text-sm focus:outline-none focus:border-[#1B2E1F]"
            />
          </div>

          {selectFilter ? (
            <select
              aria-label={selectFilter.ariaLabel}
              value={selectFilter.value}
              onChange={(e) => selectFilter.onChange(e.target.value)}
              className="shrink-0 max-w-[136px] sm:max-w-[190px] min-h-[34px] sm:min-h-[38px] px-2 sm:px-3 rounded-lg bg-[#F4EFE5]/65 border border-[#1B2E1F]/16 text-[11px] sm:text-xs font-medium text-[#122117] focus:outline-none focus:border-[#1B2E1F] cursor-pointer"
            >
              {selectFilter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>

        {/* Segmented tabs + Clear + Count aligned cleanly */}
        {(tabs && tabs.length > 0) || hasActiveFilters || countText ? (
          <div className="flex items-center justify-between gap-2 lg:shrink-0">
            {tabs && tabs.length > 0 && onTabChange ? (
              <div className="flex items-center gap-0.5 p-0.5 sm:p-1 bg-[#F4EFE5]/80 rounded-lg overflow-x-auto route-rail-scroll min-w-0">
                {tabs.map((opt) => {
                  const active = activeTab === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onTabChange(opt.id)}
                      className={`min-h-[28px] sm:min-h-[30px] px-2.5 rounded-md text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#1B2E1F] text-[#FFFCF5]'
                          : 'text-[#1B2E1F]/72 hover:text-[#122117]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto lg:ml-0">
              {hasActiveFilters ? (
                <ClearFiltersButton onClick={onResetFilters} />
              ) : null}
              {countText ? (
                <span className="font-mono text-[10.5px] sm:text-[11px] text-[#1B2E1F]/65 tabular-nums whitespace-nowrap">
                  {countText}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {secondaryRail ? (
        <div className="pt-1.5 border-t border-[#1B2E1F]/8">{secondaryRail}</div>
      ) : null}
    </div>
  );
}
