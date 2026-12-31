'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  HOUSE_SIGNIFICATIONS,
  PLANET_META,
  RASHIS,
  getPlanetTextColorVar,
} from '@/lib/celestial-data';
import {
  ChartStyle,
  ColorMode,
  DivisionalChart,
  PlanetPosition,
} from '@/lib/types';
import { PlanetOrb } from './PlanetOrb';
import { KundliChart } from './KundliChart';

interface PlanetModalProps {
  planet: PlanetPosition | null;
  colorMode: ColorMode;
  onClose: () => void;
}

export function PlanetDetailModal({ planet, colorMode, onClose }: PlanetModalProps) {
  useEffect(() => {
    if (!planet) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [planet, onClose]);

  return (
    <AnimatePresence>
      {planet && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#1a1815]/35 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${planet.name} details`}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#e6e0d5] bg-[#faf8f4] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="flex items-start justify-between gap-4 p-5 sm:p-6 bg-white border-b border-[#ece6da]">
              <div className="flex items-center gap-3.5 min-w-0">
                <PlanetOrb id={planet.id} size={46} mode={colorMode} className="shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-serif text-2xl font-semibold text-[#1a1815] leading-tight">
                      {planet.name}
                    </h3>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#f3efe8] text-[#58524a]">
                      {planet.code}
                    </span>
                  </div>
                  <p className="text-xs text-[#827b71] mt-0.5">
                    {planet.sanskrit} · {RASHIS[planet.rashi].english} ({RASHIS[planet.rashi].sanskrit}) · House {planet.house}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close planet details"
                className="p-1.5 rounded-lg text-[#827b71] hover:text-[#1a1815] hover:bg-[#f3efe8] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
              {/* Status Pills */}
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-[#e6e0d5] text-[#1a1815]">
                  {planet.dignity}
                </span>
                {planet.isRetrograde && (
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700">
                    Retrograde (Vakri)
                  </span>
                )}
                {planet.isCombust && (
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                    {planet.isCazimi ? 'Cazimi (Core)' : 'Combust (Asta)'}
                  </span>
                )}
                {planet.isVargottama && (
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
                    Vargottama (D1 = D9)
                  </span>
                )}
                {planet.charaKaraka && (
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#f5efe4] border border-[#dfd1b8] text-[#7c5d29]">
                    {planet.charaKaraka} · {planet.charaKarakaName}
                  </span>
                )}
              </div>

              {/* Coordinates Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white border border-[#ebe5da] p-3">
                  <p className="text-[#827b71] mb-0.5">Sidereal Degree</p>
                  <p className="font-mono font-medium text-[#1a1815] tabular-nums">{planet.dms}</p>
                </div>
                <div className="rounded-xl bg-white border border-[#ebe5da] p-3">
                  <p className="text-[#827b71] mb-0.5">Full Longitude</p>
                  <p className="font-mono font-medium text-[#1a1815] tabular-nums">
                    {planet.siderealLongitude.toFixed(4)}°
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-[#ebe5da] p-3">
                  <p className="text-[#827b71] mb-0.5">Navamsa (D9)</p>
                  <p className="font-medium text-[#1a1815]">
                    {RASHIS[planet.navamsaRashi].english} ({RASHIS[planet.navamsaRashi].sanskrit})
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-[#ebe5da] p-3">
                  <p className="text-[#827b71] mb-0.5">Daily Motion</p>
                  <p className="font-mono font-medium text-[#1a1815] tabular-nums">
                    {planet.id === 'Lagna' ? '—' : `${planet.speedDegPerDay.toFixed(3)}°/day`}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-[#ebe5da] p-3">
                  <p className="text-[#827b71] mb-0.5">Avastha &amp; Dig Bala</p>
                  <p className="font-medium text-[#1a1815]">
                    {planet.avastha} · {planet.digBalaScore}%
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-[#ebe5da] p-3">
                  <p className="text-[#827b71] mb-0.5">Owned / Aspect Houses</p>
                  <p className="font-medium text-[#1a1815] tabular-nums">
                    {planet.ownedHouses.length ? `L: H${planet.ownedHouses.join(', H')}` : '—'}
                    {planet.aspectsHouses.length ? ` · A: H${planet.aspectsHouses.join(',')}` : ''}
                  </p>
                </div>
              </div>

              {/* House Signification */}
              {(() => {
                const houseSig = HOUSE_SIGNIFICATIONS[planet.house - 1];
                if (!houseSig) return null;
                return (
                  <div className="rounded-xl bg-white border border-[#ebe5da] p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold uppercase tracking-wider text-[10.5px] text-[#7c5d29]">
                        House {houseSig.house} ({houseSig.label}) Represents
                      </span>
                      <span className="text-[10.5px] text-[#827b71]">{houseSig.type}</span>
                    </div>
                    <p className="font-medium text-[#1a1815]">{houseSig.meaning}</p>
                    <p className="text-[11px] text-[#58524a]">
                      {houseSig.people} <span className="text-[#a8a095] mx-1">·</span> {houseSig.body}
                    </p>
                  </div>
                );
              })()}

              {/* Nakshatra Yogatara Star */}
              <div className="rounded-xl bg-white border border-[#ebe5da] p-4 flex items-center gap-3.5">
                <div
                  className="w-9 h-9 rounded-full shrink-0 border"
                  style={{
                    background: `radial-gradient(circle at 35% 35%, #FFFFFF, ${planet.nakshatra.starHex} 55%, ${planet.nakshatra.starBadgeInk})`,
                    borderColor: `${planet.nakshatra.starBadgeInk}44`,
                  }}
                />
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-[#1a1815]">
                    {planet.nakshatra.name} · Pada {planet.pada}
                  </p>
                  <p className="text-[#58524a]">
                    Yogatara: <strong>{planet.nakshatra.yogatara}</strong> ({planet.nakshatra.bayer}) · {planet.nakshatra.spectralClass}
                  </p>
                  <p className="text-[#827b71]">
                    Real Star Color: {planet.nakshatra.starColorName} · Lord: {planet.nakshatra.lord}
                  </p>
                </div>
              </div>

              {/* Authentic Color Science Note */}
              <div className="rounded-xl bg-[#f5f1e8] border border-[#e6decb] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold uppercase tracking-wider text-[10.5px] text-[#7c5d29]">
                    True Color vs Navagraha Color
                  </span>
                  <span className="font-mono text-[10.5px] text-[#827b71]">
                    {PLANET_META[planet.id].astroColor}
                  </span>
                </div>
                <p className="text-[#58524a] leading-relaxed">
                  {PLANET_META[planet.id].astroSurfaceNote}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#6b645a]">
                  <span>Source: {PLANET_META[planet.id].astroSource}</span>
                  <span style={{ color: getPlanetTextColorVar(planet.id, 'navagraha') }} className="font-medium">
                    Vedic: {PLANET_META[planet.id].vedicColorName}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ChartModalProps {
  chart: DivisionalChart | null;
  style: ChartStyle;
  colorMode: ColorMode;
  onClose: () => void;
  onStyleChange: (s: ChartStyle) => void;
}

export function ChartDetailModal({
  chart,
  style,
  colorMode,
  onClose,
  onStyleChange,
}: ChartModalProps) {
  useEffect(() => {
    if (!chart) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chart, onClose]);

  return (
    <AnimatePresence>
      {chart && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#1a1815]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={chart.meta.title}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-[#e6e0d5] bg-[#faf8f4] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="flex items-start justify-between gap-4 p-5 bg-white border-b border-[#ece6da]">
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#a67f43]">
                  {chart.meta.id} · {chart.meta.category}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  {chart.meta.title}
                </h3>
                <p className="text-xs text-[#58524a] mt-0.5">{chart.meta.signification}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chart modal"
                className="p-1.5 rounded-lg text-[#827b71] hover:text-[#1a1815] hover:bg-[#f3efe8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-4 flex items-center justify-between gap-3 flex-wrap">
              <div className="inline-flex rounded-lg border border-[#e6e0d5] bg-white p-0.5">
                {(['north', 'south', 'east', 'wheel'] as ChartStyle[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onStyleChange(s)}
                    className={`px-2.5 py-1 text-xs rounded-md capitalize transition-colors cursor-pointer ${
                      style === s
                        ? 'bg-[#1a1815] text-white'
                        : 'text-[#58524a] hover:bg-[#f3efe8]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#6b645a]">
                Chart Lagna: <strong>{RASHIS[chart.lagnaRashi].english}</strong> ({RASHIS[chart.lagnaRashi].sanskrit})
              </span>
            </div>

            <div className="p-5 overflow-y-auto flex justify-center">
              <div className="w-full max-w-[490px]">
                <KundliChart chart={chart} style={style} colorMode={colorMode} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
