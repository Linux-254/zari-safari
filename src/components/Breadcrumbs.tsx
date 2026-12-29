import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({
  items,
  tone = 'dark',
}: {
  items: BreadcrumbItem[];
  tone?: 'dark' | 'light';
}) {
  const linkColor =
    tone === 'dark'
      ? 'text-[#F4EFE5]/70 hover:text-[#FFFCF5]'
      : 'text-[#1B2E1F]/70 hover:text-[#122117]';
  const currentColor = tone === 'dark' ? 'text-[#C9A35A]' : 'text-[#B8613B]';

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.label} className="inline-flex items-center gap-1.5">
              {idx > 0 ? (
                <ChevronRight
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 ${
                    tone === 'dark' ? 'text-[#F4EFE5]/40' : 'text-[#1B2E1F]/40'
                  }`}
                />
              ) : null}
              {item.to && !isLast ? (
                <Link to={item.to} className={`transition-colors ${linkColor}`}>
                  {item.label}
                </Link>
              ) : (
                <span className={currentColor} aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
