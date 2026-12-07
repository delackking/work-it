import React, { useState } from 'react';
import {
  Briefcase,
  Car,
  Laptop,
  Package,
  Shirt,
  Sparkles,
  Wrench,
  Grid2x2,
} from 'lucide-react';
import type { ServiceCategoryId } from '../../types/workit';

interface ServiceVisualProps {
  imageUrl?: string;
  categoryId: ServiceCategoryId;
  alt: string;
  className?: string;
}

const CATEGORY_VISUAL_META: Record<
  ServiceCategoryId,
  {
    bg: string;
    surface: string;
    accent: string;
    badge: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  'daily-errands': {
    bg: '#FFF3E6',
    surface: '#FFE3C6',
    accent: '#E06614',
    badge: 'Runner Express',
    Icon: Package,
  },
  'laundry-alteration': {
    bg: '#E8F4EC',
    surface: '#CFEAD9',
    accent: '#087A48',
    badge: 'Pickup & Return',
    Icon: Shirt,
  },
  'home-services': {
    bg: '#EAF2F8',
    surface: '#D3E5F3',
    accent: '#064C32',
    badge: 'On-Site Pro',
    Icon: Wrench,
  },
  'vehicle-care': {
    bg: '#FFF4E8',
    surface: '#FDE0C2',
    accent: '#C95A12',
    badge: 'Asset Care Bay',
    Icon: Car,
  },
  'electronics-repair': {
    bg: '#EEF0F8',
    surface: '#DCE1F2',
    accent: '#3B4584',
    badge: 'Certified Lab',
    Icon: Laptop,
  },
  'cleaning-services': {
    bg: '#E7F4EE',
    surface: '#CBE9DB',
    accent: '#064C32',
    badge: 'Eco-Sanitized',
    Icon: Sparkles,
  },
  'hire-professionals': {
    bg: '#FDF3E6',
    surface: '#F9E1C3',
    accent: '#B85414',
    badge: 'Verified Pro',
    Icon: Briefcase,
  },
  'more-services': {
    bg: '#EDF4EF',
    surface: '#D7E8DC',
    accent: '#23593F',
    badge: 'WORKIT Care',
    Icon: Grid2x2,
  },
};

export const CategoryIcon: React.FC<{
  categoryId: ServiceCategoryId;
  className?: string;
}> = ({ categoryId, className = 'w-5 h-5' }) => {
  const Meta = CATEGORY_VISUAL_META[categoryId] ?? CATEGORY_VISUAL_META['more-services'];
  const Icon = Meta.Icon;
  return <Icon className={className} />;
};

export const ServiceVisual: React.FC<ServiceVisualProps> = ({
  imageUrl,
  categoryId,
  alt,
  className = 'w-full h-36',
}) => {
  const [failed, setFailed] = useState(false);
  const meta = CATEGORY_VISUAL_META[categoryId] ?? CATEGORY_VISUAL_META['more-services'];
  const Icon = meta.Icon;

  if (imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#E8F3E9] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center p-4 select-none ${className}`}
      style={{ backgroundColor: meta.bg }}
      role="img"
      aria-label={alt}
    >
      {/* Crisp architectural geometric backdrop */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="272" cy="24" r="76" fill={meta.surface} />
        <circle cx="38" cy="164" r="64" fill={meta.surface} opacity="0.7" />
        <path
          d="M0 142 C 95 110, 215 158, 320 120"
          stroke={meta.accent}
          strokeOpacity="0.16"
          strokeWidth="2"
        />
        <rect
          x="22"
          y="22"
          width="48"
          height="6"
          rx="3"
          fill={meta.accent}
          fillOpacity="0.14"
        />
        <rect
          x="22"
          y="34"
          width="30"
          height="5"
          rx="2.5"
          fill={meta.accent}
          fillOpacity="0.09"
        />
      </svg>

      {/* Center focal emblem */}
      <div className="relative z-10 flex flex-col items-center gap-2">
        <div
          className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-black/5 flex items-center justify-center"
          style={{ color: meta.accent }}
        >
          <Icon className="w-7 h-7" />
        </div>
        <span
          className="text-[11px] font-bold tracking-tight"
          style={{ color: meta.accent }}
        >
          {meta.badge}
        </span>
      </div>
    </div>
  );
};
