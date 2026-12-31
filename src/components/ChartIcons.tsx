'use client';

import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

/** Rising ecliptic horizon arrow icon for Lagna / Ascendant */
export function LagnaIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 16.5H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6.5 16.5A5.5 5.5 0 0 1 17.5 16.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 4.5V9M8.4 7L9.6 8.4M15.6 7L14.4 8.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 20L12 18.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.45" />
    </svg>
  );
}

/** Radiant Surya icon for Sun Rashi */
export function SunRashiIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4.6" fill="#FFF1DC" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7.1 7.1M16.9 16.9L18.5 18.5M18.5 5.5L16.9 7.1M7.1 16.9L5.5 18.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Crescent Chandra icon for Moon Rashi */
export function MoonRashiIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M19.2 14.3A7.5 7.5 0 0 1 9.7 4.8A7.5 7.5 0 1 0 19.2 14.3Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="16.5" cy="7" r="1" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

/** Four-point Yogatara star tinted with the Nakshatra star's real spectral color */
export function NakshatraStarIcon({
  size = 20,
  color = '#8FA8FF',
  strokeColor = '#3B4F82',
  className = '',
}: IconProps & { color?: string; strokeColor?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5L14.2 9.2L21 12L14.2 14.8L12 21.5L9.8 14.8L3 12L9.8 9.2L12 2.5Z"
        fill={color}
        stroke={strokeColor}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2" fill="#FFFFFF" fillOpacity="0.85" />
    </svg>
  );
}

/**
 * Dynamically renders the exact lunar illumination phase for the birth Tithi
 * using the Moon−Sun elongation angle (0°=New Moon, 90°=First Quarter, 180°=Full, 270°=Last Quarter).
 */
export function TithiPhaseIcon({
  phaseAngle,
  size = 22,
  className = '',
}: IconProps & { phaseAngle: number }) {
  const norm = ((phaseAngle % 360) + 360) % 360;
  const rad = (norm * Math.PI) / 180;
  const r = 8.2;
  const cx = 12;
  const cy = 12;
  const rx = Math.abs(Math.cos(rad)) * r;

  // Build illuminated hemisphere path
  const isWaxing = norm <= 180;
  const isGibbous = norm > 90 && norm < 270;
  const sweepOuter = isWaxing ? 1 : 0;
  const sweepInner = isGibbous ? (isWaxing ? 1 : 0) : isWaxing ? 0 : 1;

  const litPath =
    norm < 2 || norm > 358
      ? ''
      : norm > 178 && norm < 182
        ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`
        : `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepOuter} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx={cx} cy={cy} r={r} fill="#363940" stroke="#6B7280" strokeWidth="1.2" />
      {litPath && <path d={litPath} fill="#F4F1EA" />}
    </svg>
  );
}

/** Atmakaraka / Soul compass emblem */
export function AtmakarakaIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.8" />
      <path d="M12 6.2L14.2 12L12 17.8L9.8 12L12 6.2Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Jeevachakra minimalist sacred wheel brand mark */
export function BrandMark({ size = 28, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" stroke="#A67F43" strokeWidth="1.2" strokeOpacity="0.7" />
      <path d="M16 3.5L28.5 16L16 28.5L3.5 16L16 3.5Z" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.75" />
      <rect x="9.7" y="9.7" width="12.6" height="12.6" stroke="#A67F43" strokeWidth="1" strokeOpacity="0.55" />
      <circle cx="16" cy="16" r="2.5" fill="#A67F43" />
    </svg>
  );
}
