'use client';

import React, { useId } from 'react';
import { PLANET_META } from '@/lib/celestial-data';
import { ColorMode, PlanetId } from '@/lib/types';

interface PlanetOrbProps {
  id: PlanetId;
  size?: number;
  mode?: ColorMode;
  className?: string;
}

/**
 * Renders a crisp miniature astronomical sphere for any planet using its real
 * calibrated color (NASA natural color / 2024 Oxford study for Uranus & Neptune)
 * or its traditional Vedic Navagraha color.
 */
export function PlanetOrb({
  id,
  size = 18,
  mode = 'astronomical',
  className = '',
}: PlanetOrbProps) {
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const meta = PLANET_META[id];
  const primary = mode === 'astronomical' ? meta.astroColor : meta.vedicColor;
  const band = mode === 'astronomical' ? meta.astroBandColor : undefined;

  if (id === 'Lagna') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M12 3L19.5 12L12 21L4.5 12L12 3Z"
          fill="#B08D57"
          fillOpacity="0.18"
          stroke="#A67F43"
          strokeWidth="1.6"
        />
        <circle cx="12" cy="12" r="2.2" fill="#A67F43" />
      </svg>
    );
  }

  if (id === 'Rahu' || id === 'Ketu') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`node-${uid}`} cx="38%" cy="34%" r="65%">
            <stop offset="0%" stopColor={id === 'Rahu' ? '#7D8AA1' : '#BA9A7B'} />
            <stop offset="65%" stopColor={primary} />
            <stop offset="100%" stopColor={id === 'Rahu' ? '#2B3342' : '#523B26'} />
          </radialGradient>
        </defs>
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke={primary}
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeDasharray={id === 'Rahu' ? '2.5 2' : '1.5 2'}
        />
        <circle cx="12" cy="12" r="5.6" fill={`url(#node-${uid})`} />
        {id === 'Rahu' ? (
          <path d="M8.6 10.6A4 4 0 0 1 15.4 10.6" stroke="#E2E8F0" strokeWidth="1" strokeOpacity="0.65" />
        ) : (
          <path d="M8.6 13.4A4 4 0 0 0 15.4 13.4" stroke="#F5E6D3" strokeWidth="1" strokeOpacity="0.65" />
        )}
      </svg>
    );
  }

  if (id === 'Sun') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`sun-corona-${uid}`} cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor={mode === 'astronomical' ? '#FBBF24' : '#EA580C'}
              stopOpacity="0.65"
            />
            <stop
              offset="100%"
              stopColor={mode === 'astronomical' ? '#F59E0B' : '#EA580C'}
              stopOpacity="0"
            />
          </radialGradient>
          <radialGradient id={`sun-disc-${uid}`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor={mode === 'astronomical' ? '#FFFFFF' : '#FDE68A'} />
            <stop offset="70%" stopColor={primary} />
            <stop
              offset="100%"
              stopColor={mode === 'astronomical' ? '#FDE6BA' : '#C2410C'}
            />
          </radialGradient>
        </defs>
        <circle cx="12" cy="12" r="11" fill={`url(#sun-corona-${uid})`} />
        <circle
          cx="12"
          cy="12"
          r="6.6"
          fill={`url(#sun-disc-${uid})`}
          stroke={mode === 'astronomical' ? '#E5A332' : '#B4420B'}
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  if (id === 'Saturn') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`sat-${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor={band ?? '#E8D9B5'} />
            <stop offset="70%" stopColor={primary} />
            <stop offset="100%" stopColor={mode === 'astronomical' ? '#8A7349' : '#18244F'} />
          </radialGradient>
        </defs>
        <ellipse
          cx="12"
          cy="12.2"
          rx="10.4"
          ry="3.1"
          transform="rotate(-22 12 12.2)"
          stroke={mode === 'astronomical' ? '#AD966E' : '#4C64A8'}
          strokeWidth="1.9"
          strokeOpacity="0.82"
        />
        <circle cx="12" cy="12" r="5.6" fill={`url(#sat-${uid})`} />
        <path
          d="M5.4 14.9 A 10.4 3.1 -22 0 0 18.6 9.5"
          stroke={mode === 'astronomical' ? '#D6C4A1' : '#7C93D6'}
          strokeWidth="1.6"
          strokeOpacity="0.95"
          fill="none"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`orb-${uid}`} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor={band ?? '#FFFFFF'} stopOpacity="0.95" />
          <stop offset="55%" stopColor={primary} />
          <stop offset="100%" stopColor="#1E1B18" stopOpacity="0.55" />
        </radialGradient>
        <clipPath id={`clip-${uid}`}>
          <circle cx="12" cy="12" r="7.4" />
        </clipPath>
      </defs>
      <circle cx="12" cy="12" r="7.4" fill={primary} />
      <circle cx="12" cy="12" r="7.4" fill={`url(#orb-${uid})`} />
      {/* Subtle physical surface details for realism */}
      {id === 'Jupiter' && mode === 'astronomical' && (
        <g clipPath={`url(#clip-${uid})`} opacity="0.48">
          <rect x="4" y="8" width="16" height="1.8" fill="#8C6239" />
          <rect x="4" y="11.2" width="16" height="2.2" fill="#E8DCC7" />
          <rect x="4" y="14.6" width="16" height="1.6" fill="#9A714C" />
          <ellipse cx="14.6" cy="13.8" rx="1.7" ry="1.1" fill="#A65E3E" />
        </g>
      )}
      {id === 'Moon' && (
        <g clipPath={`url(#clip-${uid})`} opacity="0.32">
          <circle cx="10" cy="9.5" r="1.8" fill="#4A4E57" />
          <circle cx="14.2" cy="12.8" r="1.3" fill="#4A4E57" />
          <circle cx="9.6" cy="14.5" r="1.1" fill="#4A4E57" />
        </g>
      )}
      {id === 'Mars' && mode === 'astronomical' && (
        <g clipPath={`url(#clip-${uid})`} opacity="0.28">
          <ellipse cx="12" cy="6.2" rx="3.4" ry="1.4" fill="#F2ECE4" />
          <circle cx="14.2" cy="13" r="2.2" fill="#5E2D16" />
        </g>
      )}
      {id === 'Pluto' && mode === 'astronomical' && (
        <g clipPath={`url(#clip-${uid})`} opacity="0.65">
          <path d="M10.5 11.2C11.4 10 13.5 10.2 13.8 12C14.1 13.5 12.2 14.8 11 15C9.8 14.2 9.4 12.4 10.5 11.2Z" fill="#E3DDD2" />
        </g>
      )}
      <circle
        cx="12"
        cy="12"
        r="7.4"
        stroke="#1A1815"
        strokeOpacity="0.14"
        strokeWidth="0.7"
      />
    </svg>
  );
}
