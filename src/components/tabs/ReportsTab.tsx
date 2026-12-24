'use client';

import React, { useMemo, useState } from 'react';
import { Sparkles, User, Moon, Hash } from 'lucide-react';
import {
  generateLagnaReport,
  generateLifeReport,
  generateMoonNakshatraReport,
} from '@/lib/reports-engine';
import { computeNumerology } from '@/lib/systems-engines';
import { AvakahadaInfo, JaiminiExtras } from '@/lib/vedic-extensions';
import { ColorMode, KundliReport } from '@/lib/types';
import { PlanetOrb } from '../PlanetOrb';
import { NakshatraStarIcon } from '../ChartIcons';

type SubTab = 'life' | 'lagna' | 'moon' | 'numerology';

const RATING_STYLES = {
  Strong: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Balanced: 'bg-[#f5efe4] text-[#7c5d29] border-[#e2d4b8]',
  'Focus Area': 'bg-amber-50 text-amber-800 border-amber-200',
};

export function ReportsTab({
  report,
  avakahada,
  jaimini,
  colorMode,
  activeDashaSummary,
}: {
  report: KundliReport;
  avakahada: AvakahadaInfo;
  jaimini: JaiminiExtras;
  colorMode: ColorMode;
  activeDashaSummary: KundliReport['activeDashaSummary'];
}) {
  const [sub, setSub] = useState<SubTab>('life');

  const lifeSections = useMemo(() => generateLifeReport(report), [report]);
  const lagnaData = useMemo(() => generateLagnaReport(report), [report]);
  const moonData = useMemo(
    () => generateMoonNakshatraReport(report, avakahada, jaimini),
    [report, avakahada, jaimini],
  );
  const numerology = useMemo(
    () => computeNumerology(report.input.name, report.input.dob),
    [report.input.name, report.input.dob],
  );

  const subTabs: Array<{ id: SubTab; label: string; icon: React.ReactNode }> = [
    { id: 'life', label: 'Life Report', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'lagna', label: 'Lagna Report', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'moon', label: 'Moon & Nakshatra', icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'numerology', label: 'Numerology', icon: <Hash className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 print-hide">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              sub === t.id
                ? 'bg-[#1a1815] text-[#faf8f4] border-[#1a1815]'
                : 'bg-white text-[#58524a] border-[#e6e0d5] hover:bg-[#f5efe4]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ---------- LIFE REPORT ---------- */}
      {sub === 'life' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                Complete Life Report
              </h2>
              <p className="text-xs text-[#827b71] mt-0.5">
                Structured reading of mind, career, wealth, love, health, home, learning, and philosophy — derived directly from your chart&apos;s houses, lords, yogas, and SAV scores.
              </p>
            </div>
            {activeDashaSummary && (
              <span className="shrink-0 text-xs rounded-full border border-[#e2d4b8] bg-[#f5efe4] px-3 py-1 text-[#7c5d29]">
                Active Dasha: <strong>{activeDashaSummary.maha}</strong>–{activeDashaSummary.antar}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {lifeSections.map((sec) => (
              <article
                key={sec.id}
                className="rounded-2xl border border-[#e6e0d5] bg-white p-5 sm:p-6 space-y-3 print-break-inside-avoid"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                      {sec.subtitle}
                    </p>
                    <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                      {sec.title}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap text-[10.5px] font-medium px-2.5 py-0.5 rounded-full border ${RATING_STYLES[sec.rating]}`}
                  >
                    {sec.rating}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {sec.keyFactors.map((f) => (
                    <span
                      key={f}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-[#faf8f4] border border-[#eee8dc] text-[#58524a]"
                    >
                      {f}
                    </span>
                  ))}
                </div>

                <div className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-[#58524a]">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <p className="text-[11px] text-[#827b71] border-t border-[#e6e0d5] pt-3">
            Note: Readings are classical Vedic interpretations generated mathematically from your placements for cultural and self-reflective study — not medical, legal, or financial advice.
          </p>
        </div>
      )}

      {/* ---------- LAGNA / ASCENDANT REPORT ---------- */}
      {sub === 'lagna' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a67f43]">
                  Ascendant (Lagna) Report · {lagnaData.rashi.element} · {lagnaData.rashi.modality}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1a1815] mt-1">
                  {lagnaData.rashi.glyph} {lagnaData.rashi.english}{' '}
                  <span className="text-2xl font-normal text-[#827b71]">
                    ({lagnaData.rashi.sanskrit})
                  </span>
                </h2>
                <p className="text-sm text-[#58524a] mt-1 tabular-nums">
                  {lagnaData.dms} · {lagnaData.nakshatra.name} Pada {lagnaData.pada} · D9 Lagna: {lagnaData.d9Lagna.english}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-[#faf8f4] border border-[#e6e0d5] px-4 py-2.5 shrink-0">
                <PlanetOrb id={lagnaData.lord} size={26} mode={colorMode} />
                <div className="text-xs">
                  <span className="block text-[#827b71]">Lagna Lord</span>
                  <span className="font-semibold text-[#1a1815]">
                    {lagnaData.lord} · H{lagnaData.lordHouse} ({lagnaData.lordDignity})
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#58524a]">{lagnaData.profile.overview}</p>

            <div className="rounded-xl bg-[#fcfbf8] border border-[#eee8dc] p-4 text-xs sm:text-[13px] text-[#58524a] space-y-1.5">
              <p>
                <strong className="text-[#1a1815]">Lagna Lord in House {lagnaData.lordHouse}:</strong>{' '}
                Your rising sign ruler <strong>{lagnaData.lord}</strong> sits in {lagnaData.lordSign} (House {lagnaData.lordHouse}: {lagnaData.lordMeaning.toLowerCase()}), focusing your life energy strongly in that area.
              </p>
              <p>
                <strong className="text-[#1a1815]">1st House Strength &amp; Influences:</strong>{' '}
                {lagnaData.savBindus} SAV bindus · Occupants:{' '}
                {lagnaData.occupants.length ? lagnaData.occupants.join(', ') : 'None (guided by lord)'} · Aspects:{' '}
                {lagnaData.aspects.length ? lagnaData.aspects.join(', ') : 'None'}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2.5">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Core Strengths</h3>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#58524a]">
                {lagnaData.profile.strengths.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2.5">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Growth Watchouts</h3>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#58524a]">
                {lagnaData.profile.watchouts.map((w) => (
                  <li key={w} className="flex items-start gap-2">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Career Affinities</h3>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#58524a]">
                {lagnaData.profile.careerAffinities}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2">
              <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Relationships &amp; Vitality</h3>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#58524a]">
                {lagnaData.profile.relationshipStyle}
              </p>
              <p className="text-xs leading-relaxed text-[#827b71] pt-1">
                {lagnaData.profile.healthTendency}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ---------- MOON & NAKSHATRA + ISHT DEVATA ---------- */}
      {sub === 'moon' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-6 space-y-3">
            <div className="flex items-center gap-3">
              <PlanetOrb id="Moon" size={32} mode={colorMode} />
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                  Moon Sign (Chandra Rashi)
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  {moonData.moonRashi.english} ({moonData.moonRashi.sanskrit})
                </h3>
              </div>
            </div>
            <p className="text-xs text-[#827b71] tabular-nums">
              {moonData.moonDms} · House {moonData.moonHouse} · {moonData.moonDignity}
            </p>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#58524a]">
              {moonData.moonProfile.overview}
            </p>
            <p className="text-xs leading-relaxed text-[#58524a]">
              <strong>Emotional style:</strong> {moonData.moonProfile.relationshipStyle}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e0d5] bg-white p-6 space-y-4">
            <div className="flex items-center gap-3">
              <NakshatraStarIcon
                size={30}
                color={moonData.nakshatra.starHex}
                strokeColor={moonData.nakshatra.starBadgeInk}
              />
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#a67f43]">
                  Janma Nakshatra · Pada {moonData.pada}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  {moonData.nakshatra.name}
                </h3>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                <dt className="text-[#827b71]">Ruling Planet / Deity</dt>
                <dd className="font-medium text-[#1a1815]">{moonData.nakshatra.lord} · {moonData.nakshatra.deity}</dd>
              </div>
              <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                <dt className="text-[#827b71]">Yogatara Star</dt>
                <dd className="font-medium text-[#1a1815]">{moonData.nakshatra.yogatara} ({moonData.nakshatra.spectralClass})</dd>
              </div>
              <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                <dt className="text-[#827b71]">Name Syllables (All Padas)</dt>
                <dd className="font-medium text-[#1a1815]">
                  <strong className="text-[#8c6730]">{moonData.syllable}</strong> ({moonData.allSyllables.join(', ')})
                </dd>
              </div>
              <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                <dt className="text-[#827b71]">Isht Devata (D9 · 12th from AK)</dt>
                <dd className="font-medium text-[#1a1815]">{moonData.ishtDevataDeities[0]} ({moonData.ishtDevataSign})</dd>
              </div>
            </dl>
            <p className="text-[11px] text-[#827b71]">
              Symbol: {moonData.nakshatra.symbol} · Gana: {moonData.nakshatra.gana} · Traditional Isht Devata reflections: {moonData.ishtDevataDeities.join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* ---------- NUMEROLOGY ---------- */}
      {sub === 'numerology' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: 'Radical (Mulank)', sub: 'Birth Day Number', num: numerology.mulank, prof: numerology.mulankProfile },
              { title: 'Destiny (Bhagyank)', sub: 'Full DOB Sum', num: numerology.bhagyank, prof: numerology.bhagyankProfile },
              { title: 'Name Number (Namank)', sub: `Chaldean sum ${numerology.namankRaw}`, num: numerology.namank, prof: numerology.namankProfile },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.14em] font-semibold text-[#a67f43]">
                      {item.sub}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#1a1815]">{item.title}</h3>
                  </div>
                  <span className="w-11 h-11 rounded-xl bg-[#1a1815] text-[#f5efe4] font-serif text-2xl font-semibold flex items-center justify-center tabular-nums">
                    {item.num}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#58524a]">{item.prof.trait}</p>
                <div className="text-[11px] text-[#827b71] pt-2 border-t border-[#f0ebe2] space-y-0.5">
                  <p>Ruler: <strong className="text-[#1a1815]">{item.prof.ruler}</strong></p>
                  <p>Favorable Day: {item.prof.day}</p>
                  <p>Harmonic Colors: {item.prof.color}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#827b71]">
            Friendly numbers from your DOB: <strong>{Array.from(new Set(numerology.friendlyNumbers)).join(', ')}</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
