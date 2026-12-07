import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface DelhiTrackingMapProps {
  area: string;
  originLabel: string;
  destinationLabel: string;
  actorName: string;
  progressRatio: number; // 0 to 1
  etaMinutes?: number;
  distanceKm?: number;
  compact?: boolean;
}

export const DelhiTrackingMap: React.FC<DelhiTrackingMapProps> = ({
  area,
  originLabel,
  destinationLabel,
  actorName,
  progressRatio,
  etaMinutes = 14,
  distanceKm = 2.1,
  compact = false,
}) => {
  const clamped = Math.max(0.08, Math.min(0.95, progressRatio));
  // Cubic-like linear interpolation along stylized Delhi NCR route
  const markerX = 48 + clamped * 252;
  const markerY = 144 - Math.sin(clamped * Math.PI * 0.85) * 58 - clamped * 36;

  return (
    <div className="rounded-2xl border border-[#E8ECE8] bg-[#EEF5EF] overflow-hidden">
      <div className={`relative w-full ${compact ? 'h-44' : 'h-56'} select-none`}>
        <svg
          viewBox="0 0 360 200"
          className="w-full h-full object-cover"
          role="img"
          aria-label={`Simulated route map in ${area} from ${originLabel} to ${destinationLabel}`}
        >
          {/* Base city map surface */}
          <rect width="360" height="200" fill="#EDF4EE" />

          {/* Green district parks (Japanese Park / Sector green belts) */}
          <path d="M18 18 H98 V64 H18 Z" rx="10" fill="#D7EBD9" />
          <path d="M235 128 H340 V184 H235 Z" rx="12" fill="#D7EBD9" />
          <circle cx="172" cy="40" r="24" fill="#DCEEE0" />

          {/* Outer Ring Road & Sector grid roads */}
          <path
            d="M0 95 L360 85 M0 155 L360 142 M112 0 L102 200 M228 0 L242 200"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M0 44 L360 36 M54 0 L48 200 M302 0 L312 200"
            stroke="#F9FBF9"
            strokeWidth="3.5"
          />

          {/* Metro Line Red/Yellow reference */}
          <path
            d="M0 176 Q170 150 360 112"
            stroke="#C7D9CA"
            strokeWidth="2"
            strokeDasharray="4 4"
            fill="none"
          />

          {/* Active route curve */}
          <path
            d="M48 144 Q158 58 300 108"
            stroke="#064C32"
            strokeOpacity="0.22"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M48 144 Q158 58 300 108"
            stroke="#087A48"
            strokeWidth="3.2"
            strokeDasharray="7 5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Origin marker */}
          <circle cx="48" cy="144" r="7" fill="#FFFFFF" stroke="#064C32" strokeWidth="3" />
          <text x="20" y="166" fontSize="9.5" fontWeight="600" fill="#3B4E43">
            {originLabel.slice(0, 18)}
          </text>

          {/* Destination Pin */}
          <g transform="translate(300, 108)">
            <circle r="13" fill="#F47721" fillOpacity="0.18" />
            <circle r="7" fill="#F47721" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
          <text x="242" y="132" fontSize="9.5" fontWeight="700" fill="#17251E">
            {destinationLabel.slice(0, 20)}
          </text>

          {/* Moving Pro / Runner Marker */}
          <g transform={`translate(${markerX}, ${markerY})`}>
            <circle r="16" fill="#064C32" fillOpacity="0.16" />
            <circle r="10" fill="#064C32" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M-3 1 L3 -3 L1 4 L0 1 Z" fill="#FFFFFF" />
          </g>

          {/* Subtle Delhi area labels */}
          <text x="26" y="38" fontSize="8.5" fontWeight="600" fill="#5A7665">
            Sector Park
          </text>
          <text x="122" y="106" fontSize="8.5" fontWeight="600" fill="#69756E">
            Outer Ring Rd · {area}
          </text>
        </svg>

        {/* Prototype Simulation Transparency Banner */}
        <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-sm border border-[#E8ECE8] rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#17251E] shadow-xs">
          Simulated Route · Prototype View
        </div>

        {/* ETA Floating Summary */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 bg-white/95 backdrop-blur-sm border border-[#E8ECE8] rounded-xl px-3 py-2 shadow-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-[#E8F3E9] text-[#064C32] flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#17251E] truncate">{actorName}</p>
              <p className="text-[11px] text-[#69756E] truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" />
                {area}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0 tabular-nums">
            <p className="text-xs font-bold text-[#064C32]">
              {etaMinutes > 0 ? `~${etaMinutes} min` : 'At location'}
            </p>
            <p className="text-[11px] text-[#69756E]">{distanceKm.toFixed(1)} km</p>
          </div>
        </div>
      </div>
    </div>
  );
};
