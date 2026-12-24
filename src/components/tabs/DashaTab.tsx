'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { PLANET_META, getPlanetColor } from '@/lib/celestial-data';
import { computeCharaDasha, computeYoginiDasha } from '@/lib/dasha-systems';
import { ColorMode, KundliReport, MahaDasha } from '@/lib/types';
import { PlanetOrb } from '../PlanetOrb';

type SubTab = 'vimshottari' | 'yogini' | 'chara';

export function DashaTab({
  report,
  colorMode,
  liveDashas,
  liveActiveSummary,
  nowMs,
  openMahaIdx,
  setOpenMahaIdx,
  openAntarKey,
  setOpenAntarKey,
}: {
  report: KundliReport;
  colorMode: ColorMode;
  liveDashas: MahaDasha[];
  liveActiveSummary: KundliReport['activeDashaSummary'];
  nowMs: number | null;
  openMahaIdx: number;
  setOpenMahaIdx: (i: number) => void;
  openAntarKey: string | null;
  setOpenAntarKey: (k: string | null) => void;
}) {
  const [sub, setSub] = useState<SubTab>('vimshottari');
  const [openYoginiIdx, setOpenYoginiIdx] = useState<number>(-1);
  const [openCharaIdx, setOpenCharaIdx] = useState<number>(-1);

  const yoginis = useMemo(() => computeYoginiDasha(report), [report]);
  const charas = useMemo(() => computeCharaDasha(report), [report]);
  const isNow = (sIso: string, eIso: string) =>
    nowMs !== null && nowMs >= Date.parse(sIso) && nowMs < Date.parse(eIso);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5 print-hide">
        {([
          { id: 'vimshottari', label: 'Vimshottari (120y)' },
          { id: 'yogini', label: 'Yogini (36y)' },
          { id: 'chara', label: 'Chara (Jaimini)' },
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

      {/* ---------- VIMSHOTTARI ---------- */}
      {sub === 'vimshottari' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                Vimshottari Dasha (120 Years)
              </h2>
              <p className="text-xs text-[#827b71] mt-0.5">{report.birthDashaBalanceText}</p>
            </div>
            {liveActiveSummary && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dfd1b8] bg-[#f5efe4] px-3.5 py-1.5 text-xs font-medium text-[#6b4f22]">
                <span className="w-2 h-2 rounded-full bg-[#a67f43]" />
                <span>
                  Running now: <strong>{liveActiveSummary.maha}</strong> · {liveActiveSummary.antar} · {liveActiveSummary.pratyantar}
                </span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#827b71] font-medium">Life Timeline Span</p>
            <div className="flex w-full h-9 rounded-xl overflow-hidden border border-[#e6e0d5]">
              {liveDashas.map((m, idx) => (
                <button
                  key={m.lord}
                  type="button"
                  onClick={() => setOpenMahaIdx(idx)}
                  style={{
                    width: `${(m.durationYears / 120) * 100}%`,
                    backgroundColor: getPlanetColor(m.lord, colorMode),
                    opacity: openMahaIdx === idx || m.isActive ? 1 : 0.68,
                  }}
                  title={`${m.lord} Mahadasha: ${m.startLabel} – ${m.endLabel}`}
                  className="h-full border-r border-white/50 last:border-r-0 flex items-center justify-center text-[10px] font-bold text-[#1a1815] hover:opacity-100 cursor-pointer"
                >
                  <span className="bg-white/75 rounded px-1 leading-tight">{PLANET_META[m.lord].code}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {liveDashas.map((m, mIdx) => {
              const isOpen = openMahaIdx === mIdx;
              return (
                <div key={m.lord} className={`rounded-2xl border overflow-hidden ${m.isActive ? 'border-[#b08d57] bg-white' : 'border-[#e6e0d5] bg-white'}`}>
                  <button
                    type="button"
                    onClick={() => setOpenMahaIdx(isOpen ? -1 : mIdx)}
                    className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-[#fcfaf6] cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PlanetOrb id={m.lord} size={26} mode={colorMode} className="shrink-0" />
                      <div className="text-left min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-[#1a1815]">{m.lord} Mahadasha</span>
                          {m.isActive && <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#1a1815] text-[#f5efe4]">Active</span>}
                          {m.isBalanceAtBirth && <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#f5efe4] text-[#7c5d29]">Balance</span>}
                        </div>
                        <p className="text-xs text-[#827b71] tabular-nums">{m.startLabel} — {m.endLabel} · {m.durationYears.toFixed(1)} yrs</p>
                      </div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-[#827b71] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden border-t border-[#f0ebe2]"
                      >
                        <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-start gap-2.5 bg-[#faf8f4]/70">
                          {m.antardashas.map((a, aIdx) => {
                            const aKey = `${mIdx}-${aIdx}`;
                            const pratOpen = openAntarKey === aKey;
                            return (
                              <div key={aKey} className={`rounded-xl border p-3 bg-white ${a.isActive ? 'border-[#b08d57]' : 'border-[#e6e0d5]'}`}>
                                <button type="button" onClick={() => setOpenAntarKey(pratOpen ? null : aKey)} className="w-full flex items-center justify-between gap-2 text-left cursor-pointer">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <PlanetOrb id={a.lord} size={18} mode={colorMode} />
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-[#1a1815] truncate">
                                        {m.lord}–{a.lord} {a.isActive && <span className="ml-1 text-[9.5px] text-[#8c6730] font-bold">• NOW</span>}
                                      </p>
                                      <p className="text-[10.5px] text-[#827b71] tabular-nums">{a.startLabel} → {a.endLabel}</p>
                                    </div>
                                  </div>
                                  <ChevronDown className={`w-3.5 h-3.5 text-[#827b71] shrink-0 transition-transform ${pratOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {pratOpen && (
                                  <div className="mt-2.5 pt-2 border-t border-[#f0ebe2] space-y-1">
                                    {a.pratyantardashas.map((pr, pIdx) => (
                                      <div key={`${aKey}-${pIdx}`} className={`flex items-center justify-between gap-2 text-[10.5px] px-1.5 py-0.5 rounded tabular-nums ${pr.isActive ? 'bg-[#f5efe4] font-semibold text-[#7c5d29]' : 'text-[#58524a]'}`}>
                                        <span>{pr.lord}</span>
                                        <span>{pr.startLabel} – {pr.endLabel}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- YOGINI DASHA ---------- */}
      {sub === 'yogini' && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
              Yogini Dasha (36-Year Repeating Cycles)
            </h2>
            <p className="text-xs text-[#827b71]">Classical cross-check dasha calculated from natal Moon Nakshatra.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {yoginis.slice(0, 16).map((y, idx) => {
              const active = isNow(y.startIso, y.endIso);
              const open = openYoginiIdx === idx;
              return (
                <div key={`${y.name}-${idx}`} className={`rounded-2xl border bg-white overflow-hidden ${active ? 'border-[#b08d57]' : 'border-[#e6e0d5]'}`}>
                  <button type="button" onClick={() => setOpenYoginiIdx(open ? -1 : idx)} className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#fcfaf6] cursor-pointer">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlanetOrb id={y.lord} size={22} mode={colorMode} />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1a1815]">
                          {y.name} ({y.lord}) {active && <span className="ml-1 text-[9.5px] uppercase px-1.5 py-0.5 rounded bg-[#1a1815] text-[#f5efe4]">Now</span>}
                        </p>
                        <p className="text-[11px] text-[#827b71] tabular-nums">{y.startLabel} – {y.endLabel} ({y.years} yrs)</p>
                        <p className="text-[10.5px] text-[#6b645a] truncate">{y.quality}</p>
                      </div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-[#827b71] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-4 pb-3 pt-2 border-t border-[#f0ebe2] grid grid-cols-2 gap-1.5 text-[10.5px] tabular-nums">
                      {y.antardashas.map((a, i) => (
                        <div key={i} className={`rounded px-2 py-1 ${isNow(a.startIso, a.endIso) ? 'bg-[#f5efe4] font-semibold text-[#7c5d29]' : 'bg-[#faf8f4] text-[#58524a]'}`}>
                          <span className="block font-medium">{a.name} ({PLANET_META[a.lord].code})</span>
                          <span>{a.startLabel}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- CHARA DASHA (JAIMINI) ---------- */}
      {sub === 'chara' && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
              Jaimini Chara Dasha (Sign-Based)
            </h2>
            <p className="text-xs text-[#827b71]">K.N. Rao progression determined by the 9th sign from Lagna.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {charas.map((c, idx) => {
              const active = isNow(c.startIso, c.endIso);
              const open = openCharaIdx === idx;
              return (
                <div key={`${c.rashiName}-${idx}`} className={`rounded-2xl border bg-white overflow-hidden ${active ? 'border-[#b08d57]' : 'border-[#e6e0d5]'}`}>
                  <button type="button" onClick={() => setOpenCharaIdx(open ? -1 : idx)} className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#fcfaf6] cursor-pointer">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1a1815]">
                        {c.rashiName} ({c.sanskrit}) — {c.years} yrs{' '}
                        {active && <span className="ml-1 text-[9.5px] uppercase px-1.5 py-0.5 rounded bg-[#1a1815] text-[#f5efe4]">Now</span>}
                      </p>
                      <p className="text-[11px] text-[#827b71] tabular-nums">{c.startLabel} – {c.endLabel} · Lord {c.lord} · {c.direction}</p>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-[#827b71] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="px-4 pb-3 pt-2 border-t border-[#f0ebe2] grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10.5px] tabular-nums">
                      {c.antardashas.map((a, i) => (
                        <div key={i} className={`rounded px-2 py-1 ${isNow(a.startIso, a.endIso) ? 'bg-[#f5efe4] font-semibold text-[#7c5d29]' : 'bg-[#faf8f4] text-[#58524a]'}`}>
                          <span className="block font-medium">{a.rashiName}</span>
                          <span>{a.startLabel}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
