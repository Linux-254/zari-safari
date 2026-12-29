import { ArrowRight, Clock, Compass, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { formatSafariPrice } from '../lib/currency';
import { Tour } from '../lib/types';
import { VisualPlate } from './VisualPlate';

interface ExperienceCardProps {
  tour: Tour;
  variant?: 'default' | 'featured';
  compact?: boolean;
}

export function ExperienceCard({
  tour,
  variant = 'default',
  compact = true,
}: ExperienceCardProps) {
  const { currency } = useSite();
  const isFeatured = variant === 'featured';

  return (
    <Link
      to={`/tours/${tour.slug}`}
      className={`group relative flex rounded-2xl overflow-hidden glass-surface glass-surface-interactive text-[#F4EFE5] hover:-translate-y-1 h-full ${
        isFeatured
          ? 'flex-col lg:flex-row'
          : compact
            ? 'flex-row sm:flex-col'
            : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden shrink-0 ${
          isFeatured
            ? 'lg:w-[50%] aspect-[16/10] lg:aspect-auto lg:min-h-[300px]'
            : compact
              ? 'w-28 min-h-[120px] sm:min-h-0 sm:w-full sm:aspect-[16/10]'
              : 'aspect-[4/3]'
        }`}
      >
        <VisualPlate
          imageKey={tour.imageKey}
          imageUrl={tour.coverImageUrl}
          title={tour.name}
          className="w-full h-full"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B140E]/70 to-transparent"
        />
      </div>

      <div
        className={`flex flex-col flex-1 min-w-0 justify-between ${
          compact ? 'p-3 sm:p-5' : 'p-4 sm:p-6'
        }`}
      >
        <div>
          <p className="flex items-center gap-1.5 mb-1 sm:mb-1.5 min-w-0 truncate">
            <span className="font-script text-[12px] sm:text-[13.5px] text-[#E5BE73] leading-none truncate">
              {tour.offeringTag || tour.category}
            </span>
            <span aria-hidden="true" className="text-[#F4EFE5]/40 text-[10px]">
              ·
            </span>
            <span className="font-sans text-[10px] sm:text-[11px] font-medium text-[#8DA58A] truncate">
              {tour.location}
            </span>
          </p>

          <h3
            className={`font-display text-[#FFFCF5] leading-snug mb-1 sm:mb-1.5 ${
              isFeatured
                ? 'text-xl sm:text-2xl md:text-3xl'
                : compact
                  ? 'text-base sm:text-[1.15rem] line-clamp-2'
                  : 'text-lg sm:text-[1.35rem]'
            }`}
          >
            {tour.name}
          </h3>

          <p
            className={`text-[11px] sm:text-sm leading-relaxed text-[#F4EFE5]/74 ${
              compact ? 'hidden sm:line-clamp-2 sm:mb-4' : 'line-clamp-2 sm:line-clamp-3 mb-3 sm:mb-5'
            }`}
          >
            {tour.summary}
          </p>
        </div>

        <div className="pt-2 sm:pt-3 space-y-1.5 sm:space-y-2.5 bg-gradient-to-t from-white/[0.02] to-transparent">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-[10px] sm:text-[11.5px] font-medium text-[#F4EFE5]/78 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C9A35A]" aria-hidden="true" />
              {tour.duration}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C9A35A]" aria-hidden="true" />
              {tour.groupSize}
            </span>
            {tour.difficulty ? (
              <span className="hidden sm:inline-flex items-center gap-1 text-[#F4EFE5]/68">
                <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#8DA58A]" aria-hidden="true" />
                {tour.difficulty}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-price text-[13.5px] sm:text-[16px] font-semibold text-[#FFFCF5] truncate">
              {formatSafariPrice(tour.price, currency, tour.priceUnit)}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#C9A35A] shrink-0">
              Explore
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
