import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface FilterTabOption<T extends string = string> {
  label: T;
  count?: number;
}

interface FilterTabBarProps<T extends string = string> {
  ariaLabel: string;
  labelPrefix: string;
  options: FilterTabOption<T>[];
  activeValue: T;
  onSelect: (value: T) => void;
}

/**
 * Shared coastal frosted filter navigation bar.
 * - Mobile (< sm): borderless smoked-glass dropdown menu so zero tabs clip or overflow.
 * - Desktop (>= sm): compact borderless frosted tab strip with Outfit labels,
 *   Caveat context label, and Fraunces counts.
 */
export function FilterTabBar<T extends string = string>({
  ariaLabel,
  labelPrefix,
  options,
  activeValue,
  onSelect,
}: FilterTabBarProps<T>) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeOption =
    options.find((opt) => opt.label === activeValue) ?? options[0];

  return (
    <div className="w-full max-w-full">
      {/* Mobile: Borderless frosted glass dropdown */}
      <div ref={menuRef} className="relative sm:hidden">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={ariaLabel}
          onClick={() => setOpen((prev) => !prev)}
          className="w-full min-h-[44px] px-4 py-2 rounded-2xl glass-surface glass-surface-interactive text-[#FFFCF5] flex items-center justify-between gap-3 cursor-pointer"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="font-journal text-lg font-semibold text-[#E5BE73] leading-none shrink-0">
              {labelPrefix}
            </span>
            <span className="font-coast text-[13px] font-medium text-[#FFFCF5] truncate">
              {activeOption?.label}
            </span>
            {typeof activeOption?.count === 'number' ? (
              <span className="font-price text-xs font-semibold text-[#C9A35A] shrink-0">
                {activeOption.count}
              </span>
            ) : null}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#C9A35A] shrink-0 transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {open ? (
          <div
            role="listbox"
            aria-label={ariaLabel}
            className="absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl bg-[#0B140E]/92 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.68)] p-1.5 space-y-0.5 max-h-[60svh] overflow-y-auto"
          >
            {options.map((opt) => {
              const selected = opt.label === activeValue;
              return (
                <button
                  key={opt.label}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelect(opt.label);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[40px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FFFCF5] text-[#0B140E]'
                      : 'text-[#F4EFE5]/84 hover:text-[#FFFCF5] hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="font-coast text-[13px] font-medium truncate">
                      {opt.label}
                    </span>
                    {typeof opt.count === 'number' ? (
                      <span
                        className={`font-price text-[11px] font-semibold ${
                          selected ? 'text-[#0B140E]/65' : 'text-[#E5BE73]/85'
                        }`}
                      >
                        {opt.count}
                      </span>
                    ) : null}
                  </span>
                  {selected ? (
                    <Check className="w-3.5 h-3.5 text-[#0B140E] shrink-0" />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Desktop: Compact borderless frosted tab strip */}
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="hidden sm:inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl glass-surface p-1.5"
      >
        <span className="font-journal text-[17px] font-semibold text-[#E5BE73] leading-none pl-2.5 pr-1.5 shrink-0 select-none">
          {labelPrefix}
        </span>
        {options.map((opt) => {
          const selected = opt.label === activeValue;
          return (
            <button
              key={opt.label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelect(opt.label)}
              className={`inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-xl font-coast text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selected
                  ? 'bg-[#FFFCF5] text-[#0B140E] shadow-sm'
                  : 'text-[#F4EFE5]/82 hover:text-[#FFFCF5] hover:bg-white/[0.08]'
              }`}
            >
              <span>{opt.label}</span>
              {typeof opt.count === 'number' ? (
                <span
                  className={`font-price text-[11px] font-semibold ${
                    selected ? 'text-[#0B140E]/60' : 'text-[#E5BE73]/85'
                  }`}
                >
                  {opt.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
