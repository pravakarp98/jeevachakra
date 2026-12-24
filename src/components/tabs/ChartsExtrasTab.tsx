'use client';

import React, { useMemo, useState } from 'react';
import { RASHIS, PLANET_META } from '@/lib/celestial-data';
import {
  JaiminiExtras,
  SHODASHVARGA_IDS,
  ShodashvargaSummaryRow,
  BhavaChalitRow,
  UpagrahaItem,
} from '@/lib/vedic-extensions';
import { buildSarvatobhadraGrid } from '@/lib/systems-engines';
import { ChartStyle, ColorMode, DivisionalChart, KundliReport, PlanetId } from '@/lib/types';
import { KundliChart } from '../KundliChart';
import { PlanetOrb } from '../PlanetOrb';

type SubTab = 'grid' | 'matrix' | 'chalit' | 'jaimini' | 'upagrahas' | 'sbc';
type VargaFilter = 'All' | 'Core' | 'Wealth & Family' | 'Karma & Dharma' | 'Higher';

export function ChartsExtrasTab({
  report,
  chartStyle,
  colorMode,
  vargaSummary,
  bhavaChalit,
  jaimini,
  upagrahas,
  onChartStyleChange,
  onExpandChart,
}: {
  report: KundliReport;
  chartStyle: ChartStyle;
  colorMode: ColorMode;
  vargaSummary: ShodashvargaSummaryRow[];
  bhavaChalit: {
    rows: BhavaChalitRow[];
    placidusCusps: number[];
    shiftedSummary: Array<{ id: PlanetId; rashiHouse: number; bhavaHouse: number }>;
  };
  jaimini: JaiminiExtras;
  upagrahas: UpagrahaItem[];
  onChartStyleChange: (s: ChartStyle) => void;
  onExpandChart: (c: DivisionalChart) => void;
}) {
  const [sub, setSub] = useState<SubTab>('grid');
  const [vargaFilter, setVargaFilter] = useState<VargaFilter>('All');

  const filteredCharts = useMemo(
    () =>
      report.chartOrder
        .map((id) => report.charts[id])
        .filter((c) => vargaFilter === 'All' || c.meta.category === vargaFilter),
    [report, vargaFilter],
  );

  const sbcGrid = useMemo(
    () => buildSarvatobhadraGrid(report.panchang.nakshatra.name),
    [report.panchang.nakshatra.name],
  );

  // Build Karakamsa & Swamsa synthetic DivisionalCharts for rendering with KundliChart
  const karakamsaChart: DivisionalChart = useMemo(
    () => ({
      meta: {
        id: 'D9',
        shortTitle: 'Karakamsa',
        title: 'Karakamsa Chart (D9 from AK)',
        sanskrit: 'Karakamsha',
        division: 9,
        category: 'Core',
        signification: 'Soul desires, spiritual path & karmic direction viewed from Atmakaraka in D9.',
      },
      lagnaRashi: jaimini.karakamsaRashi,
      placements: report.planets.map((p) => ({
        id: p.id,
        code: p.code,
        rashi: p.navamsaRashi,
        house: ((p.navamsaRashi - jaimini.karakamsaRashi + 12) % 12) + 1,
        degreeInRashi: p.degreeInRashi,
        isRetrograde: p.isRetrograde,
        isCombust: p.isCombust,
        siderealLongitude: p.siderealLongitude,
      })),
    }),
    [jaimini.karakamsaRashi, report.planets],
  );

  const swamsaChart: DivisionalChart = useMemo(
    () => ({
      meta: {
        id: 'D1',
        shortTitle: 'Swamsa (D1)',
        title: 'Swamsa Chart (D1 from Karakamsa)',
        sanskrit: 'Swamsha',
        division: 1,
        category: 'Core',
        signification: 'Material expression of the Atmakaraka D9 sign projected onto the D1 Rashi chart.',
      },
      lagnaRashi: jaimini.swamsaLagnaRashi,
      placements: report.planets.map((p) => ({
        id: p.id,
        code: p.code,
        rashi: p.rashi,
        house: ((p.rashi - jaimini.swamsaLagnaRashi + 12) % 12) + 1,
        degreeInRashi: p.degreeInRashi,
        isRetrograde: p.isRetrograde,
        isCombust: p.isCombust,
        siderealLongitude: p.siderealLongitude,
      })),
    }),
    [jaimini.swamsaLagnaRashi, report.planets],
  );

  const subTabs: Array<{ id: SubTab; label: string }> = [
    { id: 'grid', label: 'Shodashvarga (19)' },
    { id: 'matrix', label: 'Varga Table & Vimshopaka' },
    { id: 'chalit', label: 'Bhava Chalit Table' },
    { id: 'jaimini', label: 'Jaimini & Arudha' },
    { id: 'upagrahas', label: 'Upagrahas' },
    { id: 'sbc', label: 'Sarvatobhadra' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 print-hide">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              sub === t.id
                ? 'bg-[#1a1815] text-[#faf8f4] border-[#1a1815]'
                : 'bg-white text-[#58524a] border-[#e6e0d5] hover:bg-[#f5efe4]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ---------- SHODASHVARGA GRID ---------- */}
      {sub === 'grid' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Core', 'Wealth & Family', 'Karma & Dharma', 'Higher'] as VargaFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setVargaFilter(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] border transition-colors cursor-pointer ${
                    vargaFilter === cat
                      ? 'bg-[#f5efe4] text-[#7c5d29] border-[#d7c29e] font-medium'
                      : 'bg-white text-[#58524a] border-[#e6e0d5] hover:bg-[#f5efe4]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-[#e6e0d5] bg-white p-1 self-start">
              {(['north', 'south', 'east'] as ChartStyle[]).map((cs) => (
                <button
                  key={cs}
                  type="button"
                  onClick={() => onChartStyleChange(cs)}
                  className={`px-2.5 py-1 rounded-lg text-xs capitalize cursor-pointer ${
                    chartStyle === cs ? 'bg-[#f5efe4] text-[#7c5d29] font-medium' : 'text-[#58524a]'
                  }`}
                >
                  {cs}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCharts.map((chart) => (
              <article
                key={chart.meta.id}
                onClick={() => onExpandChart(chart)}
                className="rounded-2xl border border-[#e6e0d5] hover:border-[#c3ab82] bg-white p-4 sm:p-5 flex flex-col gap-3 transition-all cursor-pointer print-break-inside-avoid"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                      {chart.meta.shortTitle}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#1a1815] truncate">
                      {chart.meta.title}
                    </h3>
                  </div>
                  <span className="shrink-0 text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#faf8f4] border border-[#e6e0d5] text-[#58524a]">
                    {RASHIS[chart.lagnaRashi].short}
                  </span>
                </div>
                <div className="w-full max-w-[360px] mx-auto">
                  <KundliChart
                    chart={chart}
                    style={chartStyle === 'wheel' ? 'north' : chartStyle}
                    colorMode={colorMode}
                    compact
                  />
                </div>
                <p className="text-[11.5px] leading-relaxed text-[#6b645a] mt-auto">
                  {chart.meta.signification}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ---------- SHODASHVARGA SUMMARY TABLE + VIMSHOPAKA ---------- */}
      {sub === 'matrix' && (
        <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#efeae1]">
            <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
              Shodashvarga Sign Matrix &amp; Vimshopaka Bala
            </h3>
            <p className="text-xs text-[#827b71]">
              Every planet&apos;s zodiac sign across all 16 Parashari divisional charts with Shadvarga (6) and Shodashvarga (16) Vimshopaka scores out of 20.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-[11.5px] min-w-[980px] tabular-nums">
              <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                <tr>
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-[#faf8f4]">Body</th>
                  {SHODASHVARGA_IDS.map((id) => (
                    <th key={id} className="py-2.5 px-1.5 font-semibold">{id}</th>
                  ))}
                  <th className="py-2.5 px-2.5 font-semibold">V-6</th>
                  <th className="py-2.5 px-2.5 font-semibold">V-16</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2eee6]">
                {vargaSummary.map((row) => (
                  <tr key={row.id} className="hover:bg-[#fcfaf6]">
                    <td className="py-2.5 px-3 text-left sticky left-0 bg-white">
                      <div className="flex items-center gap-1.5">
                        <PlanetOrb id={row.id} size={16} mode={colorMode} />
                        <span className="font-semibold text-[#1a1815]">{row.code}</span>
                      </div>
                    </td>
                    {SHODASHVARGA_IDS.map((cid) => (
                      <td key={cid} className="py-2 px-1.5 font-mono text-[#58524a]">
                        {RASHIS[row.signs[cid]].short}
                      </td>
                    ))}
                    <td className="py-2 px-2.5 font-mono font-semibold text-[#58524a] bg-[#faf8f4]">
                      {row.vimshopaka6 > 0 ? row.vimshopaka6 : '—'}
                    </td>
                    <td className="py-2 px-2.5 font-mono font-semibold text-[#7c5d29] bg-[#f5efe4]/70">
                      {row.vimshopaka16 > 0 ? row.vimshopaka16 : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------- BHAVA CHALIT TABLE ---------- */}
      {sub === 'chalit' && (
        <div className="space-y-4">
          {bhavaChalit.shiftedSummary.length > 0 && (
            <div className="rounded-xl border border-[#e2d4b8] bg-[#f5efe4] px-4 py-3 text-xs text-[#6b4f22]">
              <strong>Shifted Planets (Rashi → Bhava Chalit):</strong>{' '}
              {bhavaChalit.shiftedSummary
                .map((s) => `${PLANET_META[s.id].name} (H${s.rashiHouse} → H${s.bhavaHouse})`)
                .join(' · ')}
            </div>
          )}
          <div className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                Bhava Chalit Table (Start · Midpoint · End)
              </h3>
              <p className="text-xs text-[#827b71]">
                Equal/Sripati degree-based houses centered on the exact Lagna degree ({report.lagna.dms}).
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px] tabular-nums">
                <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                  <tr>
                    <th className="py-2.5 px-4">House</th>
                    <th className="py-2.5 px-3">Bhava Start</th>
                    <th className="py-2.5 px-3">Bhava Madhya (Mid)</th>
                    <th className="py-2.5 px-3">Bhava End</th>
                    <th className="py-2.5 px-4">Planets in Bhava</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eee6]">
                  {bhavaChalit.rows.map((r) => (
                    <tr key={r.house}>
                      <td className="py-2.5 px-4 font-semibold text-[#1a1815]">House {r.house}</td>
                      <td className="py-2.5 px-3 font-mono text-[#58524a]">{r.startLabel}</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-[#1a1815]">{r.midLabel}</td>
                      <td className="py-2.5 px-3 font-mono text-[#58524a]">{r.endLabel}</td>
                      <td className="py-2.5 px-4 text-[#58524a]">
                        {r.occupants.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {r.occupants.map((pid) => {
                              const moved = r.shiftedPlanets.find((s) => s.id === pid);
                              return (
                                <span key={pid} className="inline-flex items-center gap-1 rounded-full bg-[#faf8f4] border border-[#e6e0d5] px-2 py-0.5 text-[11px]">
                                  <PlanetOrb id={pid} size={12} mode={colorMode} />
                                  {PLANET_META[pid].code}
                                  {moved && <span className="text-[9.5px] text-[#a67f43]">(from H{moved.fromHouse})</span>}
                                </span>
                              );
                            })}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------- JAIMINI (KARAKAMSA, SWAMSA & ARUDHA) ---------- */}
      {sub === 'jaimini' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[karakamsaChart, swamsaChart].map((c) => (
              <div key={c.meta.shortTitle} className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
                <div>
                  <p className="text-[10.5px] uppercase tracking-[0.14em] font-semibold text-[#a67f43]">
                    {c.meta.shortTitle} · {RASHIS[c.lagnaRashi].english} Lagna
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#1a1815]">{c.meta.title}</h3>
                  <p className="text-[11px] text-[#827b71]">{c.meta.signification}</p>
                </div>
                <div className="max-w-[380px] mx-auto">
                  <KundliChart chart={c} style={chartStyle === 'wheel' ? 'north' : chartStyle} colorMode={colorMode} compact />
                </div>
              </div>
            ))}
          </div>

          <section className="space-y-3">
            <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
              Arudha Padas (A1 / AL through A12 / UL)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {jaimini.arudhaPadas.map((a) => (
                <div key={a.code} className="rounded-xl border border-[#e6e0d5] bg-white p-3.5 space-y-0.5">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#a67f43]">{a.label}</p>
                  <p className="font-serif text-lg font-semibold text-[#1a1815]">{RASHIS[a.rashiIndex].english}</p>
                  <p className="text-[11px] text-[#827b71]">Lord: {a.lord} (in H{a.lordHouse})</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------- UPAGRAHAS ---------- */}
      {sub === 'upagrahas' && (
        <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#efeae1]">
            <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
              Upagrahas (Non-Luminous Sub-Planets)
            </h3>
            <p className="text-xs text-[#827b71]">
              Classical solar-derived Upagrahas (Dhuma, Vyatipata, Paridhi, Indrachapa, Upaketu) plus Gulika and Mandi.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[600px] tabular-nums">
              <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                <tr>
                  <th className="py-2.5 px-4">Upagraha</th>
                  <th className="py-2.5 px-3">Rashi</th>
                  <th className="py-2.5 px-3">Degree</th>
                  <th className="py-2.5 px-3">House</th>
                  <th className="py-2.5 px-4">Classical Theme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2eee6]">
                {upagrahas.map((u) => (
                  <tr key={u.name}>
                    <td className="py-2.5 px-4 font-semibold text-[#1a1815]">
                      {u.name} <span className="font-normal text-[#827b71]">({u.sanskrit})</span>
                    </td>
                    <td className="py-2.5 px-3 text-[#58524a]">{RASHIS[u.rashiIndex].english}</td>
                    <td className="py-2.5 px-3 font-mono text-[#1a1815]">{u.dmsShort}</td>
                    <td className="py-2.5 px-3 font-mono">H{u.house}</td>
                    <td className="py-2.5 px-4 text-[#58524a]">{u.nature}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------- SARVATOBHADRA CHAKRA (9 × 9) ---------- */}
      {sub === 'sbc' && (
        <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
              Sarvatobhadra Chakra (9×9 Grid)
            </h3>
            <p className="text-xs text-[#827b71]">
              All 28 Nakshatras (including Abhijit), 12 Rashis, Tithi groups, Varas, and Sanskrit vowel corners. Highlighted cell marks your birth Moon Nakshatra (<strong>{report.panchang.nakshatra.name}</strong>).
            </p>
          </div>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-9 gap-1 min-w-[560px] max-w-[740px] mx-auto">
              {sbcGrid.flat().map((cell) => {
                const bg = cell.isNatalMoon
                  ? 'bg-[#1a1815] text-[#f5efe4] border-[#1a1815] font-semibold'
                  : cell.kind === 'nakshatra'
                    ? 'bg-[#faf8f4] text-[#1a1815] border-[#e2d9c9]'
                    : cell.kind === 'rashi'
                      ? 'bg-[#f5efe4] text-[#7c5d29] border-[#e0cfa9] font-medium'
                      : cell.kind === 'corner'
                        ? 'bg-[#efe8da] text-[#6b4f22] border-[#d6c49f] font-semibold'
                        : cell.kind === 'vara' || cell.kind === 'tithi'
                          ? 'bg-white text-[#58524a] border-[#ece6da]'
                          : 'bg-[#fcfbf8] text-[#a8a095] border-[#f2eee6]';
                return (
                  <div
                    key={`${cell.row}-${cell.col}`}
                    className={`h-11 rounded-md border flex items-center justify-center px-0.5 text-center text-[9.5px] leading-tight ${bg}`}
                  >
                    {cell.label || '·'}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
