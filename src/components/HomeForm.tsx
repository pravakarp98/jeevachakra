'use client';

import React, { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronDown,
  Clock,
  Compass,
  Globe,
  Loader2,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { BrandMark } from './ChartIcons';
import { PlanetOrb } from './PlanetOrb';
import { ThemeToggle } from './ThemeToggle';
import {
  SAMPLE_CHARTS,
  formatCityLabel,
  searchOfflineCities,
} from '@/lib/cities';
import { LOCALES, LocaleId, getTranslations, readStoredLocale, writeStoredLocale } from '@/lib/i18n';
import { SavedChartEntry, deleteSavedChart, loadSavedCharts } from '@/lib/saved-charts';
import { buildChartQuery, formatCoords, parseBirthInputFromParams } from '@/lib/timezone';
import { AyanamsaId, BirthInput, CityOption, NodeMode, PlanetId } from '@/lib/types';

const SHOWCASE_PLANETS: PlanetId[] = [
  'Sun',
  'Moon',
  'Mars',
  'Mercury',
  'Jupiter',
  'Venus',
  'Saturn',
  'Uranus',
  'Neptune',
];

export function HomeForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('1998-05-14');
  const [time, setTime] = useState('08:30:00');
  const [selectedCity, setSelectedCity] = useState<CityOption>({
    name: 'New Delhi',
    admin: 'Delhi',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    source: 'offline',
  });
  const [placeQuery, setPlaceQuery] = useState('New Delhi, Delhi, India');
  const [suggestions, setSuggestions] = useState<CityOption[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showPrecision, setShowPrecision] = useState(false);
  const [ayanamsa, setAyanamsa] = useState<AyanamsaId>('lahiri');
  const [nodeMode, setNodeMode] = useState<NodeMode>('true');
  const [includeOuter, setIncludeOuter] = useState(true);
  const [latOverride, setLatOverride] = useState('28.6139');
  const [lonOverride, setLonOverride] = useState('77.2090');
  const [tzOverride, setTzOverride] = useState('Asia/Kolkata');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [locale, setLocale] = useState<LocaleId>('en');
  const [savedCharts, setSavedCharts] = useState<SavedChartEntry[]>([]);

  const t = getTranslations(locale);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const skipNextFetchRef = useRef(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLocale(readStoredLocale());
      setSavedCharts(loadSavedCharts());
      // Pre-fill form when navigated via "Edit" button from /chart (?name=...&dob=...)
      const sp = new URLSearchParams(window.location.search);
      if (sp.has('dob') && sp.has('lat')) {
        const obj: Record<string, string> = {};
        sp.forEach((v, k) => {
          obj[k] = v;
        });
        const parsed = parseBirthInputFromParams(obj);
        if (parsed) {
          skipNextFetchRef.current = true;
          setName(parsed.name);
          setDob(parsed.dob);
          setTime(parsed.time);
          setPlaceQuery(parsed.place);
          setLatOverride(parsed.latitude.toFixed(4));
          setLonOverride(parsed.longitude.toFixed(4));
          setTzOverride(parsed.timezone);
          setAyanamsa(parsed.ayanamsa);
          setNodeMode(parsed.nodeMode);
          setIncludeOuter(parsed.includeOuter);
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Merge offline instant city matches with Open-Meteo global geocoding results
  useEffect(() => {
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }
    const q = placeQuery.trim();
    const offline = searchOfflineCities(q, 6);

    if (q.length < 2) {
      const t = window.setTimeout(() => {
        setSuggestions(offline);
        setIsSearching(false);
      }, 0);
      return () => window.clearTimeout(t);
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSuggestions(offline);
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error('Geocoding unavailable');
        const json = await res.json();
        const remote: CityOption[] = Array.isArray(json.results)
          ? json.results
              .filter(
                (r: Record<string, unknown>) =>
                  typeof r.latitude === 'number' && typeof r.longitude === 'number',
              )
              .map((r: Record<string, unknown>) => ({
                name: String(r.name ?? ''),
                admin: r.admin1 ? String(r.admin1) : undefined,
                country: String(r.country ?? ''),
                latitude: Number(r.latitude),
                longitude: Number(r.longitude),
                timezone: String(r.timezone ?? 'UTC'),
                source: 'open-meteo' as const,
              }))
          : [];

        const seen = new Set<string>();
        const merged: CityOption[] = [];
        for (const item of [...remote, ...offline]) {
          const key = `${item.name.toLowerCase()}-${item.country.toLowerCase()}`;
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(item);
          }
        }
        setSuggestions(merged.slice(0, 8));
      } catch {
        // Offline fallback silently stays active
        setSuggestions(offline);
      } finally {
        setIsSearching(false);
      }
    }, 260);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [placeQuery]);

  const applyCity = (city: CityOption) => {
    skipNextFetchRef.current = true;
    setSelectedCity(city);
    setPlaceQuery(formatCityLabel(city));
    setLatOverride(city.latitude.toFixed(4));
    setLonOverride(city.longitude.toFixed(4));
    setTzOverride(city.timezone);
    setDropdownOpen(false);
    setError(null);
  };

  const applySample = (sample: BirthInput) => {
    skipNextFetchRef.current = true;
    setName(sample.name);
    setDob(sample.dob);
    setTime(sample.time);
    setPlaceQuery(sample.place);
    setSelectedCity({
      name: sample.place.split(',')[0] ?? sample.place,
      country: '',
      latitude: sample.latitude,
      longitude: sample.longitude,
      timezone: sample.timezone,
      source: 'offline',
    });
    setLatOverride(sample.latitude.toFixed(4));
    setLonOverride(sample.longitude.toFixed(4));
    setTzOverride(sample.timezone);
    setAyanamsa(sample.ayanamsa);
    setNodeMode(sample.nodeMode);
    setIncludeOuter(sample.includeOuter);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setError('Please enter a valid date of birth.');
      return;
    }
    const lat = Number.parseFloat(latOverride);
    const lon = Number.parseFloat(lonOverride);
    if (!Number.isFinite(lat) || lat < -66.5 || lat > 66.5) {
      setError('Latitude must be between −66.5° and +66.5°.');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setError('Longitude must be between −180° and +180°.');
      return;
    }

    const input: BirthInput = {
      name: name.trim() || 'Native Birth Chart',
      dob,
      time: time || '12:00:00',
      place: placeQuery.trim() || formatCityLabel(selectedCity),
      latitude: lat,
      longitude: lon,
      timezone: tzOverride.trim() || selectedCity.timezone || 'UTC',
      ayanamsa,
      nodeMode,
      includeOuter,
    };

    const qs = buildChartQuery(input);
    startTransition(() => {
      router.push(`/chart?${qs}`);
    });
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      {/* Minimalist Top Brand Header */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <BrandMark size={30} className="shrink-0" />
          <div className="min-w-0">
            <p className="font-serif text-xl sm:text-2xl font-semibold tracking-tight leading-none text-[#1a1815]">
              Jeevachakra
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#827b71] mt-0.5 truncate">
              Vedic Ephemeris &amp; Birth Chart
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#e6e0d5] bg-white/80 backdrop-blur-sm px-3.5 py-1.5 text-xs text-[#58524a]">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#a67f43]" />
            <span>Free &amp; Open · No Login · D1–D60</span>
          </div>
          <label className="inline-flex items-center gap-1 rounded-full border border-[#e6e0d5] bg-white px-2.5 py-1 text-xs text-[#58524a]">
            <Globe className="w-3.5 h-3.5 text-[#a67f43]" />
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => {
                const next = e.target.value as LocaleId;
                setLocale(next);
                writeStoredLocale(next);
              }}
              className="bg-transparent outline-none cursor-pointer text-xs font-medium"
            >
              {LOCALES.map((l) => (
                <option key={l.id} value={l.id}>{l.short} · {l.native}</option>
              ))}
            </select>
          </label>
          <ThemeToggle compact />
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl mx-auto my-8 sm:my-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Introduction */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e2d8c5] bg-[#f5efe4]/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#7c5d29]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>High-Precision Sidereal Astrology</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl xl:text-[3.5rem] font-semibold leading-[1.06] tracking-[-0.02em] text-[#1a1815]">
            Your birth sky,
            <span className="block text-[#8c6730]">mapped with clarity.</span>
          </h1>

          <p className="text-[15px] sm:text-base leading-relaxed text-[#58524a] max-w-lg">
            Generate a complete Janam Kundli with sub-arcminute sidereal
            longitudes, Lagna, Navamsa, all 16 divisional charts, Vimshottari
            Dasha, Ashtakavarga, and authentic NASA &amp; Oxford planet colors.
          </p>

          {/* True Astronomical Planet Palette Preview Strip */}
          <div className="pt-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#827b71] mb-3">
              True Astronomical Palette
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {SHOWCASE_PLANETS.map((pId, idx) => (
                <motion.div
                  key={pId}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.15 + idx * 0.04, duration: 0.35 }}
                  title={`${pId} — calibrated natural color`}
                  className="flex items-center gap-1.5 rounded-full border border-[#e6e0d5] bg-white/85 px-2.5 py-1 shadow-[0_1px_2px_rgba(26,24,21,0.03)]"
                >
                  <PlanetOrb id={pId} size={15} mode="astronomical" />
                  <span className="text-[11px] font-medium text-[#58524a]">{pId}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sample Charts Quick Fill */}
          <div className="pt-3 border-t border-[#e6e0d5]">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#827b71] mb-2.5">
              Try a verified reference chart
            </p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_CHARTS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => applySample(s.input)}
                  className="group rounded-lg border border-[#e6e0d5] bg-white/75 hover:bg-[#f5efe4] hover:border-[#cbb894] px-3 py-1.5 text-left transition-all duration-200 cursor-pointer"
                >
                  <span className="block text-xs font-semibold text-[#1a1815] group-hover:text-[#7c5d29]">
                    {s.label}
                  </span>
                  <span className="block text-[10.5px] text-[#827b71]">
                    {s.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Right Minimalist Birth Form Card */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <form
            onSubmit={handleSubmit}
            className="relative z-30 rounded-2xl border border-[#e6e0d5] bg-white/95 p-5 sm:p-8 shadow-[0_12px_40px_-20px_rgba(26,24,21,0.14)] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#efeae1] pb-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1a1815]">
                  Birth Details
                </h2>
                <p className="text-xs text-[#827b71] mt-0.5">
                  All calculations open in a dedicated report screen with zero clutter.
                </p>
              </div>
              <Compass className="w-5 h-5 text-[#a67f43] shrink-0" />
            </div>

            {/* Name */}
            <div>
              <label
                htmlFor="birth-name"
                className="flex items-center gap-1.5 text-xs font-medium text-[#58524a] mb-1.5"
              >
                <User className="w-3.5 h-3.5 text-[#a67f43]" />
                <span>Full Name</span>
                <span className="text-[#a8a095] font-normal">(optional)</span>
              </label>
              <input
                id="birth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="w-full rounded-xl border border-[#e0d9cc] bg-[#fcfbf8] px-3.5 py-2.5 text-sm text-[#1a1815] placeholder:text-[#a8a095] focus:bg-white focus:border-[#b08d57] transition-colors"
              />
            </div>

            {/* DOB & Time Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="birth-dob"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#58524a] mb-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#a67f43]" />
                  <span>Date of Birth</span>
                  <span className="text-[#a8a095] font-normal">(MM/DD/YYYY)</span>
                </label>
                <input
                  id="birth-dob"
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full rounded-xl border border-[#e0d9cc] bg-[#fcfbf8] px-3.5 py-2.5 text-sm text-[#1a1815] tabular-nums focus:bg-white focus:border-[#b08d57] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="birth-time"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#58524a] mb-1.5"
                >
                  <Clock className="w-3.5 h-3.5 text-[#a67f43]" />
                  <span>Time of Birth</span>
                  <span className="text-[#a8a095] font-normal">(24h)</span>
                </label>
                <input
                  id="birth-time"
                  type="time"
                  step="1"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-[#e0d9cc] bg-[#fcfbf8] px-3.5 py-2.5 text-sm text-[#1a1815] tabular-nums focus:bg-white focus:border-[#b08d57] transition-colors"
                />
              </div>
            </div>

            {/* Place Search Autocomplete */}
            <div ref={searchBoxRef} className="relative">
              <label
                htmlFor="birth-place"
                className="flex items-center gap-1.5 text-xs font-medium text-[#58524a] mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#a67f43]" />
                <span>Place of Birth</span>
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#a8a095] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="birth-place"
                  type="text"
                  value={placeQuery}
                  onFocus={() => {
                    if (suggestions.length === 0) {
                      setSuggestions(searchOfflineCities(placeQuery, 6));
                    }
                    setDropdownOpen(true);
                  }}
                  onChange={(e) => {
                    setPlaceQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Search city worldwide (e.g., Varanasi, Mumbai, London)"
                  className="w-full rounded-xl border border-[#e0d9cc] bg-[#fcfbf8] pl-10 pr-10 py-2.5 text-sm text-[#1a1815] placeholder:text-[#a8a095] focus:bg-white focus:border-[#b08d57] transition-colors"
                  autoComplete="off"
                />
                {isSearching && (
                  <Loader2 className="w-4 h-4 text-[#a67f43] animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                )}
              </div>

              <AnimatePresence>
                {dropdownOpen && suggestions.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 1, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.12 }}
                    role="listbox"
                    className="absolute z-50 mt-1.5 w-full max-h-[240px] overflow-auto rounded-xl border border-[#e0d9cc] bg-white shadow-2xl divide-y divide-[#f3efe8]"
                  >
                    {suggestions.map((city, idx) => (
                      <li key={`${city.name}-${city.latitude}-${idx}`}>
                        <button
                          type="button"
                          onClick={() => applyCity(city)}
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-[#f7f2e8] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#1a1815] truncate">
                              {formatCityLabel(city)}
                            </p>
                            <p className="text-[11px] text-[#827b71] tabular-nums">
                              {formatCoords(city.latitude, city.longitude)} · {city.timezone}
                            </p>
                          </div>
                          {city.source === 'open-meteo' && (
                            <span className="shrink-0 text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#f3efe8] text-[#7c5d29]">
                              Global
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>

              <p className="mt-1.5 text-[11px] text-[#827b71] tabular-nums">
                Selected: {formatCoords(Number(latOverride) || 0, Number(lonOverride) || 0)} · {tzOverride}
              </p>
            </div>

            {/* Collapsible Precision Calculation Settings */}
            <div className="border-t border-[#efeae1] pt-3">
              <button
                type="button"
                onClick={() => setShowPrecision((v) => !v)}
                className="w-full flex items-center justify-between py-1.5 text-xs font-medium text-[#58524a] hover:text-[#1a1815] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#a67f43]" />
                  <span>Precision Ephemeris &amp; Coordinates</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#827b71] transition-transform duration-200 ${showPrecision ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showPrecision && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label htmlFor="ayanamsa" className="block text-[11px] font-medium text-[#58524a] mb-1">
                            Ayanamsa System
                          </label>
                          <select
                            id="ayanamsa"
                            value={ayanamsa}
                            onChange={(e) => setAyanamsa(e.target.value as AyanamsaId)}
                            className="w-full rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 text-xs text-[#1a1815]"
                          >
                            <option value="lahiri">Lahiri / Chitrapaksha (Standard)</option>
                            <option value="kp">Krishnamurti (KP)</option>
                            <option value="raman">B.V. Raman</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="node-mode" className="block text-[11px] font-medium text-[#58524a] mb-1">
                            Lunar Nodes (Rahu / Ketu)
                          </label>
                          <select
                            id="node-mode"
                            value={nodeMode}
                            onChange={(e) => setNodeMode(e.target.value as NodeMode)}
                            className="w-full rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-2 text-xs text-[#1a1815]"
                          >
                            <option value="true">True Osculating Node</option>
                            <option value="mean">Mean Lunar Node (Meeus)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label htmlFor="lat-override" className="block text-[11px] font-medium text-[#58524a] mb-1">
                            Latitude (+N / −S)
                          </label>
                          <input
                            id="lat-override"
                            type="number"
                            step="0.0001"
                            value={latOverride}
                            onChange={(e) => setLatOverride(e.target.value)}
                            className="w-full rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="lon-override" className="block text-[11px] font-medium text-[#58524a] mb-1">
                            Longitude (+E / −W)
                          </label>
                          <input
                            id="lon-override"
                            type="number"
                            step="0.0001"
                            value={lonOverride}
                            onChange={(e) => setLonOverride(e.target.value)}
                            className="w-full rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-1.5 text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label htmlFor="tz-override" className="block text-[11px] font-medium text-[#58524a] mb-1">
                            IANA Timezone
                          </label>
                          <input
                            id="tz-override"
                            type="text"
                            value={tzOverride}
                            onChange={(e) => setTzOverride(e.target.value)}
                            className="w-full rounded-lg border border-[#e0d9cc] bg-[#fcfbf8] px-3 py-1.5 text-xs font-mono"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2.5 text-xs text-[#58524a] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={includeOuter}
                          onChange={(e) => setIncludeOuter(e.target.checked)}
                          className="h-4 w-4 accent-[#a67f43] rounded"
                        />
                        <span>Include outer planets (Uranus, Neptune, Pluto) with Oxford/NASA true colors</span>
                      </label>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </p>
            )}

            {/* Primary Generate CTA */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full group flex items-center justify-center gap-2.5 rounded-xl bg-[#1a1815] hover:bg-[#2c2822] active:scale-[0.99] text-[#faf8f4] px-5 py-3.5 text-sm font-medium tracking-wide transition-all duration-200 shadow-sm cursor-pointer disabled:opacity-70"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#d8bd8c]" />
                  <span>Calculating ephemeris…</span>
                </>
              ) : (
                <>
                  <span>{t.generateBtn}</span>
                  <ArrowRight className="w-4 h-4 text-[#d8bd8c] transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          {/* Local Browser Saved Charts (No Account Needed) */}
          {savedCharts.length > 0 && (
            <div className="relative z-0 mt-4 rounded-2xl border border-[#e6e0d5] bg-white/90 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7c5d29]">
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{t.savedChartsTitle} ({savedCharts.length})</span>
                </p>
                <span className="text-[10.5px] text-[#827b71]">Stored locally in browser</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {savedCharts.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[#ebe5da] bg-[#fcfbf8] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const qs = buildChartQuery(entry.input);
                        startTransition(() => {
                          router.push(`/chart?${qs}`);
                        });
                      }}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#1a1815] truncate">{entry.label}</p>
                      <p className="text-[10.5px] text-[#827b71] truncate tabular-nums">
                        {entry.input.dob} · {entry.input.place.split(',')[0]}
                      </p>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => applySample(entry.input)}
                        className="text-[10.5px] px-2 py-0.5 rounded bg-white border border-[#e6e0d5] hover:bg-[#f5efe4] text-[#58524a] cursor-pointer"
                      >
                        {t.editChart}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${entry.label}`}
                        onClick={() => setSavedCharts(deleteSavedChart(entry.id))}
                        className="p-1 rounded text-[#827b71] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.section>
      </main>

      {/* Subtle Footer */}
      <footer className="w-full max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 border-t border-[#e6e0d5]/80 text-[11px] text-[#827b71]">
        <p>Jeevachakra · Computed locally with astronomical precision (astronomy-engine + IAU P03 precession).</p>
        <p>Planetary &amp; Yogatara colors: NASA natural-color imagery, Oxford (2024) ice-giant study, sRGB blackbody spectra.</p>
      </footer>
    </div>
  );
}
