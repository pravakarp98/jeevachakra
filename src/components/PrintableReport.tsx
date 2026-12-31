'use client';

import React, { useMemo } from 'react';
import {
  CLASSICAL_GRAHAS,
  OUTER_PLANETS,
  PLANET_META,
  RASHIS,
  SEVEN_GRAHAS,
} from '@/lib/celestial-data';
import { formatCoords } from '@/lib/timezone';
import {
  AvakahadaInfo,
  BhavaChalitRow,
  BhavabalaRow,
  JaiminiExtras,
  PanchadhaMaitriTable,
  SHODASHVARGA_IDS,
  ShadbalaRow,
  ShodashvargaSummaryRow,
  UpagrahaItem,
  WesternAspect,
  computeKpHierarchy,
} from '@/lib/vedic-extensions';
import { computeCharaDasha, computeYoginiDasha } from '@/lib/dasha-systems';
import { computeSadeSatiTimeline, computeVarshaphal } from '@/lib/timing-engines';
import { computeKpSystem, computeLalKitab, computeNumerology } from '@/lib/systems-engines';
import {
  generateLagnaReport,
  generateLifeReport,
  generateMoonNakshatraReport,
} from '@/lib/reports-engine';
import { ChartStyle, ColorMode, KundliReport, MahaDasha, PlanetId } from '@/lib/types';
import { KundliChart } from './KundliChart';
import { BrandMark } from './ChartIcons';
import { PlanetOrb } from './PlanetOrb';
import { PrintSectionId } from './PrintDialog';

interface PrintableReportProps {
  report: KundliReport;
  sections: Set<PrintSectionId>;
  chartStyle: ChartStyle;
  colorMode: ColorMode;
  avakahada: AvakahadaInfo;
  maitri: PanchadhaMaitriTable;
  vargaSummary: ShodashvargaSummaryRow[];
  shadbala: ShadbalaRow[];
  bhavabala: BhavabalaRow[];
  bhavaChalit: {
    rows: BhavaChalitRow[];
    placidusCusps: number[];
    shiftedSummary: Array<{ id: PlanetId; rashiHouse: number; bhavaHouse: number }>;
  };
  jaimini: JaiminiExtras;
  upagrahas: UpagrahaItem[];
  aspects: { planetAspects: WesternAspect[]; cuspAspects: WesternAspect[] };
  liveDashas: MahaDasha[];
  nowMs: number | null;
}

