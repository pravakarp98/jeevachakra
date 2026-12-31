'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  Globe,
  Maximize2,
  Palette,
  Pencil,
  Printer,
  Share2,
  Sparkles,
  SunMedium,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { PLANET_META, RASHIS, getPlanetTextColorVar } from '@/lib/celestial-data';
import { LOCALES, LocaleId, getTranslations, readStoredLocale, writeStoredLocale } from '@/lib/i18n';
import { isChartSaved, saveChartLocally } from '@/lib/saved-charts';
import { buildChartQuery, formatCoords } from '@/lib/timezone';
import {
  computeAvakahada,
  computeBhavaChalitTable,
  computeJaiminiExtras,
  computeKpHierarchy,
  computePanchadhaMaitri,
  computePrastharashtakavarga,
  computeShadbalaAndBhavabala,
  computeShodashvargaSummary,
  computeUpagrahas,
  computeWesternAspects,
} from '@/lib/vedic-extensions';
import {
  ChartStyle,
  ColorMode,
  DivisionalChart,
  KundliReport,
  PlanetId,
  PlanetPosition,
} from '@/lib/types';
import {
  AtmakarakaIcon,
  BrandMark,
  LagnaIcon,
  MoonRashiIcon,
  NakshatraStarIcon,
  SunRashiIcon,
  TithiPhaseIcon,
} from './ChartIcons';
import { KundliChart } from './KundliChart';
import { PlanetOrb } from './PlanetOrb';
import { ChartDetailModal, PlanetDetailModal } from './ReportModals';
import { ChartExportButtons } from './ChartExportButton';
import { ThemeToggle } from './ThemeToggle';
import { PRINT_PRESETS, PrintDialog, PrintSectionId } from './PrintDialog';
import { PrintableReport } from './PrintableReport';
import { ReportsTab } from './tabs/ReportsTab';
import { ChartsExtrasTab } from './tabs/ChartsExtrasTab';
import { StrengthsTab } from './tabs/StrengthsTab';
import { DashaTab } from './tabs/DashaTab';
import { TimingTab } from './tabs/TimingTab';
import { SystemsTab } from './tabs/SystemsTab';
import { YogasTab } from './tabs/YogasTab';

type TabGroup = 'overview' | 'reports' | 'charts' | 'strengths' | 'yogas' | 'dasha' | 'timing' | 'systems';

const CHART_STYLES: Array<{ id: ChartStyle; label: string }> = [
  { id: 'north', label: 'North' },
  { id: 'south', label: 'South' },
  { id: 'east', label: 'East' },
  { id: 'wheel', label: 'Sky Wheel' },
];

function formatHours(h: number): string {
  const norm = ((h % 24) + 24) % 24;
  const hh = Math.floor(norm);
  const mm = Math.floor((norm - hh) * 60);
  const ss = Math.floor(((norm - hh) * 60 - mm) * 60);
  return `${String(hh).padStart(2, '0')}h ${String(mm).padStart(2, '0')}m ${String(ss).padStart(2, '0')}s`;
}

function dignityBadgeClass(dignity: PlanetPosition['dignity']): string {
  switch (dignity) {
    case 'Exalted':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Moolatrikona':
    case 'Own Sign':
      return 'bg-[#f5efe4] text-[#7c5d29] border-[#e2d4b8]';
    case 'Friend':
    case 'Great Friend':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Debilitated':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'Enemy':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-[#f5f3ef] text-[#58524a] border-[#e6e0d5]';
  }
}

