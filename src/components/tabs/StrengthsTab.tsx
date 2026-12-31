'use client';

import React, { useState } from 'react';
import { PLANET_META, RASHIS, SEVEN_GRAHAS } from '@/lib/celestial-data';
import {
  BhavabalaRow,
  MaitriRelation,
  PanchadhaMaitriTable,
  PrastharaTable,
  ShadbalaRow,
  WesternAspect,
} from '@/lib/vedic-extensions';
import { ColorMode, KundliReport, SevenGrahaId } from '@/lib/types';
import { PlanetOrb } from '../PlanetOrb';

type SubTab = 'ashtakavarga' | 'shadbala' | 'maitri' | 'aspects' | 'yogas';

function relClass(rel: string | MaitriRelation): string {
  if (rel === 'Great Friend') return 'bg-emerald-100/70 text-emerald-900';
  if (rel === 'Friend') return 'bg-emerald-50 text-emerald-800';
  if (rel === 'Great Enemy') return 'bg-rose-100/70 text-rose-900';
  if (rel === 'Enemy') return 'bg-rose-50 text-rose-800';
  if (rel === 'Self') return 'bg-[#f5efe4] text-[#827b71]';
  return 'text-[#58524a]';
}

export function StrengthsTab({
  report,
  colorMode,
  shadbala,
  bhavabala,
  maitri,
  prasthara,
  aspects,
}: {
  report: KundliReport;
  colorMode: ColorMode;
  shadbala: ShadbalaRow[];
  bhavabala: BhavabalaRow[];
  maitri: PanchadhaMaitriTable;
  prasthara: Record<SevenGrahaId, PrastharaTable>;
  aspects: { planetAspects: WesternAspect[]; cuspAspects: WesternAspect[] };
}) {
  const [sub, setSub] = useState<SubTab>('ashtakavarga');
  const [selectedPrasthara, setSelectedPrasthara] = useState<SevenGrahaId>('Sun');
  const [maitriMode, setMaitriMode] = useState<'compound' | 'natural' | 'temporary'>('compound');
  const maxSav = Math.max(...report.ashtakavarga.savByHouse, 35);
  const maxBhava = Math.max(...bhavabala.map((b) => b.totalRupas), 10);

  const subTabs: Array<{ id: SubTab; label: string }> = [
    { id: 'ashtakavarga', label: 'Ashtakavarga & Prasthara' },
    { id: 'shadbala', label: 'Shadbala & Bhavabala' },
    { id: 'maitri', label: 'Friendship (Maitri)' },
    { id: 'aspects', label: 'Western Aspects' },
    { id: 'yogas', label: 'Houses & Yogas' },
  ];

  const activePrasthara = prasthara[selectedPrasthara];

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

      {/* ---------- ASHTAKAVARGA + PRASTHARA ---------- */}
      {sub === 'ashtakavarga' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                  Sarvashtakavarga (SAV) Strength
                </h2>
                <p className="text-xs text-[#827b71]">
                  30+ bindus = strong house · ~28 average · under 25 = focus area during transits.
                </p>
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-[#f5efe4] text-[#7c5d29] border border-[#e2d4b8]">
                Total: {report.ashtakavarga.totalBindus} Bindus
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-4 items-end h-52">
              {report.ashtakavarga.savByHouse.map((val, idx) => {
                const house = idx + 1;
                const rashi = RASHIS[(report.lagna.rashi + idx) % 12];
                const pct = Math.max(12, Math.round((val / maxSav) * 100));
                const barColor = val >= 30 ? '#6A8F6B' : val >= 25 ? '#C5A572' : '#C47D6A';
                return (
                  <div key={house} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] font-mono font-semibold text-[#1a1815] tabular-nums">{val}</span>
                    <div className="w-full max-w-[34px] rounded-t-lg" style={{ height: `${pct}%`, backgroundColor: barColor }} />
                    <div className="text-center leading-tight">
                      <span className="block text-[10px] font-semibold text-[#58524a]">H{house}</span>
                      <span className="block text-[9.5px] text-[#827b71]">{rashi.short}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                Bhinnashtakavarga (BAV) Matrix
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs min-w-[700px] tabular-nums">
                <thead className="bg-[#faf8f4] border-b border-[#ece6da] text-[#827b71]">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Planet</th>
                    {RASHIS.map((r) => <th key={r.index} className="py-2.5 px-2">{r.short}</th>)}
                    <th className="py-2.5 px-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eee6]">
                  {SEVEN_GRAHAS.map((g) => (
                    <tr key={g}>
                      <td className="py-2 px-4 text-left">
                        <div className="flex items-center gap-2">
                          <PlanetOrb id={g} size={16} mode={colorMode} />
                          <span className="font-medium text-[#1a1815]">{g}</span>
                        </div>
                      </td>
                      {report.ashtakavarga.bav[g].map((s, idx) => (
                        <td key={idx} className={`py-2 px-2 font-mono ${s >= 5 ? 'font-bold text-emerald-800 bg-emerald-50/40' : s <= 2 ? 'text-rose-700 bg-rose-50/30' : 'text-[#58524a]'}`}>{s}</td>
                      ))}
                      <td className="py-2 px-3 font-mono font-semibold bg-[#faf8f4]">{report.ashtakavarga.bavTotals[g]}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#f5efe4] font-semibold">
                    <td className="py-2.5 px-4 text-left">SAV Total</td>
                    {report.ashtakavarga.sav.map((t, i) => <td key={i} className="py-2.5 px-2 font-mono">{t}</td>)}
                    <td className="py-2.5 px-3 font-mono">{report.ashtakavarga.totalBindus}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Prastharashtakavarga */}
          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  Prastharashtakavarga Breakdown
                </h3>
                <p className="text-xs text-[#827b71]">
                  Exact 8-source contributor grid showing where each bindu (1) originates.
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {SEVEN_GRAHAS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedPrasthara(g)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                      selectedPrasthara === g ? 'bg-[#1a1815] text-white' : 'bg-[#faf8f4] text-[#58524a] hover:bg-[#f5efe4]'
                    }`}
                  >
                    {PLANET_META[g].code}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs min-w-[680px] tabular-nums">
                <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                  <tr>
                    <th className="py-2 px-4 text-left">Contributor → {selectedPrasthara}</th>
                    {RASHIS.map((r) => <th key={r.index} className="py-2 px-1.5">{r.short}</th>)}
                    <th className="py-2 px-3">Sum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eee6]">
                  {activePrasthara.rows.map((row) => (
                    <tr key={row.contributor}>
                      <td className="py-2 px-4 text-left font-medium text-[#1a1815]">{row.contributor}</td>
                      {row.bindus.map((b, i) => (
                        <td key={i} className={`py-2 px-1.5 font-mono ${b === 1 ? 'text-emerald-800 font-bold bg-emerald-50/40' : 'text-[#c2b9aa]'}`}>{b === 1 ? '1' : '·'}</td>
                      ))}
                      <td className="py-2 px-3 font-mono font-semibold bg-[#faf8f4]">{row.total}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#f5efe4] font-semibold">
                    <td className="py-2.5 px-4 text-left">Total ({selectedPrasthara})</td>
                    {activePrasthara.totals.map((v, i) => <td key={i} className="py-2.5 px-1.5 font-mono">{v}</td>)}
                    <td className="py-2.5 px-3 font-mono">{activePrasthara.grandTotal}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 7 Chara Karakas */}
          <section className="space-y-3">
            <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
              Jaimini Chara Karakas (7-Planet Scheme)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {report.charaKarakas.map((ck) => (
                <div key={ck.code} className="rounded-xl border border-[#e6e0d5] bg-white p-3.5 flex items-center gap-3">
                  <PlanetOrb id={ck.planet.id} size={26} mode={colorMode} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#a67f43]">{ck.code} · {ck.label}</p>
                    <p className="text-sm font-semibold text-[#1a1815] truncate">{ck.planet.name}</p>
                    <p className="text-[11px] text-[#827b71] tabular-nums">{ck.planet.dmsShort} · {ck.meaning}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------- SHADBALA & BHAVABALA ---------- */}
      {sub === 'shadbala' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                Shadbala (Six-Fold Planetary Strength)
              </h3>
              <p className="text-xs text-[#827b71]">
                Values in Shashtiamsas (60 = 1 Rupa). Ratio ≥ 1.00 meets classical Parashari minimum strength.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs min-w-[780px] tabular-nums">
                <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Planet</th>
                    <th className="py-2.5 px-2">Sthana</th>
                    <th className="py-2.5 px-2">Dig</th>
                    <th className="py-2.5 px-2">Kala</th>
                    <th className="py-2.5 px-2">Cheshta</th>
                    <th className="py-2.5 px-2">Naisargika</th>
                    <th className="py-2.5 px-2">Drik</th>
                    <th className="py-2.5 px-3">Rupas</th>
                    <th className="py-2.5 px-3">Req.</th>
                    <th className="py-2.5 px-3">Ratio</th>
                    <th className="py-2.5 px-3">Rank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2eee6]">
                  {shadbala.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 px-4 text-left">
                        <div className="flex items-center gap-2">
                          <PlanetOrb id={r.id} size={18} mode={colorMode} />
                          <span className="font-semibold text-[#1a1815]">{r.id}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[#58524a]">{r.sthanaBala}</td>
                      <td className="py-2.5 px-2 font-mono text-[#58524a]">{r.digBala}</td>
                      <td className="py-2.5 px-2 font-mono text-[#58524a]">{r.kalaBala}</td>
                      <td className="py-2.5 px-2 font-mono text-[#58524a]">{r.cheshtaBala}</td>
                      <td className="py-2.5 px-2 font-mono text-[#58524a]">{r.naisargikaBala}</td>
                      <td className="py-2.5 px-2 font-mono text-[#58524a]">{r.drikBala}</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#1a1815] bg-[#faf8f4]">{r.totalRupas}</td>
                      <td className="py-2.5 px-3 font-mono text-[#827b71]">{r.requiredRupas}</td>
                      <td className={`py-2.5 px-3 font-mono font-semibold ${r.ratio >= 1 ? 'text-emerald-700' : 'text-amber-700'}`}>{r.ratio.toFixed(2)}×</td>
                      <td className="py-2.5 px-3 font-mono text-[#7c5d29]">#{r.rank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 sm:p-6 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
              Bhavabala (12-House Strength in Rupas)
            </h3>
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-3 items-end h-48">
              {bhavabala.map((b) => {
                const pct = Math.max(12, Math.round((b.totalRupas / maxBhava) * 100));
                return (
                  <div key={b.house} className="flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[10px] font-mono font-semibold text-[#1a1815] tabular-nums">{b.totalRupas.toFixed(1)}</span>
                    <div
                      className="w-full max-w-[32px] rounded-t-lg"
                      style={{
                        height: `${pct}%`,
                        backgroundColor: b.strengthLabel === 'Strong' ? '#6A8F6B' : '#BFA374',
                      }}
                    />
                    <span className="text-[10px] font-semibold text-[#58524a]">H{b.house}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ---------- PANCHADHA MAITRI ---------- */}
      {sub === 'maitri' && (
        <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-[#efeae1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                Planetary Friendship Table (Maitri)
              </h3>
              <p className="text-xs text-[#827b71]">
                Switch between Natural (Naisargika), Temporary (Tatkalika), and 5-fold Compound (Panchadha).
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#e6e0d5] bg-[#faf8f4] p-0.5 self-start">
              {(['compound', 'natural', 'temporary'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMaitriMode(m)}
                  className={`px-2.5 py-1 text-xs rounded-md capitalize cursor-pointer ${
                    maitriMode === m ? 'bg-[#1a1815] text-white' : 'text-[#58524a]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-[11px] min-w-[660px]">
              <thead className="bg-[#faf8f4] text-[#827b71] border-b border-[#ece6da]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Planet ↓ / Target →</th>
                  {SEVEN_GRAHAS.map((g) => <th key={g} className="py-2.5 px-2">{PLANET_META[g].code}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2eee6]">
                {SEVEN_GRAHAS.map((a) => (
                  <tr key={a}>
                    <td className="py-2.5 px-4 text-left font-semibold text-[#1a1815]">{a}</td>
                    {SEVEN_GRAHAS.map((b) => {
                      const val = maitri[maitriMode][a][b];
                      return (
                        <td key={b} className={`py-2.5 px-1.5 font-medium ${relClass(val)}`}>
                          {val === 'Great Friend' ? 'G. Friend' : val === 'Great Enemy' ? 'G. Enemy' : val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ---------- WESTERN ORB-BASED ASPECTS ---------- */}
      {sub === 'aspects' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                Planet-to-Planet Aspects ({aspects.planetAspects.length})
              </h3>
              <p className="text-xs text-[#827b71]">Conjunction (0°), Sextile (60°), Square (90°), Trine (120°), Opposition (180°).</p>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-[#f2eee6] text-xs">
              {aspects.planetAspects.map((a, i) => (
                <div key={i} className="px-5 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-medium text-[#1a1815]">{a.bodyA} — {a.bodyB}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-medium ${a.nature === 'Harmonious' ? 'bg-emerald-50 text-emerald-800' : a.nature === 'Dynamic' ? 'bg-amber-50 text-amber-800' : 'bg-[#f5efe4] text-[#7c5d29]'}`}>
                    {a.aspectName} ({a.angle}°)
                  </span>
                  <span className="font-mono text-[#827b71] tabular-nums">orb {a.orb.toFixed(2)}°</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#efeae1]">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                Aspects on KP / Bhava Cusps ({aspects.cuspAspects.length})
              </h3>
              <p className="text-xs text-[#827b71]">Tight orb (≤ 4°) hits against Placidus house cusps.</p>
            </div>
            <div className="max-h-96 overflow-y-auto divide-y divide-[#f2eee6] text-xs">
              {aspects.cuspAspects.map((a, i) => (
                <div key={i} className="px-5 py-2.5 flex items-center justify-between gap-2">
                  <span className="font-medium text-[#1a1815]">{a.bodyA} → {a.bodyB}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-[#faf8f4] border border-[#e6e0d5] text-[#58524a]">
                    {a.aspectName}
                  </span>
                  <span className="font-mono text-[#827b71] tabular-nums">orb {a.orb.toFixed(2)}°</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ---------- HOUSES & YOGAS (existing intact!) ---------- */}
      {sub === 'yogas' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Kuja / Manglik Check</h3>
                <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${report.manglik.isManglik ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}`}>
                  {report.manglik.isManglik ? `Present (${report.manglik.severity})` : 'Not Present'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#58524a]">{report.manglik.note}</p>
            </div>
            <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Kaal Sarp Axis Check</h3>
                <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${report.kaalSarp.present ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200'}`}>
                  {report.kaalSarp.present ? report.kaalSarp.type : 'None'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#58524a]">{report.kaalSarp.note}</p>
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
              Detected Classical Yogas ({report.yogas.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.yogas.map((y) => (
                <div key={y.id} className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                        {y.category} · {y.cancelled ? 'Cancelled (Bhanga)' : y.strength}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                        {y.name}
                        {y.sanskrit && <span className="ml-1.5 text-xs font-sans font-normal text-[#827b71]">{y.sanskrit}</span>}
                      </h3>
                    </div>
                    <div className="flex -space-x-1 shrink-0">
                      {y.planets.map((pid) => <PlanetOrb key={pid} id={pid} size={22} mode={colorMode} />)}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#58524a]">{y.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
              The 12 Bhavas (Houses &amp; Aspects)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {report.houses.map((h) => (
                <div key={h.house} className="rounded-2xl border border-[#e6e0d5] bg-white p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                        House {h.house} ({h.label}) · {h.bhavaType}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                        {h.rashi.english} <span className="text-sm font-normal text-[#827b71]">({h.rashi.sanskrit})</span>
                      </h3>
                    </div>
                    <span className="shrink-0 whitespace-nowrap text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#faf8f4] border border-[#e6e0d5] text-[#58524a] tabular-nums">
                      {h.savBindus} pts
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#1a1815]">{h.signification}</p>
                    <p className="text-[11px] text-[#58524a]">{h.people} <span className="text-[#a8a095] mx-0.5">·</span> {h.body}</p>
                  </div>
                  <div className="text-[11px] text-[#6b645a] pt-1 border-t border-[#f2eee6] space-y-1">
                    <p>Lord: <strong className="text-[#1a1815]">{h.lord}</strong> (in House {h.lordHouse})</p>
                    <p>Occupants: {h.occupants.length ? h.occupants.join(', ') : 'Empty'}</p>
                    <p className="truncate">Aspects: {h.aspectingPlanets.length ? h.aspectingPlanets.map((id) => PLANET_META[id].code).join(', ') : '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
