'use client';

import React from 'react';
import {
  CLASSICAL_GRAHAS,
  NAKSHATRAS,
  OUTER_PLANETS,
  PLANET_META,
} from '@/lib/celestial-data';
import { KundliReport } from '@/lib/types';
import { PlanetOrb } from './PlanetOrb';
import { NakshatraStarIcon } from './ChartIcons';

export function CelestialGuide({ report }: { report: KundliReport }) {
  const moonNakIdx = report.panchang.nakshatra.index;
  const lagnaNakIdx = report.lagna.nakshatra.index;
  const sunObj = report.planets.find((p) => p.id === 'Sun');
  const sunNakIdx = sunObj?.nakshatra.index ?? -1;
  const bodies = [...CLASSICAL_GRAHAS, ...OUTER_PLANETS];

  return (
    <div className="space-y-8">
      {/* Planets True Astronomical vs Vedic Navagraha Colors */}
      <section className="space-y-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
            Planetary Colors — True Astronomical vs. Vedic Navagraha
          </h3>
          <p className="text-sm text-[#58524a] mt-1 max-w-3xl">
            Space-agency natural-color imagery reveals subtler palettes than contrast-boosted press photos. Uranus and Neptune appear nearly twin greenish-blue shades per the 2024 University of Oxford reprocessing of Voyager 2 &amp; Hubble data, while the Sun radiates warm white outside Earth&apos;s atmosphere.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {bodies.map((id) => {
            const meta = PLANET_META[id];
            return (
              <div
                key={id}
                className="rounded-2xl border border-[#e6e0d5] bg-white p-4 flex flex-col gap-3 shadow-[0_2px_10px_-6px_rgba(26,24,21,0.08)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PlanetOrb id={id} size={36} mode="astronomical" className="shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#1a1815] truncate">{meta.name}</p>
                      <p className="text-[11px] text-[#827b71] truncate">{meta.sanskrit}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0" title="Traditional Navagraha color">
                    <PlanetOrb id={id} size={22} mode="navagraha" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-lg bg-[#faf8f4] border border-[#eee9df] px-2.5 py-1.5">
                    <span className="block text-[10px] uppercase tracking-wider text-[#827b71]">True Color</span>
                    <span className="font-mono font-medium text-[#1a1815]">{meta.astroColor}</span>
                  </div>
                  <div className="rounded-lg bg-[#faf8f4] border border-[#eee9df] px-2.5 py-1.5">
                    <span className="block text-[10px] uppercase tracking-wider text-[#827b71]">Navagraha</span>
                    <span className="font-medium text-[#1a1815] truncate block">{meta.vedicColorName}</span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#58524a] flex-1">
                  {meta.astroSurfaceNote}
                </p>
                <p className="text-[10.5px] text-[#827b71] border-t border-[#f2eee7] pt-2">
                  Source: {meta.astroSource}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 27 Nakshatra Yogataras */}
      <section className="space-y-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
            27 Nakshatra Yogatara Stars &amp; Spectral Colors
          </h3>
          <p className="text-sm text-[#58524a] mt-1 max-w-3xl">
            Each Vedic lunar mansion is anchored by a real astronomical reference star (Yogatara). Star swatches reflect calibrated blackbody sRGB colors from O/B blue-white giants through K orange giants and M red supergiants.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {NAKSHATRAS.map((nak) => {
            const tags: string[] = [];
            if (nak.index === moonNakIdx) tags.push('Moon');
            if (nak.index === lagnaNakIdx) tags.push('Lagna');
            if (nak.index === sunNakIdx) tags.push('Sun');
            const isNatal = tags.length > 0;

            return (
              <div
                key={nak.index}
                className={`rounded-xl border p-3.5 flex items-start gap-3 transition-colors ${
                  isNatal
                    ? 'border-[#b08d57] bg-[#f8f3e9]'
                    : 'border-[#e6e0d5] bg-white'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  <NakshatraStarIcon
                    size={26}
                    color={nak.starHex}
                    strokeColor={nak.starBadgeInk}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1a1815] leading-tight">
                      <span className="text-[#827b71] font-mono text-xs mr-1.5">
                        {String(nak.index + 1).padStart(2, '0')}
                      </span>
                      {nak.name}
                    </p>
                    <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#f3efe8] text-[#58524a]">
                      {nak.spectralClass}
                    </span>
                  </div>
                  <p className="text-xs text-[#58524a]">
                    {nak.yogatara} <span className="text-[#827b71]">({nak.bayer})</span>
                  </p>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#827b71]">
                    <span className="truncate">{nak.starColorName} · {nak.lord}</span>
                    <span className="font-mono text-[10px] shrink-0">{nak.starHex}</span>
                  </div>
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1a1815] text-[#f5efe4]"
                        >
                          Natal {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
