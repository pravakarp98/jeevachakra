'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, MinusCircle, Search, Sparkles } from 'lucide-react';
import { getYogaCatalog } from '@/lib/yogas-engine';
import { ColorMode, KundliReport, YogaResult } from '@/lib/types';
import { PlanetOrb } from '../PlanetOrb';

interface YogasTabProps {
  report: KundliReport;
  colorMode: ColorMode;
}

type CategoryFilter = 'All' | YogaResult['category'];

const CATEGORY_OPTIONS: CategoryFilter[] = [
  'All',
  'Auspicious',
  'Raja Yoga',
  'Dhana',
  'Mahapurusha',
  'Special',
  'Dosha',
];

function categoryBadgeClass(cat: YogaResult['category']): string {
  switch (cat) {
    case 'Mahapurusha':
    case 'Raja Yoga':
      return 'bg-[#f5efe4] text-[#7c5d29] border-[#e2d4b8]';
    case 'Auspicious':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Dhana':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Dosha':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-[#f5f3ef] text-[#58524a] border-[#e6e0d5]';
  }
}

function strengthBadgeClass(y: YogaResult): string {
  if (!y.present) return 'bg-[#f5f3ef] text-[#827b71] border-[#e6e0d5]';
  if (y.cancelled) return 'bg-sky-50 text-sky-800 border-sky-200';
  if (y.category === 'Dosha') {
    return y.strength === 'Strong'
      ? 'bg-rose-50 text-rose-800 border-rose-200'
      : 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (y.strength === 'Strong') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (y.strength === 'Moderate') return 'bg-[#f5efe4] text-[#7c5d29] border-[#e2d4b8]';
  return 'bg-[#f5f3ef] text-[#58524a] border-[#e6e0d5]';
}

export function YogasTab({ report, colorMode }: YogasTabProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [showAbsent, setShowAbsent] = useState(false);
  const [query, setQuery] = useState('');

  const catalog = useMemo(() => getYogaCatalog(report), [report]);

  const counts = useMemo(() => {
    const present = catalog.present;
    return {
      totalChecked: catalog.allChecked.length,
      presentTotal: present.length,
      positive: present.filter((y) => y.category !== 'Dosha').length,
      rajaAndMaha: present.filter((y) => y.category === 'Raja Yoga' || y.category === 'Mahapurusha').length,
      dhana: present.filter((y) => y.category === 'Dhana').length,
      doshaActive: present.filter((y) => y.category === 'Dosha' && !y.cancelled).length,
    };
  }, [catalog]);

  const filtered = useMemo(() => {
    const base = showAbsent ? catalog.allChecked : catalog.present;
    const q = query.trim().toLowerCase();
    return base.filter((y) => {
      if (category !== 'All' && y.category !== category) return false;
      if (!q) return true;
      return (
        y.name.toLowerCase().includes(q) ||
        (y.sanskrit ?? '').toLowerCase().includes(q) ||
        y.description.toLowerCase().includes(q) ||
        (y.rule ?? '').toLowerCase().includes(q) ||
        y.planets.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [catalog, showAbsent, category, query]);

  return (
    <div className="space-y-6">
      {/* Header & KPI Summary */}
      <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#a67f43]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Classical BPHS Combinations</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815] mt-0.5">
              Planetary Yogas &amp; Dosha Checks
            </h2>
            <p className="text-xs text-[#827b71] mt-1 max-w-2xl">
              Includes Gajakesari, Budha-Aditya, Pancha Mahapurusha, Saraswati, Lakshmi, Amala, Adhi, Vasumathi, Sunapha/Anapha/Durudhara, Veshi/Voshi/Ubhayachari, Parivartana, Dhana, Raja, Viparita Raja, Vargottama, Neecha Bhanga, and classical Dosha checks. Informational only — zero remedies.
            </p>
          </div>
          <span className="shrink-0 self-start rounded-full border border-[#e2d4b8] bg-[#f5efe4] px-3 py-1 text-xs font-semibold text-[#7c5d29] tabular-nums">
            {counts.presentTotal} active / {counts.totalChecked} checked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#eee8dc] bg-[#faf8f4] p-3">
            <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#827b71] font-medium">Active Yogas</p>
            <p className="font-serif text-2xl font-semibold text-[#1a1815] tabular-nums mt-0.5">{counts.positive}</p>
          </div>
          <div className="rounded-xl border border-[#eee8dc] bg-[#faf8f4] p-3">
            <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#827b71] font-medium">Raja &amp; Mahapurusha</p>
            <p className="font-serif text-2xl font-semibold text-[#7c5d29] tabular-nums mt-0.5">{counts.rajaAndMaha}</p>
          </div>
          <div className="rounded-xl border border-[#eee8dc] bg-[#faf8f4] p-3">
            <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#827b71] font-medium">Dhana / Wealth</p>
            <p className="font-serif text-2xl font-semibold text-[#1a1815] tabular-nums mt-0.5">{counts.dhana}</p>
          </div>
          <div className="rounded-xl border border-[#eee8dc] bg-[#faf8f4] p-3">
            <p className="text-[10.5px] uppercase tracking-[0.1em] text-[#827b71] font-medium">Active Doshas</p>
            <p className="font-serif text-2xl font-semibold text-[#1a1815] tabular-nums mt-0.5">{counts.doshaActive}</p>
          </div>
        </div>
      </section>

      {/* Manglik & Kaal Sarp Quick Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Kuja / Manglik Check</h3>
            <span
              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                report.manglik.isManglik
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {report.manglik.isManglik ? `Present (${report.manglik.severity})` : 'Not Present'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#58524a]">{report.manglik.note}</p>
        </div>

        <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Kaal Sarp Axis Check</h3>
            <span
              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                report.kaalSarp.present
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}
            >
              {report.kaalSarp.present ? report.kaalSarp.type : 'None'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#58524a]">{report.kaalSarp.note}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_OPTIONS.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1a1815] text-[#faf8f4] border-[#1a1815]'
                    : 'bg-white text-[#58524a] border-[#e6e0d5] hover:bg-[#f5efe4]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#a8a095] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search yoga or planet…"
              aria-label="Search yogas"
              className="w-full rounded-full border border-[#e0d9cc] bg-white pl-8 pr-3 py-1.5 text-xs text-[#1a1815] placeholder:text-[#a8a095] focus:border-[#b08d57]"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#e6e0d5] bg-white p-0.5 text-xs shrink-0">
            <button
              type="button"
              onClick={() => setShowAbsent(false)}
              className={`px-2.5 py-1 rounded-full font-medium cursor-pointer ${
                !showAbsent ? 'bg-[#f5efe4] text-[#7c5d29]' : 'text-[#58524a]'
              }`}
            >
              Present ({counts.presentTotal})
            </button>
            <button
              type="button"
              onClick={() => setShowAbsent(true)}
              className={`px-2.5 py-1 rounded-full font-medium cursor-pointer ${
                showAbsent ? 'bg-[#f5efe4] text-[#7c5d29]' : 'text-[#58524a]'
              }`}
            >
              All ({counts.totalChecked})
            </button>
          </div>
        </div>
      </div>

      {/* Yoga Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e6e0d5] bg-white p-8 text-center space-y-2">
          <p className="font-serif text-xl font-semibold text-[#1a1815]">No matching yogas</p>
          <p className="text-xs text-[#827b71]">
            Try switching to <strong>All</strong> checked combinations or clearing your search filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((y) => (
            <article
              key={y.id}
              className={`rounded-2xl border p-5 flex flex-col gap-3 transition-colors ${
                y.present
                  ? 'border-[#e6e0d5] bg-white'
                  : 'border-[#ebe5da] bg-[#faf8f4]/70 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-[10px] uppercase tracking-[0.1em] font-semibold px-2 py-0.5 rounded-full border ${categoryBadgeClass(y.category)}`}>
                      {y.category}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${strengthBadgeClass(y)}`}>
                      {y.present ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <MinusCircle className="w-3 h-3" />
                      )}
                      <span>
                        {!y.present
                          ? 'Not Formed'
                          : y.cancelled
                            ? 'Cancelled (Bhanga)'
                            : y.strength}
                      </span>
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#1a1815] leading-snug">
                    {y.name}
                    {y.sanskrit && (
                      <span className="ml-2 text-xs font-sans font-normal text-[#827b71]">
                        {y.sanskrit}
                      </span>
                    )}
                  </h3>
                </div>
                <div className="flex -space-x-1 shrink-0 pt-1">
                  {y.planets.map((pid) => (
                    <PlanetOrb key={pid} id={pid} size={22} mode={colorMode} />
                  ))}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#58524a]">{y.description}</p>

              {(y.rule || y.trigger) && (
                <div className="mt-auto rounded-xl bg-[#faf8f4] border border-[#eee8dc] px-3 py-2 space-y-1 text-[11px]">
                  {y.rule && (
                    <p className="text-[#827b71]">
                      <strong className="text-[#58524a]">Rule:</strong> {y.rule}
                    </p>
                  )}
                  {y.trigger && (
                    <p className="text-[#58524a]">
                      <strong className="text-[#7c5d29]">In Your Chart:</strong> {y.trigger}
                    </p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