export function ReportView({ report }: { report: KundliReport }) {
  const [activeGroup, setActiveGroup] = useState<TabGroup>('overview');
  const [chartStyle, setChartStyle] = useState<ChartStyle>('north');
  const [colorMode, setColorMode] = useState<ColorMode>('astronomical');
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetId | null>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetPosition | null>(null);
  const [expandedChart, setExpandedChart] = useState<DivisionalChart | null>(null);
  const [openMahaIdx, setOpenMahaIdx] = useState<number>(0);
  const [openAntarKey, setOpenAntarKey] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [locale, setLocale] = useState<LocaleId>('en');
  const [printOpen, setPrintOpen] = useState(false);
  const [printReady, setPrintReady] = useState(false);
  const [printSections, setPrintSections] = useState<Set<PrintSectionId>>(
    () => new Set(PRINT_PRESETS[2].ids), // Default: Essential Kundli
  );

  useEffect(() => {
    const onAfterPrint = () => {
      document.body.classList.remove('is-printing-report');
      setPrintReady(false);
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('afterprint', onAfterPrint);
      document.body.classList.remove('is-printing-report');
    };
  }, []);

  const handleTogglePrintSection = (id: PrintSectionId) => {
    setPrintSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirmPrint = () => {
    setPrintOpen(false);
    setPrintReady(true);
    document.body.classList.add('is-printing-report');
    // Allow React + SVG charts two frames to flush before opening the browser print sheet
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  const d1Ref = useRef<HTMLDivElement | null>(null);
  const d9Ref = useRef<HTMLDivElement | null>(null);
  const t = getTranslations(locale);

  // Compute live clock & read localStorage strictly on client (Next.js 16 safe!)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const current = Date.now();
      setNowMs(current);
      setLocale(readStoredLocale());
      setSaved(isChartSaved(report.input));

      const mIdx = report.dashas.findIndex((d) => current >= Date.parse(d.startIso) && current < Date.parse(d.endIso));
      if (mIdx >= 0) {
        setOpenMahaIdx(mIdx);
        const aIdx = report.dashas[mIdx].antardashas.findIndex(
          (a) => current >= Date.parse(a.startIso) && current < Date.parse(a.endIso),
        );
        if (aIdx >= 0) setOpenAntarKey(`${mIdx}-${aIdx}`);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [report.dashas, report.input]);

  // Derived Vedic & astrological extensions (pure deterministic memoized math)
  const avakahada = useMemo(() => computeAvakahada(report), [report]);
  const maitri = useMemo(() => computePanchadhaMaitri(report), [report]);
  const vargaSummary = useMemo(() => computeShodashvargaSummary(report, maitri), [report, maitri]);
  const { shadbala, bhavabala } = useMemo(() => computeShadbalaAndBhavabala(report, maitri), [report, maitri]);
  const prasthara = useMemo(() => computePrastharashtakavarga(report), [report]);
  const bhavaChalit = useMemo(() => computeBhavaChalitTable(report), [report]);
  const jaimini = useMemo(() => computeJaiminiExtras(report), [report]);
  const upagrahas = useMemo(() => computeUpagrahas(report), [report]);
  const aspects = useMemo(() => computeWesternAspects(report, bhavaChalit.placidusCusps), [report, bhavaChalit.placidusCusps]);

  const { liveDashas, liveActiveDashaSummary } = useMemo(() => {
    if (nowMs === null) {
      return { liveDashas: report.dashas, liveActiveDashaSummary: report.activeDashaSummary };
    }
    let summary: KundliReport['activeDashaSummary'] = null;
    const mapped = report.dashas.map((m) => {
      const mActive = nowMs >= Date.parse(m.startIso) && nowMs < Date.parse(m.endIso);
      const antars = m.antardashas.map((a) => {
        const aActive = nowMs >= Date.parse(a.startIso) && nowMs < Date.parse(a.endIso);
        const prats = a.pratyantardashas.map((p) => ({
          ...p,
          isActive: nowMs >= Date.parse(p.startIso) && nowMs < Date.parse(p.endIso),
        }));
        if (aActive) {
          const ap = prats.find((p) => p.isActive);
          summary = { maha: m.lord, antar: a.lord, pratyantar: ap?.lord ?? a.lord };
        }
        return { ...a, isActive: aActive, pratyantardashas: prats };
      });
      return { ...m, isActive: mActive, antardashas: antars };
    });
    return { liveDashas: mapped, liveActiveDashaSummary: summary };
  }, [report.dashas, report.activeDashaSummary, nowMs]);

  const sunPos = useMemo(() => report.planets.find((p) => p.id === 'Sun') ?? report.planets[0], [report.planets]);
  const moonPos = useMemo(() => report.planets.find((p) => p.id === 'Moon') ?? report.planets[1], [report.planets]);

  const handleSelectPlanetId = (id: PlanetId) => {
    const found = report.allBodies.find((b) => b.id === id) ?? null;
    setSelectedPlanet(found);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSave = () => {
    saveChartLocally(report.input);
    setSaved(true);
  };

  const editHref = `/?${buildChartQuery(report.input)}`;

  const navGroups: Array<{ id: TabGroup; label: string }> = [
    { id: 'overview', label: t.navOverview },
    { id: 'reports', label: t.navReports },
    { id: 'charts', label: t.navCharts },
    { id: 'strengths', label: t.navStrengths },
    { id: 'yogas', label: t.navYogas },
    { id: 'dasha', label: t.navDasha },
    { id: 'timing', label: t.navTiming },
    { id: 'systems', label: t.navSystems },
  ];

  const summaryCards = [
    { key: 'lagna', label: t.lagnaLabel, value: RASHIS[report.lagna.rashi].english, sub: `${RASHIS[report.lagna.rashi].sanskrit} · ${report.lagna.dmsShort}`, meta: `${report.lagna.nakshatra.name} P${report.lagna.pada}`, iconBg: 'bg-[#f5efe4] text-[#8c6730] border-[#e2d4b8]', icon: <LagnaIcon size={20} /> },
    { key: 'moon', label: t.moonRashiLabel, value: report.moonRashi.english, sub: `${report.moonRashi.sanskrit} · ${moonPos.dmsShort}`, meta: `Lord: ${report.moonRashi.lord}`, iconBg: 'bg-[#eef1f5] text-[#4a5568] border-[#d6dde6]', icon: <MoonRashiIcon size={20} /> },
    { key: 'sun', label: t.sunRashiLabel, value: report.sunRashi.english, sub: `${report.sunRashi.sanskrit} · ${sunPos.dmsShort}`, meta: `Lord: ${report.sunRashi.lord}`, iconBg: 'bg-[#fdf4e3] text-[#a16207] border-[#edd9b1]', icon: <SunRashiIcon size={20} /> },
    { key: 'nakshatra', label: t.nakshatraLabel, value: report.panchang.nakshatra.name, sub: `Pada ${report.panchang.nakshatraPada} · Lord ${report.panchang.nakshatra.lord}`, meta: `${report.panchang.nakshatra.yogatara} (${report.panchang.nakshatra.spectralClass})`, iconBg: 'bg-white border-[#e6e0d5]', icon: <NakshatraStarIcon size={20} color={report.panchang.nakshatra.starHex} strokeColor={report.panchang.nakshatra.starBadgeInk} /> },
    { key: 'tithi', label: t.tithiLabel, value: report.panchang.tithiName, sub: report.panchang.paksha, meta: `${report.panchang.illuminationPct}% lit · ${report.panchang.vara}`, iconBg: 'bg-[#f4f2ee] border-[#ded8ce]', icon: <TithiPhaseIcon phaseAngle={report.panchang.moonPhaseAngle} size={22} /> },
    { key: 'ak', label: t.atmakarakaLabel, value: report.atmakaraka.name, sub: `${RASHIS[report.atmakaraka.rashi].english} · ${report.atmakaraka.dmsShort}`, meta: `${report.panchang.yogaName} Yoga`, iconBg: 'bg-[#f3f0ea] text-[#6a4e26] border-[#e0d6c5]', icon: <AtmakarakaIcon size={20} /> },
  ];

  return (
    <>
    <div id="jeevachakra-app-shell" className="min-h-screen flex flex-col">
      {/* Sticky Minimalist Header */}
      <header className="sticky top-0 z-40 border-b border-[#e6e0d5] bg-[#faf8f4]/92 backdrop-blur-md print-hide">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d9d0c1] bg-white hover:bg-[#f5efe4] px-3 py-1.5 text-xs font-medium text-[#1a1815] transition-all shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#8c6730]" />
              <span className="hidden sm:inline">{t.backHome}</span>
            </Link>
            <Link
              href={editHref}
              className="inline-flex items-center gap-1 rounded-full border border-[#e6e0d5] bg-white hover:bg-[#f5efe4] px-2.5 py-1.5 text-xs text-[#58524a] shrink-0"
              title="Edit birth details"
            >
              <Pencil className="w-3.5 h-3.5 text-[#827b71]" />
              <span className="hidden md:inline">{t.editChart}</span>
            </Link>
            <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-[#e6e0d5] min-w-0">
              <BrandMark size={22} className="shrink-0" />
              <span className="font-serif text-lg font-semibold text-[#1a1815] truncate">Jeevachakra</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#e6e0d5] bg-white px-2 py-1 text-xs text-[#58524a]">
              <Globe className="w-3.5 h-3.5 text-[#a67f43]" />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => {
                  const next = e.target.value as LocaleId;
                  setLocale(next);
                  writeStoredLocale(next);
                }}
                className="bg-transparent outline-none cursor-pointer text-[11px] font-medium"
              >
                {LOCALES.map((l) => (
                  <option key={l.id} value={l.id}>{l.short}</option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleSave}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                saved
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-[#e6e0d5] bg-white hover:bg-[#f5efe4] text-[#58524a]'
              }`}
              title="Save chart locally in your browser (no login required)"
            >
              {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5 text-[#a67f43]" />}
              <span className="hidden md:inline">{saved ? t.saved : t.saveChart}</span>
            </button>

            <button
              type="button"
              onClick={() => setColorMode((m) => (m === 'astronomical' ? 'navagraha' : 'astronomical'))}
              title="Switch planet colors between True Astronomical and Traditional Navagraha"
              className="inline-flex items-center gap-1 rounded-full border border-[#e6e0d5] bg-white hover:bg-[#f5efe4] px-2.5 py-1.5 text-xs font-medium text-[#58524a] cursor-pointer"
            >
              <Palette className="w-3.5 h-3.5 text-[#a67f43]" />
              <span className="hidden lg:inline">{colorMode === 'astronomical' ? t.trueColor : t.navagraha}</span>
            </button>

            <ThemeToggle compact />

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 rounded-full border border-[#e6e0d5] bg-white hover:bg-[#f5efe4] px-2.5 py-1.5 text-xs font-medium text-[#58524a] cursor-pointer"
              aria-label="Copy shareable link"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Share2 className="w-3.5 h-3.5 text-[#827b71]" />}
              <span className="hidden lg:inline">{copied ? t.copied : t.share}</span>
            </button>

            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#1a1815] hover:bg-[#2c2822] text-[#faf8f4] px-3 py-1.5 text-xs font-medium cursor-pointer"
              aria-label="Choose sections to print"
            >
              <Printer className="w-3.5 h-3.5 text-[#d8bd8c]" />
              <span className="hidden md:inline">{t.print}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Native Header Banner */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e6e0d5] pb-5"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#a67f43]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Janam Kundli · {report.ayanamsaName}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1a1815] break-words">
              {report.input.name}
            </h1>
            <p className="text-sm text-[#58524a] tabular-nums">
              {report.localDateLabel} · {report.localTimeLabel} ({report.timezoneOffsetLabel}) · {report.input.place}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-[#58524a] tabular-nums">
            <span className="rounded-full border border-[#e6e0d5] bg-white px-3 py-1">{formatCoords(report.input.latitude, report.input.longitude)}</span>
            <span className="rounded-full border border-[#e6e0d5] bg-white px-3 py-1">Ayanamsa {report.ayanamsaDms}</span>
            <span className="rounded-full border border-[#e6e0d5] bg-white px-3 py-1">{report.input.nodeMode === 'true' ? 'True Node' : 'Mean Node'}</span>
          </div>
        </motion.section>

        {/* Top 6 Summary KPI Cards */}
        <section aria-label="Key Birth Chart Summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {summaryCards.map((card, idx) => (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="rounded-2xl border border-[#e6e0d5] bg-white p-4 sm:p-5 flex items-start gap-3.5 shadow-[0_2px_10px_-6px_rgba(26,24,21,0.07)] print-break-inside-avoid"
            >
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${card.iconBg}`}>
                {card.icon}
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#827b71] font-medium">{card.label}</p>
                <p className="font-serif text-xl sm:text-[1.4rem] font-semibold text-[#1a1815] leading-tight truncate">{card.value}</p>
                <p className="text-xs text-[#58524a] tabular-nums truncate">{card.sub}</p>
                <p className="text-[11px] text-[#827b71] truncate">{card.meta}</p>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Clean 7-Group Primary Navigation */}
        <nav aria-label="Report sections" className="print-hide overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="inline-flex items-center gap-0.5 sm:gap-1 rounded-2xl border border-[#e6e0d5] bg-white/85 p-1 min-w-max">
            {navGroups.map((tab) => {
              const isActive = activeGroup === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveGroup(tab.id)}
                  className={`relative px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive ? 'text-[#faf8f4]' : 'text-[#58524a] hover:text-[#1a1815]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activePrimaryGroup"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#1a1815]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active Section Group */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeGroup}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="space-y-6 sm:space-y-8"
          >
            {/* ================= 1. OVERVIEW ================= */}
            {activeGroup === 'overview' && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1a1815]">
                      Primary Charts · Lagna &amp; Navamsa
                    </h2>
                    <p className="text-xs text-[#827b71] mt-0.5">
                      Hover to highlight across charts · click any planet for details · <span className="text-[#9e2a2b]">*</span> Retrograde · <span className="text-[#b45309]">°</span> Combust
                    </p>
                  </div>
                  <div className="inline-flex items-center rounded-xl border border-[#e6e0d5] bg-white p-1 self-start sm:self-auto print-hide">
                    {CHART_STYLES.map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => setChartStyle(cs.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                          chartStyle === cs.id ? 'bg-[#f5efe4] text-[#7c5d29]' : 'text-[#58524a] hover:text-[#1a1815]'
                        }`}
                      >
                        {cs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* D1 & D9 Side-by-Side with PNG/SVG export */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                  {(['D1', 'D9'] as const).map((cid) => {
                    const chart = report.charts[cid];
                    const ref = cid === 'D1' ? d1Ref : d9Ref;
                    return (
                      <div key={cid} className="rounded-2xl border border-[#e6e0d5] bg-white p-4 sm:p-6 shadow-[0_4px_20px_-14px_rgba(26,24,21,0.12)] print-break-inside-avoid">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#a67f43]">
                              {chart.meta.id} · {RASHIS[chart.lagnaRashi].english} Lagna
                            </p>
                            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1a1815]">{chart.meta.title}</h3>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <ChartExportButtons containerRef={ref} filename={`${report.input.name.replace(/\s+/g, '_')}_${cid}`} />
                            <button
                              type="button"
                              onClick={() => setExpandedChart(chart)}
                              aria-label={`Expand ${chart.meta.title}`}
                              className="p-1.5 rounded-lg border border-[#e6e0d5] text-[#58524a] hover:bg-[#f5efe4] cursor-pointer print-hide"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div ref={ref} className="w-full max-w-[460px] mx-auto">
                          <KundliChart
                            chart={chart}
                            style={chartStyle}
                            colorMode={colorMode}
                            hoveredPlanet={hoveredPlanet}
                            selectedPlanet={selectedPlanet?.id ?? null}
                            onHoverPlanet={setHoveredPlanet}
                            onSelectPlanet={handleSelectPlanetId}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Planetary Legend Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {report.allBodies.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onMouseEnter={() => setHoveredPlanet(p.id)}
                      onMouseLeave={() => setHoveredPlanet(null)}
                      onClick={() => setSelectedPlanet(p)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs cursor-pointer ${
                        hoveredPlanet === p.id ? 'bg-[#f5efe4] border-[#b08d57]' : 'bg-white border-[#e6e0d5] hover:border-[#cbb894]'
                      }`}
                    >
                      <PlanetOrb id={p.id} size={14} mode={colorMode} />
                      <span className="font-semibold" style={{ color: getPlanetTextColorVar(p.id, colorMode) }}>{p.code}</span>
                      <span className="text-[#58524a] hidden sm:inline">{p.id === 'Lagna' ? 'Lagna' : p.id}</span>
                    </button>
                  ))}
                </div>

                {/* Active Classical Yogas Quick Highlight Strip */}
                {(() => {
                  const activeHeadline = report.yogas.filter(
                    (y) =>
                      y.category !== 'Dosha' &&
                      !y.cancelled &&
                      y.id !== 'papa-kartari-lagna' &&
                      y.id !== 'guru-chandala' &&
                      y.id !== 'shakata-yoga',
                  );
                  if (!activeHeadline.length) return null;
                  const shown = activeHeadline.slice(0, 7);
                  const remaining = activeHeadline.length - shown.length;
                  return (
                    <section className="rounded-2xl border border-[#e6e0d5] bg-white p-4 sm:p-5 space-y-3 print-break-inside-avoid">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-[#a67f43]" />
                          <h3 className="font-serif text-xl font-semibold text-[#1a1815]">
                            Active Yogas ({activeHeadline.length})
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveGroup('yogas')}
                          className="text-xs font-medium text-[#7c5d29] hover:text-[#1a1815] transition-colors cursor-pointer print-hide"
                        >
                          View all yogas &amp; checks →
                        </button>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {shown.map((y) => (
                          <button
                            key={y.id}
                            type="button"
                            onClick={() => setActiveGroup('yogas')}
                            title={y.description}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d4b8] bg-[#f5efe4] hover:border-[#b08d57] px-3 py-1 text-xs font-medium text-[#7c5d29] cursor-pointer transition-colors"
                          >
                            <span className="flex -space-x-1 shrink-0">
                              {y.planets.slice(0, 2).map((pid) => (
                                <PlanetOrb key={pid} id={pid} size={13} mode={colorMode} />
                              ))}
                            </span>
                            <span>{y.name}</span>
                          </button>
                        ))}
                        {remaining > 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveGroup('yogas')}
                            className="inline-flex items-center rounded-full border border-[#e6e0d5] bg-[#faf8f4] hover:bg-[#f5efe4] px-3 py-1 text-xs font-medium text-[#58524a] cursor-pointer"
                          >
                            +{remaining} more
                          </button>
                        )}
                      </div>
                    </section>
                  );
                })()}

                {/* Enhanced Planetary Positions Table (incl. Star/Sub/SS Lord + Avastha) */}
                <section className="rounded-2xl border border-[#e6e0d5] bg-white overflow-hidden print-break-inside-avoid">
                  <div className="px-5 sm:px-6 py-4 border-b border-[#efeae1] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">Planetary Positions (Sidereal)</h3>
                      <p className="text-xs text-[#827b71]">Includes Nakshatra Lord, KP Sub Lord, Sub-Sub Lord, Avastha, and Twelve-House theme. Click any row to inspect.</p>
                    </div>
                    <span className="text-[11px] font-mono text-[#827b71]">JD {report.julianDayUT.toFixed(4)}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[980px]">
                      <thead className="bg-[#faf8f4] text-[10.5px] uppercase tracking-[0.08em] text-[#827b71] border-b border-[#ece6da]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Body</th>
                          <th className="py-3 px-3 font-semibold">Rashi · Lord</th>
                          <th className="py-3 px-3 font-semibold">Degree</th>
                          <th className="py-3 px-3 font-semibold">Nakshatra · Pada</th>
                          <th className="py-3 px-3 font-semibold">Star / Sub / SS</th>
                          <th className="py-3 px-3 font-semibold">House</th>
                          <th className="py-3 px-3 font-semibold">D9 · Avastha</th>
                          <th className="py-3 px-3 font-semibold">Dignity</th>
                          <th className="py-3 px-4 font-semibold">Flags</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f2eee6]">
                        {report.allBodies.map((p) => {
                          const kp = computeKpHierarchy(p.siderealLongitude);
                          return (
                            <tr
                              key={p.id}
                              onClick={() => setSelectedPlanet(p)}
                              onMouseEnter={() => setHoveredPlanet(p.id)}
                              onMouseLeave={() => setHoveredPlanet(null)}
                              className={`cursor-pointer transition-colors ${hoveredPlanet === p.id ? 'bg-[#faf5ec]' : 'hover:bg-[#fcfaf6]'}`}
                            >
                              <td className="py-2.5 px-4">
                                <div className="flex items-center gap-2">
                                  <PlanetOrb id={p.id} size={20} mode={colorMode} className="shrink-0" />
                                  <div>
                                    <span className="font-semibold text-[#1a1815] block leading-tight">{p.id === 'Lagna' ? 'Lagna' : p.id}</span>
                                    <span className="text-[10.5px] text-[#827b71]">{p.sanskrit}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className="font-medium text-[#1a1815]">{RASHIS[p.rashi].english}</span>
                                <span className="block text-[10.5px] text-[#827b71]">{RASHIS[p.rashi].lord}</span>
                              </td>
                              <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">{p.dms}</td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0 border" style={{ backgroundColor: p.nakshatra.starHex, borderColor: `${p.nakshatra.starBadgeInk}66` }} />
                                  <div>
                                    <span className="font-medium text-[#1a1815]">{p.nakshatra.name}</span> <span className="text-[#827b71]">P{p.pada}</span>
                                    <span className="block text-[10px] text-[#827b71]">{p.nakshatra.yogatara}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap text-[11px] font-mono">
                                <span className="text-[#58524a]">{PLANET_META[kp.starLord].code}</span>
                                <span className="text-[#b5ac9f] mx-0.5">/</span>
                                <span className="font-semibold text-[#7c5d29]">{PLANET_META[kp.subLord].code}</span>
                                <span className="text-[#b5ac9f] mx-0.5">/</span>
                                <span className="text-[#827b71]">{PLANET_META[kp.subSubLord].code}</span>
                              </td>
                              <td className="py-2.5 px-3 max-w-[165px]" title={`House ${p.house} (${report.houses[p.house - 1].label}): ${report.houses[p.house - 1].signification} — ${report.houses[p.house - 1].people} · ${report.houses[p.house - 1].body}`}>
                                <span className="font-mono font-medium">H{p.house}</span>
                                <span className="block text-[10px] text-[#827b71] truncate">{report.houses[p.house - 1].signification}</span>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className="text-[#1a1815]">{RASHIS[p.navamsaRashi].short}</span>
                                <span className="block text-[10.5px] text-[#827b71]">{p.avastha}</span>
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span className={`inline-block text-[10.5px] font-medium px-2 py-0.5 rounded-full border ${dignityBadgeClass(p.dignity)}`}>{p.dignity}</span>
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-1">
                                  {p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">R</span>}
                                  {p.isCombust && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">C</span>}
                                  {p.isVargottama && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">V</span>}
                                  {p.charaKaraka && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#f5efe4] text-[#7c5d29] border border-[#e2d4b8]">{p.charaKaraka}</span>}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* The Twelve Houses Reference Guide */}
                <section className="rounded-2xl border border-[#e6e0d5] bg-white p-5 sm:p-6 space-y-4 print-break-inside-avoid">
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[#1a1815]">The Twelve Houses</h3>
                    <p className="text-xs text-[#827b71] mt-0.5">What each house represents — core themes, people, body region, and planets placed there.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {report.houses.map((h) => (
                      <div key={`ref-h-${h.house}`} className="rounded-xl border border-[#ece6da] bg-[#fcfbf8] p-3.5 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a67f43]">{h.house} · {h.label}</span>
                          <span className="text-[10.5px] text-[#827b71]">{h.rashi.short}</span>
                        </div>
                        <p className="text-xs font-semibold text-[#1a1815] leading-snug">{h.signification}</p>
                        <p className="text-[11px] text-[#58524a] leading-snug">{h.people} <span className="text-[#a8a095] mx-0.5">·</span> {h.body}</p>
                        {h.occupants.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1 pt-1.5 mt-auto border-t border-[#efeae1]">
                            {h.occupants.map((pid) => (
                              <button key={pid} type="button" onClick={() => handleSelectPlanetId(pid)} className="inline-flex items-center gap-1 rounded-full bg-white border border-[#e6e0d5] hover:border-[#b08d57] px-1.5 py-0.5 text-[10px] font-medium cursor-pointer">
                                <PlanetOrb id={pid} size={12} mode={colorMode} />
                                <span>{PLANET_META[pid].code}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Avakahada Chakra + Birth Panchang + Solar Timings */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 print-break-inside-avoid">
                  <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
                    <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Avakahada Chakra</h3>
                    <dl className="grid grid-cols-2 gap-2 text-xs">
                      {[
                        ['Paya', avakahada.paya],
                        ['Varna', avakahada.varna],
                        ['Vashya', avakahada.vashya],
                        ['Yoni', avakahada.yoni],
                        ['Gana', avakahada.gana],
                        ['Nadi', avakahada.nadi],
                        ['Tatva', avakahada.tatva],
                        ['Name Syllable', avakahada.nameSyllable],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] px-2.5 py-2">
                          <dt className="text-[10px] text-[#827b71]">{k}</dt>
                          <dd className="font-semibold text-[#1a1815] truncate">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Birth Panchang</h3>
                      <TithiPhaseIcon phaseAngle={report.panchang.moonPhaseAngle} size={24} />
                    </div>
                    <dl className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[10px] text-[#827b71]">Tithi</dt>
                        <dd className="font-semibold text-[#1a1815]">{report.panchang.paksha} {report.panchang.tithiName}</dd>
                      </div>
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[10px] text-[#827b71]">Vara</dt>
                        <dd className="font-semibold text-[#1a1815]">{report.panchang.vara} · {report.panchang.varaSanskrit}</dd>
                      </div>
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[10px] text-[#827b71]">Nitya Yoga</dt>
                        <dd className="font-semibold text-[#1a1815]">{report.panchang.yogaName}</dd>
                      </div>
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[10px] text-[#827b71]">Karana</dt>
                        <dd className="font-semibold text-[#1a1815]">{report.panchang.karanaName}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-2xl border border-[#e6e0d5] bg-white p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-semibold text-[#1a1815]">Solar &amp; Ephemeris</h3>
                      <SunMedium className="w-4 h-4 text-[#a67f43]" />
                    </div>
                    <dl className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[#827b71] flex items-center gap-1"><Sunrise className="w-3 h-3" /> Rise / Set</dt>
                        <dd className="font-mono font-medium text-[#1a1815]">{report.panchang.sunriseLocal ?? '—'}</dd>
                        <dd className="font-mono text-[#58524a] flex items-center gap-1"><Sunset className="w-3 h-3" />{report.panchang.sunsetLocal ?? '—'}</dd>
                      </div>
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[#827b71]">Rahu Kalam</dt>
                        <dd className="font-mono font-medium text-[#1a1815]">{report.panchang.rahuKalam ?? '—'}</dd>
                        <dd className="font-mono text-emerald-700">{report.panchang.abhijitMuhurta ?? '—'}</dd>
                      </div>
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[#827b71]">LMT / LST</dt>
                        <dd className="font-mono text-[#1a1815]">{report.panchang.localMeanTime}</dd>
                        <dd className="font-mono text-[#58524a]">{formatHours(report.lstHours)}</dd>
                      </div>
                      <div className="rounded-lg bg-[#faf8f4] border border-[#eee8dc] p-2.5">
                        <dt className="text-[#827b71]">Obliquity / MC</dt>
                        <dd className="font-mono text-[#1a1815]">ε {report.obliquityDeg.toFixed(3)}°</dd>
                        <dd className="font-mono text-[#58524a]">MC {report.mcSiderealDeg.toFixed(2)}°</dd>
                      </div>
                    </dl>
                  </div>
                </section>
              </>
            )}

            {/* ================= 2. REPORTS (Life, Lagna, Moon/Nak, Numerology) ================= */}
            {activeGroup === 'reports' && (
              <ReportsTab
                report={report}
                avakahada={avakahada}
                jaimini={jaimini}
                colorMode={colorMode}
                activeDashaSummary={liveActiveDashaSummary}
              />
            )}

            {/* ================= 3. CHARTS (19 Vargas, Matrix, Chalit, Jaimini, Upagrahas, SBC) ================= */}
            {activeGroup === 'charts' && (
              <ChartsExtrasTab
                report={report}
                chartStyle={chartStyle}
                colorMode={colorMode}
                vargaSummary={vargaSummary}
                bhavaChalit={bhavaChalit}
                jaimini={jaimini}
                upagrahas={upagrahas}
                onChartStyleChange={setChartStyle}
                onExpandChart={setExpandedChart}
              />
            )}

            {/* ================= 4. STRENGTHS (Ashtakavarga, Shadbala, Maitri, Aspects, Yogas) ================= */}
            {activeGroup === 'strengths' && (
              <StrengthsTab
                report={report}
                colorMode={colorMode}
                shadbala={shadbala}
                bhavabala={bhavabala}
                maitri={maitri}
                prasthara={prasthara}
                aspects={aspects}
              />
            )}

            {/* ================= 5. YOGAS (Classical BPHS Yogas & Checks) ================= */}
            {activeGroup === 'yogas' && (
              <YogasTab report={report} colorMode={colorMode} />
            )}

            {/* ================= 5. DASHA (Vimshottari, Yogini, Chara) ================= */}
            {activeGroup === 'dasha' && (
              <DashaTab
                report={report}
                colorMode={colorMode}
                liveDashas={liveDashas}
                liveActiveSummary={liveActiveDashaSummary}
                nowMs={nowMs}
                openMahaIdx={openMahaIdx}
                setOpenMahaIdx={setOpenMahaIdx}
                openAntarKey={openAntarKey}
                setOpenAntarKey={setOpenAntarKey}
              />
            )}

            {/* ================= 6. TIMING (Transit, Sade Sati, Varshaphal) ================= */}
            {activeGroup === 'timing' && (
              <TimingTab report={report} chartStyle={chartStyle} colorMode={colorMode} nowMs={nowMs} />
            )}

            {/* ================= 7. SYSTEMS (KP, Lal Kitab, Milan, Colors & Stars) ================= */}
            {activeGroup === 'systems' && (
              <SystemsTab report={report} colorMode={colorMode} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 mt-4 border-t border-[#e6e0d5] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#827b71]">
        <p>Jeevachakra · 100% free &amp; local — no account, no login, zero remedies.</p>
        <p>Sub-arcminute sidereal ephemeris ({report.ayanamsaName}) · NASA &amp; Oxford (2024) natural colors.</p>
      </footer>

      <PlanetDetailModal planet={selectedPlanet} colorMode={colorMode} onClose={() => setSelectedPlanet(null)} />
      <ChartDetailModal chart={expandedChart} style={chartStyle} colorMode={colorMode} onStyleChange={setChartStyle} onClose={() => setExpandedChart(null)} />
      <PrintDialog
        open={printOpen}
        selected={printSections}
        chartStyle={chartStyle}
        colorMode={colorMode}
        onToggle={handleTogglePrintSection}
        onApplyPreset={(ids) => setPrintSections(new Set(ids))}
        onChartStyleChange={setChartStyle}
        onColorModeChange={setColorMode}
        onConfirmPrint={handleConfirmPrint}
        onClose={() => setPrintOpen(false)}
      />
    </div>

    {/* Dedicated flat A4 print-only tree rendered outside Framer Motion & overflow wrappers */}
    {(printOpen || printReady) && (
      <PrintableReport
        report={report}
        sections={printSections}
        chartStyle={chartStyle}
        colorMode={colorMode}
        avakahada={avakahada}
        maitri={maitri}
        vargaSummary={vargaSummary}
        shadbala={shadbala}
        bhavabala={bhavabala}
        bhavaChalit={bhavaChalit}
        jaimini={jaimini}
        upagrahas={upagrahas}
        aspects={aspects}
        liveDashas={liveDashas}
        nowMs={nowMs}
      />
    )}
    </>
  );
}