export function PrintableReport({
  report,
  sections,
  chartStyle,
  colorMode,
  avakahada,
  maitri,
  vargaSummary,
  shadbala,
  bhavabala,
  bhavaChalit,
  jaimini,
  upagrahas,
  aspects,
  liveDashas,
  nowMs,
}: PrintableReportProps) {
  const has = (id: PrintSectionId) => sections.has(id);
  const effectiveStyle: ChartStyle = chartStyle === 'wheel' ? 'north' : chartStyle;
  const birthYear = Number.parseInt(report.input.dob.slice(0, 4), 10) || 2000;
  const targetYear = nowMs ? new Date(nowMs).getUTCFullYear() : birthYear + 25;

  const lifeSections = useMemo(() => (has('lifeReport') ? generateLifeReport(report) : []), [report, sections]); // eslint-disable-line react-hooks/exhaustive-deps
  const lagnaData = useMemo(() => (has('lagnaReport') ? generateLagnaReport(report) : null), [report, sections]); // eslint-disable-line react-hooks/exhaustive-deps
  const moonData = useMemo(
    () => (has('moonNakshatra') ? generateMoonNakshatraReport(report, avakahada, jaimini) : null),
    [report, avakahada, jaimini, sections], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const numerology = useMemo(
    () => (has('numerology') ? computeNumerology(report.input.name, report.input.dob) : null),
    [report.input.name, report.input.dob, sections], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const yoginis = useMemo(() => (has('yogini') ? computeYoginiDasha(report) : []), [report, sections]); // eslint-disable-line react-hooks/exhaustive-deps
  const charas = useMemo(() => (has('chara') ? computeCharaDasha(report) : []), [report, sections]); // eslint-disable-line react-hooks/exhaustive-deps
  const sadeSati = useMemo(
    () => (has('sadesati') ? computeSadeSatiTimeline(report, birthYear) : []),
    [report, birthYear, sections], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const varshaphal = useMemo(
    () => (has('varshaphal') ? computeVarshaphal(report, targetYear) : null),
    [report, targetYear, sections], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const kp = useMemo(() => (has('kp') ? computeKpSystem(report) : null), [report, sections]); // eslint-disable-line react-hooks/exhaustive-deps
  const lalKitab = useMemo(
    () => (has('lalKitab') ? computeLalKitab(report, Math.max(1, targetYear - birthYear)) : null),
    [report, targetYear, birthYear, sections], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const sunPos = report.planets.find((p) => p.id === 'Sun')!;
  const moonPos = report.planets.find((p) => p.id === 'Moon')!;

  return (
    <div id="jeevachakra-print-root" className="hidden bg-white text-[#1a1815] font-sans text-[10px] leading-snug">
      {/* Formal Report Header (always shown at top of printed report) */}
      <header className="flex items-start justify-between gap-4 border-b-2 border-[#a67f43] pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <div>
            <p className="text-[8.5px] uppercase tracking-[0.18em] text-[#8c6730] font-semibold">
              Jeevachakra · Vedic Kundli Report
            </p>
            <h1 className="font-serif text-2xl font-semibold text-[#1a1815] leading-tight">
              {report.input.name}
            </h1>
            <p className="text-[9.5px] text-[#58524a] tabular-nums">
              {report.localDateLabel} · {report.localTimeLabel} ({report.timezoneOffsetLabel}) · {report.input.place}
            </p>
          </div>
        </div>
        <div className="text-right text-[8.5px] text-[#58524a] tabular-nums space-y-0.5 shrink-0">
          <p>{formatCoords(report.input.latitude, report.input.longitude)}</p>
          <p>{report.ayanamsaName} · {report.ayanamsaDms}</p>
          <p>{report.input.nodeMode === 'true' ? 'True Osculating Node' : 'Mean Lunar Node'}</p>
          <p className="text-[#827b71]">Style: {effectiveStyle.toUpperCase()} · {colorMode === 'astronomical' ? 'True Color' : 'Navagraha'}</p>
        </div>
      </header>

      <div className="block">
        {/* SUMMARY KPI BOXES */}
        {has('summary') && (
          <section className="print-avoid-break grid grid-cols-3 gap-2 mb-3.5">
            {[
              ['Lagna (Ascendant)', RASHIS[report.lagna.rashi].english, `${report.lagna.dmsShort} · ${report.lagna.nakshatra.name} P${report.lagna.pada}`],
              ['Moon Rashi (Janma)', report.moonRashi.english, `${moonPos.dmsShort} · Lord ${report.moonRashi.lord}`],
              ['Sun Rashi (Surya)', report.sunRashi.english, `${sunPos.dmsShort} · Lord ${report.sunRashi.lord}`],
              ['Janma Nakshatra', report.panchang.nakshatra.name, `Pada ${report.panchang.nakshatraPada} · ${report.panchang.nakshatra.yogatara}`],
              ['Tithi & Paksha', report.panchang.tithiName, `${report.panchang.paksha} · ${report.panchang.vara}`],
              ['Atmakaraka (AK)', report.atmakaraka.name, `${RASHIS[report.atmakaraka.rashi].english} ${report.atmakaraka.dmsShort}`],
            ].map(([label, val, sub]) => (
              <div key={label} className="border border-[#d8d0c1] rounded-lg px-2.5 py-2 bg-[#fcfbf8]">
                <p className="text-[7.5px] uppercase tracking-[0.12em] text-[#827b71] font-semibold">{label}</p>
                <p className="font-serif text-sm font-semibold text-[#1a1815] leading-tight">{val}</p>
                <p className="text-[8.5px] text-[#58524a] tabular-nums">{sub}</p>
              </div>
            ))}
          </section>
        )}

        {/* D1 & D9 CHARTS */}
        {has('d1d9') && (
          <section className="print-avoid-break grid grid-cols-2 gap-3 mb-3.5">
            {(['D1', 'D9'] as const).map((cid) => {
              const chart = report.charts[cid];
              return (
                <div key={cid} className="border border-[#d8d0c1] rounded-lg p-2.5 min-w-0">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#8c6730]">
                    {chart.meta.id} · {RASHIS[chart.lagnaRashi].english} Lagna
                  </p>
                  <p className="font-serif text-sm font-semibold mb-1">{chart.meta.title}</p>
                  <div style={{ width: '100%', maxWidth: '68mm', margin: '0 auto' }}>
                    <KundliChart chart={chart} style={effectiveStyle} colorMode={colorMode} compact />
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* PLANETARY POSITIONS TABLE */}
        {has('planets') && (
          <section className="print-avoid-break mb-3.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1 mb-1.5">
              Planetary Positions (Sidereal)
            </h2>
            <table className="w-full text-left border-collapse text-[7.8px] tabular-nums">
              <colgroup>
                <col style={{ width: '11%' }} />
                <col style={{ width: '11%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '17%' }} />
                <col style={{ width: '11%' }} />
                <col style={{ width: '5%' }} />
                <col style={{ width: '6%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '11%' }} />
                <col style={{ width: '8%' }} />
              </colgroup>
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1.5">Body</th>
                  <th className="py-1 px-1.5">Rashi</th>
                  <th className="py-1 px-1.5">Degree</th>
                  <th className="py-1 px-1.5">Nakshatra · Pada</th>
                  <th className="py-1 px-1.5">St/Su/SS</th>
                  <th className="py-1 px-1.5">H</th>
                  <th className="py-1 px-1.5">D9</th>
                  <th className="py-1 px-1.5">Avastha</th>
                  <th className="py-1 px-1.5">Dignity</th>
                  <th className="py-1 px-1.5">Flags</th>
                </tr>
              </thead>
              <tbody>
                {report.allBodies.map((p) => {
                  const k = computeKpHierarchy(p.siderealLongitude);
                  const flags = [
                    p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? 'R' : '',
                    p.isCombust ? 'C' : '',
                    p.isVargottama ? 'V' : '',
                    p.charaKaraka ?? '',
                  ].filter(Boolean).join(' ');
                  return (
                    <tr key={p.id} className="border-b border-[#ebe5da]">
                      <td className="py-1 px-1.5 font-semibold">{p.id === 'Lagna' ? 'Lagna' : p.id}</td>
                      <td className="py-1 px-1.5">{RASHIS[p.rashi].english}</td>
                      <td className="py-1 px-1.5 font-mono">{p.dms}</td>
                      <td className="py-1 px-1.5">{p.nakshatra.name} P{p.pada}</td>
                      <td className="py-1 px-1.5 font-mono">{PLANET_META[k.starLord].code}/{PLANET_META[k.subLord].code}/{PLANET_META[k.subSubLord].code}</td>
                      <td className="py-1 px-1.5 font-mono">H{p.house}</td>
                      <td className="py-1 px-1.5">{RASHIS[p.navamsaRashi].short}</td>
                      <td className="py-1 px-1.5">{p.avastha}</td>
                      <td className="py-1 px-1.5">{p.dignity}</td>
                      <td className="py-1 px-1.5 font-mono">{flags || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* AVAKAHADA, PANCHANG & SOLAR */}
        {has('avakahadaPanchang') && (
          <section className="print-avoid-break grid grid-cols-3 gap-2 text-[8.5px] mb-3.5">
            <div className="border border-[#d8d0c1] rounded-lg p-2.5 space-y-1">
              <p className="font-serif text-xs font-semibold border-b border-[#ebe5da] pb-0.5">Avakahada Chakra</p>
              <p>Paya: <strong>{avakahada.paya}</strong> · Varna: <strong>{avakahada.varna}</strong></p>
              <p>Vashya: {avakahada.vashya} · Yoni: {avakahada.yoni}</p>
              <p>Gana: {avakahada.gana} · Nadi: {avakahada.nadi}</p>
              <p>Tatva: {avakahada.tatva} · Syllable: <strong>{avakahada.nameSyllable}</strong></p>
            </div>
            <div className="border border-[#d8d0c1] rounded-lg p-2.5 space-y-1">
              <p className="font-serif text-xs font-semibold border-b border-[#ebe5da] pb-0.5">Birth Panchang</p>
              <p>Tithi: <strong>{report.panchang.paksha} {report.panchang.tithiName}</strong></p>
              <p>Vara: {report.panchang.vara} ({report.panchang.varaSanskrit})</p>
              <p>Yoga: {report.panchang.yogaName}</p>
              <p>Karana: {report.panchang.karanaName}</p>
            </div>
            <div className="border border-[#d8d0c1] rounded-lg p-2.5 space-y-1 tabular-nums">
              <p className="font-serif text-xs font-semibold border-b border-[#ebe5da] pb-0.5">Solar &amp; Ephemeris</p>
              <p>Sunrise: {report.panchang.sunriseLocal ?? '—'} · Sunset: {report.panchang.sunsetLocal ?? '—'}</p>
              <p>Rahu Kalam: {report.panchang.rahuKalam ?? '—'}</p>
              <p>Abhijit: {report.panchang.abhijitMuhurta ?? '—'}</p>
              <p>LMT: {report.panchang.localMeanTime} · JD {report.julianDayUT.toFixed(2)}</p>
            </div>
          </section>
        )}

        {/* THE TWELVE HOUSES */}
        {has('twelveHouses') && (
          <section className="print-avoid-break mb-3.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1 mb-1.5">
              The Twelve Houses
            </h2>
            <div className="grid grid-cols-3 gap-1.5">
              {report.houses.map((h) => (
                <div key={h.house} className="border border-[#dfd7c8] rounded px-2 py-1.5 bg-[#fcfbf8] text-[8px]">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#8c6730]">{h.house} · {h.label.toUpperCase()}</span>
                    <span className="text-[#827b71]">{h.rashi.short}</span>
                  </div>
                  <p className="font-semibold text-[#1a1815]">{h.signification}</p>
                  <p className="text-[#58524a]">{h.people} · {h.body}</p>
                  {h.occupants.length > 0 && (
                    <p className="font-mono text-[#1a1815] mt-0.5">Planets: {h.occupants.map((id) => PLANET_META[id].code).join(', ')}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* LIFE REPORT */}
        {has('lifeReport') && (
          <section className="block mb-4">
            <h2 className="font-serif text-lg font-semibold border-b border-[#a67f43] pb-1 mb-2">
              Complete Life Report
            </h2>
            <div className="block">
              {lifeSections.map((sec) => (
                <article key={sec.id} className="print-avoid-break border border-[#dfd7c8] rounded-lg p-2.5 mb-2">
                  <div className="flex justify-between items-baseline gap-2 mb-0.5">
                    <h3 className="font-serif text-sm font-semibold">{sec.title} <span className="font-sans text-[8px] font-normal text-[#827b71]">— {sec.subtitle}</span></h3>
                    <span className="shrink-0 text-[8px] font-semibold px-1.5 py-0.5 rounded bg-[#f5efe4] text-[#7c5d29]">{sec.rating}</span>
                  </div>
                  <p className="text-[7.8px] text-[#7c5d29] mb-1">{sec.keyFactors.join(' · ')}</p>
                  {sec.paragraphs.map((p, i) => <p key={i} className="text-[8.6px] text-[#3c3832] mb-1 last:mb-0">{p}</p>)}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* LAGNA REPORT */}
        {has('lagnaReport') && lagnaData && (
          <section className="print-avoid-break border border-[#dfd7c8] rounded-lg p-3 mb-3.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Lagna / Ascendant Report — {lagnaData.rashi.english} ({lagnaData.rashi.sanskrit})
            </h2>
            <p className="text-[8.5px] text-[#827b71]">
              {lagnaData.dms} · {lagnaData.nakshatra.name} P{lagnaData.pada} · Lord: {lagnaData.lord} (H{lagnaData.lordHouse}, {lagnaData.lordDignity}) · D9 Lagna: {lagnaData.d9Lagna.english} · {lagnaData.savBindus} SAV pts
            </p>
            <p className="text-[9px] text-[#3c3832]">{lagnaData.profile.overview}</p>
            <div className="grid grid-cols-2 gap-2 text-[8.5px]">
              <p><strong>Strengths:</strong> {lagnaData.profile.strengths.join('; ')}.</p>
              <p><strong>Watchouts:</strong> {lagnaData.profile.watchouts.join('; ')}.</p>
              <p><strong>Career:</strong> {lagnaData.profile.careerAffinities}</p>
              <p><strong>Relationships:</strong> {lagnaData.profile.relationshipStyle}</p>
            </div>
          </section>
        )}

        {/* MOON & NAKSHATRA */}
        {has('moonNakshatra') && moonData && (
          <section className="print-avoid-break border border-[#dfd7c8] rounded-lg p-3 mb-3.5 space-y-1 text-[8.8px]">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Moon, Nakshatra &amp; Isht Devata
            </h2>
            <p><strong>Moon:</strong> {moonData.moonRashi.english} ({moonData.moonDms}, H{moonData.moonHouse}, {moonData.moonDignity}) — {moonData.moonProfile.overview}</p>
            <p><strong>Nakshatra:</strong> {moonData.nakshatra.name} P{moonData.pada} · Lord {moonData.nakshatra.lord} · Yogatara {moonData.nakshatra.yogatara} ({moonData.nakshatra.spectralClass}) · Name Syllables: <strong>{moonData.syllable}</strong> ({moonData.allSyllables.join(', ')})</p>
            <p><strong>Isht Devata (12th from AK in D9):</strong> {moonData.ishtDevataDeities.join(', ')} ({moonData.ishtDevataSign})</p>
          </section>
        )}

        {/* NUMEROLOGY */}
        {has('numerology') && numerology && (
          <section className="print-avoid-break grid grid-cols-3 gap-2 mb-3.5 text-[8.5px]">
            {[
              { label: 'Mulank (Radical)', num: numerology.mulank, prof: numerology.mulankProfile },
              { label: 'Bhagyank (Destiny)', num: numerology.bhagyank, prof: numerology.bhagyankProfile },
              { label: 'Namank (Name)', num: numerology.namank, prof: numerology.namankProfile },
            ].map((item) => (
              <div key={item.label} className="border border-[#d8d0c1] rounded-lg p-2.5">
                <p className="font-semibold text-[#8c6730]">{item.label}: <span className="font-serif text-base text-[#1a1815]">{item.num}</span></p>
                <p>{item.prof.trait}</p>
                <p className="text-[#827b71] mt-0.5">Ruler: {item.prof.ruler} · Day: {item.prof.day}</p>
              </div>
            ))}
          </section>
        )}

        {/* ALL 19 DIVISIONAL CHARTS — chunked into atomic rows of 3 for zero Chromium grid-break bugs */}
        {has('vargaCharts') && (
          <section className="block mb-4">
            <h2 className="font-serif text-lg font-semibold border-b border-[#a67f43] pb-1 mb-2">
              Shodashvarga &amp; Reference Charts ({report.chartOrder.length})
            </h2>
            {Array.from({ length: Math.ceil(report.chartOrder.length / 3) }, (_, rowIdx) => {
              const rowIds = report.chartOrder.slice(rowIdx * 3, rowIdx * 3 + 3);
              return (
                <div key={`vr-${rowIdx}`} className="print-avoid-break grid grid-cols-3 gap-2 mb-2">
                  {rowIds.map((cid) => {
                    const c = report.charts[cid];
                    return (
                      <div key={cid} className="border border-[#dfd7c8] rounded-lg p-1.5 min-w-0">
                        <div className="flex justify-between items-baseline mb-1">
                          <span className="font-serif text-[10.5px] font-semibold truncate">{c.meta.shortTitle}</span>
                          <span className="text-[7.5px] text-[#827b71] shrink-0 ml-1">{RASHIS[c.lagnaRashi].short}</span>
                        </div>
                        <div style={{ width: '100%', maxWidth: '49mm', margin: '0 auto' }}>
                          <KundliChart chart={c} style={effectiveStyle} colorMode={colorMode} compact />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </section>
        )}

        {/* SHODASHVARGA SIGN MATRIX */}
        {has('vargaMatrix') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Shodashvarga Sign Matrix &amp; Vimshopaka Bala
            </h2>
            <table className="w-full text-center border-collapse text-[7.2px] tabular-nums">
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1 text-left">Body</th>
                  {SHODASHVARGA_IDS.map((id) => <th key={id} className="py-1 px-0.5">{id}</th>)}
                  <th className="py-1 px-1">V6</th>
                  <th className="py-1 px-1">V16</th>
                </tr>
              </thead>
              <tbody>
                {vargaSummary.map((r) => (
                  <tr key={r.id} className="border-b border-[#ebe5da]">
                    <td className="py-0.5 px-1 text-left font-semibold">{r.code}</td>
                    {SHODASHVARGA_IDS.map((cid) => <td key={cid} className="py-0.5 px-0.5">{RASHIS[r.signs[cid]].short}</td>)}
                    <td className="py-0.5 px-1 font-semibold">{r.vimshopaka6 || '—'}</td>
                    <td className="py-0.5 px-1 font-semibold text-[#8c6730]">{r.vimshopaka16 || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* BHAVA CHALIT */}
        {has('bhavaChalit') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Bhava Chalit Table</h2>
            <table className="w-full text-left border-collapse text-[8.2px] tabular-nums">
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1.5">House</th>
                  <th className="py-1 px-1.5">Start</th>
                  <th className="py-1 px-1.5">Mid</th>
                  <th className="py-1 px-1.5">End</th>
                  <th className="py-1 px-1.5">Occupants</th>
                </tr>
              </thead>
              <tbody>
                {bhavaChalit.rows.map((r) => (
                  <tr key={r.house} className="border-b border-[#ebe5da]">
                    <td className="py-0.5 px-1.5 font-semibold">H{r.house}</td>
                    <td className="py-0.5 px-1.5 font-mono">{r.startLabel}</td>
                    <td className="py-0.5 px-1.5 font-mono font-semibold">{r.midLabel}</td>
                    <td className="py-0.5 px-1.5 font-mono">{r.endLabel}</td>
                    <td className="py-0.5 px-1.5">{r.occupants.map((id) => PLANET_META[id].code).join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* JAIMINI */}
        {has('jaimini') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Jaimini Arudha Padas &amp; Karakamsa ({RASHIS[jaimini.karakamsaRashi].english})
            </h2>
            <div className="grid grid-cols-4 gap-1.5 text-[8px]">
              {jaimini.arudhaPadas.map((a) => (
                <div key={a.code} className="border border-[#dfd7c8] rounded px-2 py-1">
                  <span className="font-semibold text-[#8c6730]">{a.code}</span> · {RASHIS[a.rashiIndex].english} (L: {a.lord})
                </div>
              ))}
            </div>
          </section>
        )}

        {/* UPAGRAHAS */}
        {has('upagrahas') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Upagrahas</h2>
            <div className="grid grid-cols-2 gap-1.5 text-[8.2px]">
              {upagrahas.map((u) => (
                <div key={u.name} className="border border-[#dfd7c8] rounded px-2 py-1 flex justify-between">
                  <span className="font-semibold">{u.name}</span>
                  <span className="font-mono">{RASHIS[u.rashiIndex].short} {u.dmsShort} (H{u.house})</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ASHTAKAVARGA */}
        {has('ashtakavarga') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Ashtakavarga (Total SAV: {report.ashtakavarga.totalBindus} Bindus)
            </h2>
            <table className="w-full text-center border-collapse text-[8px] tabular-nums">
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1.5 text-left">Planet</th>
                  {RASHIS.map((r) => <th key={r.index} className="py-1 px-1">{r.short}</th>)}
                  <th className="py-1 px-1.5">Sum</th>
                </tr>
              </thead>
              <tbody>
                {SEVEN_GRAHAS.map((g) => (
                  <tr key={g} className="border-b border-[#ebe5da]">
                    <td className="py-0.5 px-1.5 text-left font-semibold">{g}</td>
                    {report.ashtakavarga.bav[g].map((v, i) => <td key={i} className="py-0.5 px-1 font-mono">{v}</td>)}
                    <td className="py-0.5 px-1.5 font-mono font-semibold">{report.ashtakavarga.bavTotals[g]}</td>
                  </tr>
                ))}
                <tr className="bg-[#f5efe4] font-semibold">
                  <td className="py-1 px-1.5 text-left">SAV</td>
                  {report.ashtakavarga.sav.map((v, i) => <td key={i} className="py-1 px-1 font-mono">{v}</td>)}
                  <td className="py-1 px-1.5 font-mono">{report.ashtakavarga.totalBindus}</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {/* SHADBALA & BHAVABALA */}
        {has('shadbala') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Shadbala &amp; Bhavabala
            </h2>
            <table className="w-full text-center border-collapse text-[8px] tabular-nums">
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1.5 text-left">Planet</th>
                  <th className="py-1 px-1">Sthana</th>
                  <th className="py-1 px-1">Dig</th>
                  <th className="py-1 px-1">Kala</th>
                  <th className="py-1 px-1">Cheshta</th>
                  <th className="py-1 px-1">Naisarg.</th>
                  <th className="py-1 px-1">Drik</th>
                  <th className="py-1 px-1.5">Rupas</th>
                  <th className="py-1 px-1">Req</th>
                  <th className="py-1 px-1">Ratio</th>
                  <th className="py-1 px-1">#</th>
                </tr>
              </thead>
              <tbody>
                {shadbala.map((r) => (
                  <tr key={r.id} className="border-b border-[#ebe5da]">
                    <td className="py-0.5 px-1.5 text-left font-semibold">{r.id}</td>
                    <td className="py-0.5 px-1 font-mono">{r.sthanaBala}</td>
                    <td className="py-0.5 px-1 font-mono">{r.digBala}</td>
                    <td className="py-0.5 px-1 font-mono">{r.kalaBala}</td>
                    <td className="py-0.5 px-1 font-mono">{r.cheshtaBala}</td>
                    <td className="py-0.5 px-1 font-mono">{r.naisargikaBala}</td>
                    <td className="py-0.5 px-1 font-mono">{r.drikBala}</td>
                    <td className="py-0.5 px-1.5 font-mono font-semibold">{r.totalRupas}</td>
                    <td className="py-0.5 px-1 font-mono">{r.requiredRupas}</td>
                    <td className="py-0.5 px-1 font-mono">{r.ratio.toFixed(2)}×</td>
                    <td className="py-0.5 px-1 font-mono">{r.rank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="grid grid-cols-6 gap-1 pt-1 text-[7.5px] tabular-nums">
              {bhavabala.map((b) => (
                <div key={b.house} className="border border-[#dfd7c8] rounded px-1.5 py-1 text-center">
                  <span className="font-semibold">H{b.house}</span>: {b.totalRupas}R
                </div>
              ))}
            </div>
          </section>
        )}

        {/* MAITRI */}
        {has('maitri') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Panchadha Maitri (Compound Friendship)</h2>
            <table className="w-full text-center border-collapse text-[8px]">
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1.5 text-left">Planet</th>
                  {SEVEN_GRAHAS.map((g) => <th key={g} className="py-1 px-1">{PLANET_META[g].code}</th>)}
                </tr>
              </thead>
              <tbody>
                {SEVEN_GRAHAS.map((a) => (
                  <tr key={a} className="border-b border-[#ebe5da]">
                    <td className="py-0.5 px-1.5 text-left font-semibold">{a}</td>
                    {SEVEN_GRAHAS.map((b) => {
                      const v = maitri.compound[a][b];
                      return <td key={b} className="py-0.5 px-1">{v === 'Great Friend' ? 'G.Fr' : v === 'Great Enemy' ? 'G.En' : v}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* WESTERN ASPECTS */}
        {has('aspects') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Western Aspects</h2>
            <div className="grid grid-cols-3 gap-1 text-[8px]">
              {aspects.planetAspects.map((a, i) => (
                <div key={i} className="border border-[#ebe5da] rounded px-1.5 py-1">
                  {a.bodyA}–{a.bodyB}: <strong>{a.aspectName}</strong> ({a.orb.toFixed(1)}°)
                </div>
              ))}
            </div>
          </section>
        )}

        {/* YOGAS, MANGLIK, KAAL SARP & 12 BHAVAS */}
        {has('yogasBhavas') && (
          <section className="block mb-3.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1 mb-1.5">
              Classical Yogas, Dosha Checks &amp; 12 Bhavas
            </h2>
            <div className="print-avoid-break grid grid-cols-2 gap-2 text-[8.2px] mb-1.5">
              <p className="border border-[#dfd7c8] rounded p-2"><strong>Manglik Check:</strong> {report.manglik.note}</p>
              <p className="border border-[#dfd7c8] rounded p-2"><strong>Kaal Sarp Check:</strong> {report.kaalSarp.note}</p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[8px]">
              {report.yogas.map((y) => (
                <div key={y.id} className="print-avoid-break border border-[#ebe5da] rounded px-2 py-1">
                  <strong>{y.name}</strong>{y.sanskrit ? ` (${y.sanskrit})` : ''} · {y.category} · {y.cancelled ? 'Cancelled (Bhanga)' : y.strength}: {y.description}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* VIMSHOTTARI DASHA — chunked into atomic rows of 3 Mahadashas */}
        {has('vimshottari') && (
          <section className="block mb-4">
            <h2 className="font-serif text-lg font-semibold border-b border-[#a67f43] pb-1 mb-2">
              Vimshottari Dasha (120 Years) — <span className="text-xs font-sans font-normal text-[#58524a]">{report.birthDashaBalanceText}</span>
            </h2>
            {Array.from({ length: Math.ceil(liveDashas.length / 3) }, (_, rowIdx) => (
              <div key={`dr-${rowIdx}`} className="print-avoid-break grid grid-cols-3 gap-2 mb-2 text-[7.8px] tabular-nums">
                {liveDashas.slice(rowIdx * 3, rowIdx * 3 + 3).map((m) => (
                  <div key={m.lord} className={`border rounded-lg p-2 ${m.isActive ? 'border-[#a67f43] bg-[#faf5ec]' : 'border-[#dfd7c8]'}`}>
                    <p className="font-semibold text-[8.5px] border-b border-[#ebe5da] pb-0.5 mb-1">
                      {m.lord} ({m.startLabel} – {m.endLabel}) {m.isActive ? '★' : ''}
                    </p>
                    <div className="space-y-0.5">
                      {m.antardashas.map((a, idx) => (
                        <div key={idx} className={`flex justify-between ${a.isActive ? 'font-bold text-[#7c5d29]' : ''}`}>
                          <span>{m.lord.slice(0, 2)}–{a.lord.slice(0, 2)}</span>
                          <span>{a.startLabel}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>
        )}

        {/* YOGINI DASHA */}
        {has('yogini') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Yogini Dasha (36-Year Cycles)</h2>
            <div className="grid grid-cols-4 gap-1.5 text-[7.8px] tabular-nums">
              {yoginis.slice(0, 16).map((y, i) => (
                <div key={i} className="border border-[#ebe5da] rounded px-1.5 py-1">
                  <strong>{y.name}</strong> ({y.lord})<br />{y.startLabel} – {y.endLabel}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* CHARA DASHA */}
        {has('chara') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Chara Dasha (Jaimini)</h2>
            <div className="grid grid-cols-4 gap-1.5 text-[7.8px] tabular-nums">
              {charas.map((c, i) => (
                <div key={i} className="border border-[#ebe5da] rounded px-1.5 py-1">
                  <strong>{c.rashiName}</strong> ({c.years}y)<br />{c.startLabel} – {c.endLabel}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SADE SATI */}
        {has('sadesati') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Shani Sade Sati &amp; Dhaiya</h2>
            <div className="grid grid-cols-3 gap-1.5 text-[7.8px] tabular-nums">
              {sadeSati.slice(0, 18).map((p, i) => (
                <div key={i} className="border border-[#ebe5da] rounded px-1.5 py-1">
                  <strong>{p.phase}</strong> · {p.rashi}<br />{p.startLabel} – {p.endLabel}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* VARSHAPHAL */}
        {has('varshaphal') && varshaphal && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">
              Varshaphal ({varshaphal.targetYear}) — Solar Return: {varshaphal.solarReturnLocal}
            </h2>
            <p className="text-[8.5px]">Muntha: <strong>{RASHIS[varshaphal.munthaRashi].english}</strong> (H{varshaphal.munthaHouse}) · Year Lord: <strong>{varshaphal.yearLord}</strong> · Age {varshaphal.age}</p>
            <div className="grid grid-cols-3 gap-1.5 text-[7.8px]">
              {varshaphal.muddaDasha.map((m) => (
                <div key={m.lord} className="border border-[#ebe5da] rounded px-1.5 py-1">
                  <strong>{m.lord}</strong> ({m.days}d): {m.startLabel} – {m.endLabel}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* KP SYSTEM */}
        {has('kp') && kp && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">KP Placidus Cusps &amp; Significators</h2>
            <table className="w-full text-left border-collapse text-[8px] tabular-nums">
              <thead>
                <tr className="bg-[#f5efe4] border-b border-[#d4c9b8]">
                  <th className="py-1 px-1">Cusp</th>
                  <th className="py-1 px-1">Rashi · Deg</th>
                  <th className="py-1 px-1">Sign</th>
                  <th className="py-1 px-1">Star</th>
                  <th className="py-1 px-1">Sub</th>
                  <th className="py-1 px-1">SS</th>
                </tr>
              </thead>
              <tbody>
                {kp.cusps.map((c) => (
                  <tr key={c.house} className="border-b border-[#ebe5da]">
                    <td className="py-0.5 px-1 font-semibold">C{c.house}</td>
                    <td className="py-0.5 px-1 font-mono">{c.rashi} {c.dms}</td>
                    <td className="py-0.5 px-1">{c.signLord}</td>
                    <td className="py-0.5 px-1">{c.starLord}</td>
                    <td className="py-0.5 px-1 font-semibold text-[#7c5d29]">{c.subLord}</td>
                    <td className="py-0.5 px-1">{c.subSubLord}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* LAL KITAB */}
        {has('lalKitab') && lalKitab && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Lal Kitab — Debts &amp; 35-Year Dasha</h2>
            <div className="grid grid-cols-3 gap-1.5 text-[7.8px]">
              {lalKitab.debts.map((d) => (
                <div key={d.name} className="border border-[#ebe5da] rounded px-2 py-1">
                  <strong>{d.name}</strong>: {d.present ? 'Indicated' : 'Clear'}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* COLORS & STARS */}
        {has('colorsStars') && (
          <section className="print-avoid-break mb-3.5 space-y-1.5">
            <h2 className="font-serif text-base font-semibold border-b border-[#e6e0d5] pb-1">Planetary Colors (True Astronomical vs. Navagraha)</h2>
            <div className="grid grid-cols-3 gap-1.5 text-[8px]">
              {[...CLASSICAL_GRAHAS, ...OUTER_PLANETS].map((id) => (
                <div key={id} className="border border-[#ebe5da] rounded px-2 py-1 flex items-center gap-1.5">
                  <PlanetOrb id={id} size={14} mode="astronomical" />
                  <div className="min-w-0">
                    <strong>{PLANET_META[id].name}</strong><br />
                    <span className="font-mono">{PLANET_META[id].astroColor}</span> · {PLANET_META[id].vedicColorName}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="mt-5 pt-2 border-t border-[#e6e0d5] flex justify-between text-[7.5px] text-[#827b71]">
        <span>Jeevachakra · Free &amp; open sidereal Kundli ({report.ayanamsaName})</span>
        <span>For cultural, educational, and reflective study</span>
      </footer>
    </div>
  );
}
