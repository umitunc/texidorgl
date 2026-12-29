import React, { useId } from 'react';

export interface TexidorGLLogoProps {
  size?: number;
  className?: string;
}

/**
 * TexidorGL Original 3D Fluent Cascading Page & Sculpted 'T' Prism Mark
 * Zero external drop-shadow bleed; clip-path bounded multi-layer Fluent gradients
 * with specular edge highlights and emerald WebGL cursor accent.
 */
export const TexidorGLLogo: React.FC<TexidorGLLogoProps> = ({
  size = 34,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');

  return (
    <span
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        userSelect: 'none',
      }}
      className={className}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={`tx_clip_${uid}`}>
            <rect x="10" y="10" width="100" height="100" rx="26" />
          </clipPath>

          <linearGradient id={`tx_back_${uid}`} x1="12" y1="10" x2="108" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#312E81" />
            <stop offset="50%" stopColor="#1E1B4B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          <linearGradient id={`tx_facet_${uid}`} x1="10" y1="10" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.04" />
          </linearGradient>

          <linearGradient id={`tx_mid_${uid}`} x1="100" y1="18" x2="18" y2="102" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="48%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>

          <linearGradient id={`tx_front_${uid}`} x1="106" y1="28" x2="18" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="42%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>

          <linearGradient id={`tx_tbar_${uid}`} x1="26" y1="26" x2="94" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#C4B5FD" />
          </linearGradient>

          <linearGradient id={`tx_rim_${uid}`} x1="106" y1="30" x2="16" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#A5B4FC" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#tx_clip_${uid})`}>
          {/* Layer 4: Deep Indigo Archival Canvas */}
          <rect x="10" y="10" width="100" height="100" rx="26" fill={`url(#tx_back_${uid})`} />
          <path d="M10 10H64L38 66H10V10Z" fill={`url(#tx_facet_${uid})`} />

          {/* Ambient Seam */}
          <path
            d="M10 64C24 66 36 58 48 42L64 20C70 12 78 10 88 10H110V42H10V64Z"
            fill="#090B1A"
            fillOpacity="0.38"
          />

          {/* Layer 3: Ascending Violet-Indigo Ribbon */}
          <path
            d="M10 66C24 68 36 60 48 44L64 22C70 14 78 10 88 10H110V110H10V66Z"
            fill={`url(#tx_mid_${uid})`}
          />

          {/* Ambient Seam */}
          <path
            d="M10 84C28 87 44 78 58 60L74 38C80 30 88 26 98 26H110V58H10V84Z"
            fill="#0B112B"
            fillOpacity="0.36"
          />

          {/* Layer 2: Electric Sky-Cyan Front Sculpted Wing */}
          <path
            d="M10 86C28 89 44 80 58 62L74 40C80 32 88 28 98 28H110V110H10V86Z"
            fill={`url(#tx_front_${uid})`}
          />
          <path
            d="M12 86.5C28 89.2 44 80.5 58 62.5L74 40.5C80 32.5 88 28.8 98 28.8H109"
            stroke={`url(#tx_rim_${uid})`}
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Layer 1: Sculpted 'T' Typography Prism + Emerald Caret Dot */}
          <rect x="28" y="29" width="64" height="13" rx="6.5" fill={`url(#tx_tbar_${uid})`} />
          <rect x="53.5" y="42" width="13" height="48" rx="6.5" fill={`url(#tx_tbar_${uid})`} />
          <circle cx="84" cy="80" r="7" fill="#34D399" />
        </g>
      </svg>
    </span>
  );
};
