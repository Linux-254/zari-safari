import { CSSProperties, useState } from 'react';
import { MEDIA_ASSETS } from '../lib/media';
import { ImageKey } from '../lib/types';

interface VisualPlateProps {
  imageKey: ImageKey;
  imageUrl?: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  eager?: boolean;
}

const TOPO_THEMES: Record<
  'savanna' | 'coast' | 'peak' | 'cape',
  { bg: string; stroke: string; accent: string }
> = {
  savanna: {
    bg: 'from-[#203324] via-[#1B2E1F] to-[#122117]',
    stroke: '#8DA58A',
    accent: '#C9A35A',
  },
  coast: {
    bg: 'from-[#18302F] via-[#152826] to-[#101F1D]',
    stroke: '#8DA58A',
    accent: '#C9A35A',
  },
  peak: {
    bg: 'from-[#222E27] via-[#1B2921] to-[#121D17]',
    stroke: '#F4EFE5',
    accent: '#C9A35A',
  },
  cape: {
    bg: 'from-[#29261E] via-[#1B2A20] to-[#122117]',
    stroke: '#C9A35A',
    accent: '#B8613B',
  },
};

function TopographicPlate({
  theme = 'savanna',
  title,
  label,
}: {
  theme?: 'savanna' | 'coast' | 'peak' | 'cape';
  title?: string;
  label?: string;
}) {
  const palette = TOPO_THEMES[theme];
  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${palette.bg} flex flex-col justify-between p-6 overflow-hidden`}
    >
      <svg
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-35"
      >
        <path
          d="M-20 220 C80 180, 140 240, 220 190 C300 140, 350 180, 420 150"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1"
        />
        <path
          d="M-20 180 C60 130, 150 200, 230 145 C310 90, 360 130, 420 100"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1"
        />
        <path
          d="M-20 140 C90 95, 160 150, 250 95 C320 55, 370 90, 420 65"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <path
          d="M40 270 C120 230, 190 260, 280 215 C340 185, 380 210, 420 195"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.8"
        />
        <circle
          cx="265"
          cy="118"
          r="24"
          fill="none"
          stroke={palette.accent}
          strokeWidth="0.9"
        />
        <circle
          cx="265"
          cy="118"
          r="46"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.7"
          opacity="0.6"
        />
        <circle
          cx="265"
          cy="118"
          r="72"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.6"
          opacity="0.4"
        />
        <circle cx="265" cy="118" r="3" fill={palette.accent} />
        <line
          x1="0"
          y1="150"
          x2="400"
          y2="150"
          stroke={palette.stroke}
          strokeWidth="0.4"
          opacity="0.3"
        />
        <line
          x1="200"
          y1="0"
          x2="200"
          y2="300"
          stroke={palette.stroke}
          strokeWidth="0.4"
          opacity="0.3"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono tracking-wider text-[#F4EFE5]/75">
        <span>Field Chart</span>
        {label ? <span>{label}</span> : null}
      </div>

      <div className="relative z-10 mt-auto">
        {title ? (
          <p className="font-display text-2xl text-[#FFFCF5] leading-tight">
            {title}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function VisualPlate({
  imageKey,
  imageUrl,
  title,
  className = '',
  imgClassName = '',
  imgStyle,
  eager = false,
}: VisualPlateProps) {
  const [failedCustom, setFailedCustom] = useState(false);
  const [failed, setFailed] = useState(false);
  const asset = MEDIA_ASSETS[imageKey] || MEDIA_ASSETS['topo-savanna'];
  const rawCustomUrl = imageUrl?.trim();
  const isAllowedCustomUrl =
    Boolean(rawCustomUrl) &&
    (/^https:\/\/[^\s]+$/i.test(rawCustomUrl!) ||
      /^\/images\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*\.(?:jpg|jpeg|png|webp)$/i.test(rawCustomUrl!) ||
      /^\/videos\/posters\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(rawCustomUrl!));
  const validCustomUrl = isAllowedCustomUrl && !failedCustom ? rawCustomUrl! : null;

  if (validCustomUrl) {
    return (
      <div className={`relative overflow-hidden bg-[#122117] ${className}`}>
        <img
          src={validCustomUrl}
          alt={title || asset.alt}
          referrerPolicy="no-referrer"
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailedCustom(true)}
          style={imgStyle}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  if (asset.isTopographic || !asset.src || failed) {
    return (
      <div className={className}>
        <TopographicPlate
          theme={asset.topoTheme || 'savanna'}
          title={title}
          label={asset.contourLabel || asset.credit}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#122117] ${className}`}>
      <img
        src={asset.src}
        alt={asset.alt}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        style={imgStyle}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
