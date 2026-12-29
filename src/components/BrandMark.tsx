interface BrandMarkProps {
  className?: string;
  alt?: string;
}

export function BrandMark({
  className = 'h-16 sm:h-20 w-auto',
  alt = "Zane Malik's Safari Adventures logo",
}: BrandMarkProps) {
  return (
    <img
      src="/images/zane_malik_logo.png"
      alt={alt}
      loading="eager"
      decoding="async"
      draggable={false}
      className={`object-contain select-none bg-transparent drop-shadow-[0_4px_14px_rgba(0,0,0,0.55)] ${className}`}
    />
  );
}
