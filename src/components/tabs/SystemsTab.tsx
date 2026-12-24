'use client';

import React, { useMemo, useState } from 'react';
import { calculateKundli } from '@/lib/astro-engine';
import {
  computeKpSystem,
  computeKundaliMilan,
  computeLalKitab,
  kpHoraryNumberToLongitude,
} from '@/lib/systems-engines';
import { loadSavedCharts } from '@/lib/saved-charts';
import { BirthInput, ColorMode, KundliReport } from '@/lib/types';
import { PlanetOrb } from '../PlanetOrb';
import { CelestialGuide } from '../CelestialGuide';

type SubTab = 'kp' | 'lalkitab' | 'milan' | 'palette';

export function SystemsTab({
  report,
  colorMode,
}: {
  report: KundliReport;
  colorMode: ColorMode;
}) {
  const [sub, setSub] = useState<SubTab>('kp');
  const [horaryNum, setHoraryNum] = useState<number>(108);
  const [lkAge, setLkAge] = useState<number>(28);

  // Kundali Milan partner inputs
  const [partnerName, setPartnerName] = useState('Partner');
  const [partnerDob, setPartnerDob] = useState('1997-11-22');
  const [partnerTime, setPartnerTime] = useState('14:15:00');
  const [partnerLat, setPartnerLat] = useState(String(report.input.latitude));
  const [partnerLon, setPartnerLon] = useState(String(report.input.longitude));

  const kp = useMemo(() => computeKpSystem(report), [report]);
  const horary = useMemo(() => kpHoraryNumberToLongitude(horaryNum), [horaryNum]);
  const lalKitab = useMemo(() => computeLalKitab(report, lkAge), [report, lkAge]);
  const savedList = useMemo(() => loadSavedCharts(), []);

  const milanResult = useMemo(() => {
    const lat = Number.parseFloat(partnerLat);
    const lon = Number.parseFloat(partnerLon);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(partnerDob) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      return null;
    }
    const partnerInput: BirthInput = {
      name: partnerName.trim() || 'Partner',
      dob: partnerDob,
      time: partnerTime || '12:00:00',
      place: 'Partner Location',
      latitude: Math.max(-66, Math.min(66, lat)),
      longitude: Math.max(-180, Math.min(180, lon)),
      timezone: report.input.timezone,
      ayanamsa: report.input.ayanamsa,
      nodeMode: report.input.nodeMode,
      includeOuter: false,
    };
    try {
      const partnerReport = calculateKundli(partnerInput);
      return computeKundaliMilan(report, partnerReport);
    } catch {
      return null;
    }
  }, [report, partnerName, partnerDob, partnerTime, partnerLat, partnerLon]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 print-hide">
        {([
          { id: 'kp', label: 'KP System' },
          { id: 'lalkitab', label: 'Lal Kitab' },
          { id: 'milan', label: 'Kundali Milan (36 pts)' },
          { id: 'palette', label: 'Colors & Stars' },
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

      {/* ---------- KP SYSTEM ---------- */}
      {sub === 'kp' && (
        <div className="space-y-5">
          {/* Ruling Planets */}
          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
            <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
              Ruling Planets (RP) at Birth
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
              {kp.rulingPlanets.map((rp) => (
                <div key={rp.role} className="rounded-xl bg-[#faf8f4] border border-[#eee8dc] p-3 flex items-center gap-2">
                  <PlanetOrb id={rp.planet} size={18} mode={colorMode} />
                  <div className="min-w-0">
                    <span className="block text-[10px] text-[#827b71] truncate">{rp.role}</span>
                    <span className="font-semibold text-[#1a1815]">{rp.planet}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 12 Placidus Cusps */}
          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                KP Placidus Cusps &amp; Sub-Lords
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[680px] tabular-nums">
                <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                  <tr>
                    <th className="py-2.5 px-4">Cusp</th>
                    <th className="py-2.5 px-3">Rashi · Degree</th>
                    <th className="py-2.5 px-3">Sign Lord</th>
                    <th className="py-2.5 px-3">Star Lord</th>
                    <th className="py-2.5 px-3">Sub Lord</th>
                    <th className="py-2.5 px-4">Sub-Sub</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eee6]">
                  {kp.cusps.map((c) => (
                    <tr key={c.house}>
                      <td className="py-2 px-4 font-semibold text-[#1a1815]">Cusp {c.house}</td>
                      <td className="py-2 px-3 font-mono text-[#58524a]">{c.rashi} {c.dms}</td>
                      <td className="py-2 px-3">{c.signLord}</td>
                      <td className="py-2 px-3">{c.starLord}</td>
                      <td className="py-2 px-3 font-semibold text-[#7c5d29]">{c.subLord}</td>
                      <td className="py-2 px-4 text-[#827b71]">{c.subSubLord}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Planet Significators */}
          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                KP Planet Significators (4-Level)
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[640px] tabular-nums">
                <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                  <tr>
                    <th className="py-2 px-4">Planet</th>
                    <th className="py-2 px-3">House</th>
                    <th className="py-2 px-3">Star / Sub / SS</th>
                    <th className="py-2 px-4">Signified Houses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eee6]">
                  {kp.planets.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 px-4 font-semibold text-[#1a1815]">{p.id}</td>
                      <td className="py-2 px-3 font-mono">H{p.house}</td>
                      <td className="py-2 px-3 text-[#58524a]">{p.starLord} / <strong className="text-[#7c5d29]">{p.subLord}</strong> / {p.subSubLord}</td>
                      <td className="py-2 px-4 font-mono text-[#1a1815]">{p.signifiedHouses.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Interactive KP Horary 1–249 */}
          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">KP Horary Number (1–249)</h3>
              <p className="text-xs text-[#58524a] tabular-nums">
                #{horary.number} → <strong>{horary.rashi} {horary.dms}</strong> · Sign {horary.hierarchy.signLord} · Star {horary.hierarchy.starLord} · Sub <strong className="text-[#7c5d29]">{horary.hierarchy.subLord}</strong> · SS {horary.hierarchy.subSubLord}
              </p>
            </div>
            <input
              type="number"
              min={1}
              max={249}
              value={horaryNum}
              onChange={(e) => setHoraryNum(Number.parseInt(e.target.value, 10) || 1)}
              className="w-24 rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 text-sm font-mono tabular-nums"
            />
          </div>
        </div>
      )}

      {/* ---------- LAL KITAB ---------- */}
      {sub === 'lalkitab' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                Lal Kitab (Teva, Debts &amp; Annual Varshaphal)
              </h2>
              <p className="text-xs text-[#827b71]">Fixed-house (Aries = House 1) layout, karmic Rin flags, and 35-year Dasha cycle.</p>
            </div>
            <label className="text-xs text-[#58524a] flex items-center gap-2">
              <span>Running Age:</span>
              <input
                type="number"
                min={1}
                max={120}
                value={lkAge}
                onChange={(e) => setLkAge(Number.parseInt(e.target.value, 10) || 1)}
                className="w-20 rounded-lg border border-[#e0d9cc] bg-white px-2.5 py-1.5 text-xs tabular-nums"
              />
            </label>
          </div>

          {/* Karmic Debts (Rin) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lalKitab.debts.map((d) => (
              <div key={d.name} className={`rounded-xl border p-4 space-y-1 ${d.present ? 'border-amber-200 bg-amber-50/40' : 'border-[#e6e0d5] bg-white'}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1a1815]">{d.name}</p>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${d.present ? 'bg-amber-100 text-amber-900' : 'bg-emerald-50 text-emerald-800'}`}>
                    {d.present ? 'Indicated' : 'Clear'}
                  </span>
                </div>
                <p className="text-[11px] text-[#58524a]">{d.reason}</p>
              </div>
            ))}
          </div>

          {/* Annual House Rotation Table */}
          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                Lal Kitab Varshaphal Mapping (Age {lkAge})
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 p-4 text-xs">
              {lalKitab.varshaphalHouses.map((v) => (
                <div key={v.natalHouse} className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                  <p className="text-[10px] text-[#827b71]">Natal H{v.natalHouse} → Yr H{v.annualHouse}</p>
                  <p className="font-semibold text-[#1a1815] mt-0.5">
                    {v.planets.length ? v.planets.join(', ') : 'Empty'}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 35-Year Lal Kitab Dasha */}
          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2.5">
            <h3 className="font-serif text-xl font-semibold text-[#1a1815]">35-Year Lal Kitab Dasha</h3>
            <div className="flex flex-wrap gap-2 text-xs tabular-nums">
              {lalKitab.dashaSequence.map((d, i) => (
                <span
                  key={i}
                  className={`rounded-full border px-3 py-1 ${
                    lkAge >= d.ageStart && lkAge < d.ageEnd
                      ? 'bg-[#1a1815] text-[#f5efe4] border-[#1a1815]'
                      : 'bg-[#faf8f4] text-[#58524a] border-[#e6e0d5]'
                  }`}
                >
                  {d.lord} · Age {d.ageStart}–{d.ageEnd}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------- KUNDALI MILAN (36-POINT ASHTAKOOT) ---------- */}
      {sub === 'milan' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  Kundali Milan (36-Point Ashtakoot Guna Milan)
                </h2>
                <p className="text-xs text-[#827b71]">
                  Comparing <strong>{report.input.name}</strong> ({report.moonRashi.english} / {report.panchang.nakshatra.name}) against a second birth chart.
                </p>
              </div>
              {savedList.length > 0 && (
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const entry = savedList.find((c) => c.id === e.target.value);
                    if (!entry) return;
                    setPartnerName(entry.input.name);
                    setPartnerDob(entry.input.dob);
                    setPartnerTime(entry.input.time);
                    setPartnerLat(String(entry.input.latitude));
                    setPartnerLon(String(entry.input.longitude));
                  }}
                  className="rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-2.5 py-1.5 text-xs"
                >
                  <option value="">Pick saved chart…</option>
                  {savedList.map((s) => (
                    <option key={s.id} value={s.id}>{s.label} ({s.input.dob})</option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <input value={partnerName} onChange={(e) => setPartnerName(e.target.value)} placeholder="Partner Name" className="rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2" />
              <input type="date" value={partnerDob} onChange={(e) => setPartnerDob(e.target.value)} className="rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 tabular-nums" />
              <input type="time" step="1" value={partnerTime} onChange={(e) => setPartnerTime(e.target.value)} className="rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 tabular-nums" />
              <input type="number" step="0.01" value={partnerLat} onChange={(e) => setPartnerLat(e.target.value)} placeholder="Latitude" className="rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 tabular-nums" />
              <input type="number" step="0.01" value={partnerLon} onChange={(e) => setPartnerLon(e.target.value)} placeholder="Longitude" className="rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 tabular-nums" />
            </div>
          </div>

          {milanResult && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#e2d4b8] bg-[#f5efe4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#8c6730]">Ashtakoot Total</p>
                  <p className="font-serif text-3xl font-semibold text-[#1a1815] tabular-nums">
                    {milanResult.totalObtained} / {milanResult.totalMax} — {milanResult.verdict}
                  </p>
                </div>
                <p className="text-xs text-[#6b4f22] max-w-md">{milanResult.manglikMatch}</p>
              </div>

              <div className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                    <tr>
                      <th className="py-2.5 px-4">Koota</th>
                      <th className="py-2.5 px-3">Obtained</th>
                      <th className="py-2.5 px-3">Max</th>
                      <th className="py-2.5 px-4">Area</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2eee6]">
                    {milanResult.kootas.map((k) => (
                      <tr key={k.name}>
                        <td className="py-2.5 px-4 font-semibold text-[#1a1815]">{k.name}</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#7c5d29]">{k.obtained}</td>
                        <td className="py-2.5 px-3 font-mono text-[#827b71]">{k.maximum}</td>
                        <td className="py-2.5 px-4 text-[#58524a]">{k.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------- COLORS & STARS ---------- */}
      {sub === 'palette' && <CelestialGuide report={report} />}
    </div>
  );
}
