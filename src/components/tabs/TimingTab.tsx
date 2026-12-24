'use client';

import React, { useMemo, useState } from 'react';
import { RASHIS } from '@/lib/celestial-data';
import {
  computeSadeSatiTimeline,
  computeTransitReport,
  computeVarshaphal,
} from '@/lib/timing-engines';
import { ChartStyle, ColorMode, KundliReport } from '@/lib/types';
import { KundliChart } from '../KundliChart';
import { PlanetOrb } from '../PlanetOrb';

type SubTab = 'transit' | 'sadesati' | 'varshaphal';

export function TimingTab({
  report,
  chartStyle,
  colorMode,
  nowMs,
}: {
  report: KundliReport;
  chartStyle: ChartStyle;
  colorMode: ColorMode;
  nowMs: number | null;
}) {
  const birthYear = Number.parseInt(report.input.dob.slice(0, 4), 10) || 2000;
  const defaultYear = nowMs ? new Date(nowMs).getUTCFullYear() : birthYear + 25;
  const defaultDateStr = nowMs
    ? new Date(nowMs).toISOString().slice(0, 10)
    : `${defaultYear}-01-01`;

  const [sub, setSub] = useState<SubTab>('transit');
  const [transitDate, setTransitDate] = useState<string>(defaultDateStr);
  const [varshaYear, setVarshaYear] = useState<number>(defaultYear);

  const transit = useMemo(
    () => computeTransitReport(report, transitDate),
    [report, transitDate],
  );
  const sadeSati = useMemo(
    () => computeSadeSatiTimeline(report, birthYear),
    [report, birthYear],
  );
  const varshaphal = useMemo(
    () => computeVarshaphal(report, varshaYear),
    [report, varshaYear],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 print-hide">
        {([
          { id: 'transit', label: 'Transit (Gochara)' },
          { id: 'sadesati', label: 'Shani Sade Sati & Dhaiya' },
          { id: 'varshaphal', label: 'Varshaphal (Annual)' },
        ] as Array<{ id: SubTab; label: string }>).map((t) => (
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

      {/* ---------- TRANSIT (GOCHARA) ---------- */}
      {sub === 'transit' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                Planetary Transits (Gochara)
              </h2>
              <p className="text-xs text-[#827b71]">
                Overlay against your natal {RASHIS[report.lagna.rashi].english} Lagna &amp; {report.moonRashi.english} Moon.
                {transit.doubleTransitHouses.length > 0 && (
                  <> Double transit houses (Saturn + Jupiter): <strong>H{transit.doubleTransitHouses.join(', H')}</strong>.</>
                )}
              </p>
            </div>
            <label className="text-xs text-[#58524a] flex items-center gap-2">
              <span>Date:</span>
              <input
                type="date"
                value={transitDate}
                onChange={(e) => e.target.value && setTransitDate(e.target.value)}
                className="rounded-lg border border-[#e0d9cc] bg-white px-2.5 py-1.5 text-xs tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 rounded-2xl border border-[#e6e0d5] bg-white p-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43] mb-2">
                Transit Sky · {transit.dateLabel}
              </p>
              <KundliChart
                chart={transit.transitReport.charts.D1}
                style={chartStyle === 'wheel' ? 'north' : chartStyle}
                colorMode={colorMode}
                compact
              />
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[520px] tabular-nums">
                  <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                    <tr>
                      <th className="py-2.5 px-4">Planet</th>
                      <th className="py-2.5 px-3">Transit Sign</th>
                      <th className="py-2.5 px-2.5">From Lagna</th>
                      <th className="py-2.5 px-2.5">From Moon</th>
                      <th className="py-2.5 px-3">Gochara Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2eee6]">
                    {transit.rows.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            <PlanetOrb id={r.id} size={18} mode={colorMode} />
                            <span className="font-semibold text-[#1a1815]">
                              {r.id} {r.isRetrograde && <span className="text-[10px] text-red-700">(R)</span>}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[#58524a]">
                          {r.rashiName} <span className="font-mono text-[#827b71]">{r.dmsShort}</span>
                        </td>
                        <td className="py-2.5 px-2.5 font-mono">H{r.fromLagna}</td>
                        <td className="py-2.5 px-2.5 font-mono">H{r.fromMoon}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium border ${r.favorable ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-[#faf8f4] text-[#6b645a] border-[#e6e0d5]'}`}>
                            {r.favorable ? 'Favorable' : 'Reflective'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------- SHANI SADE SATI & DHAIYA ---------- */}
      {sub === 'sadesati' && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
              Shani Sade Sati &amp; Dhaiya Timeline
            </h2>
            <p className="text-xs text-[#827b71]">
              Exact Saturn transits relative to natal Moon ({report.moonRashi.english}) across 90 years from birth.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sadeSati.map((p, i) => {
              const isActive = nowMs !== null && nowMs >= p.startMs && nowMs <= p.endMs;
              return (
                <div
                  key={`${p.phase}-${i}`}
                  className={`rounded-2xl border p-4 space-y-1.5 ${
                    isActive ? 'border-[#b08d57] bg-[#faf5ec]' : 'border-[#e6e0d5] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1a1815]">
                      {p.phase} · {p.rashi}
                    </p>
                    {isActive && (
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-[#1a1815] text-[#f5efe4]">
                        Active Now
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-[#7c5d29] tabular-nums">
                    {p.startLabel} — {p.endLabel}
                  </p>
                  <p className="text-xs text-[#58524a] leading-relaxed">{p.summary}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- VARSHAPHAL (ANNUAL) ---------- */}
      {sub === 'varshaphal' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                Varshaphal (Tajik Annual Chart · {varshaYear})
              </h2>
              <p className="text-xs text-[#827b71] tabular-nums">
                Solar Return: {varshaphal.solarReturnLocal} · Age {varshaphal.age} · Muntha: <strong>{RASHIS[varshaphal.munthaRashi].english}</strong> (H{varshaphal.munthaHouse}) · Year Lord: <strong>{varshaphal.yearLord}</strong>
              </p>
            </div>
            <label className="text-xs text-[#58524a] flex items-center gap-2">
              <span>Year:</span>
              <input
                type="number"
                min={birthYear}
                max={birthYear + 110}
                value={varshaYear}
                onChange={(e) => {
                  const y = Number.parseInt(e.target.value, 10);
                  if (Number.isFinite(y) && y >= birthYear && y <= birthYear + 110) setVarshaYear(y);
                }}
                className="w-24 rounded-lg border border-[#e0d9cc] bg-white px-2.5 py-1.5 text-xs tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-2xl border border-[#e6e0d5] bg-white p-4">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43] mb-2">
                Varsha Kundli · {RASHIS[varshaphal.annualChart.lagna.rashi].english} Lagna
              </p>
              <KundliChart
                chart={varshaphal.annualChart.charts.D1}
                style={chartStyle === 'wheel' ? 'north' : chartStyle}
                colorMode={colorMode}
                compact
              />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-2xl border border-[#e6e0d5] bg-white p-4 space-y-2.5">
                <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Mudda Dasha (Annual)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] tabular-nums">
                  {varshaphal.muddaDasha.map((m) => (
                    <div key={m.lord} className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] px-2.5 py-2">
                      <span className="font-semibold text-[#1a1815] block">{m.lord} ({m.days}d)</span>
                      <span className="text-[#827b71]">{m.startLabel} – {m.endLabel}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-[#e6e0d5] bg-white p-4 space-y-2.5">
                <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Key Tajik Sahams</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs tabular-nums">
                  {varshaphal.sahams.map((s) => (
                    <div key={s.name} className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                      <span className="text-[10.5px] text-[#827b71] block">{s.name}</span>
                      <span className="font-semibold text-[#1a1815]">{s.sign} {s.degree} (H{s.house})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
