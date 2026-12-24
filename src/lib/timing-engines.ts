import * as Astronomy from 'astronomy-engine';
import { DateTime } from 'luxon';
import { CLASSICAL_GRAHAS, RASHIS, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS } from './celestial-data';
import { calculateKundli, formatDms, houseDistance, norm360 } from './astro-engine';
import { BirthInput, ClassicalGrahaId, KundliReport, PlanetId } from './types';

const MS_PER_DAY = 86_400_000;

// Classical Gochara (transit from Moon) favorable houses
const FAVORABLE_FROM_MOON: Record<ClassicalGrahaId, number[]> = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
};

export interface TransitRow {
  id: PlanetId;
  rashi: number;
  rashiName: string;
  dmsShort: string;
  isRetrograde: boolean;
  fromLagna: number;
  fromMoon: number;
  favorable: boolean;
  note: string;
}

export interface TransitReport {
  dateLabel: string;
  transitReport: KundliReport;
  rows: TransitRow[];
  doubleTransitHouses: number[];
}

export function computeTransitReport(
  natal: KundliReport,
  targetIsoDate: string, // YYYY-MM-DD
): TransitReport {
  const transitInput: BirthInput = {
    ...natal.input,
    name: `Transit · ${targetIsoDate}`,
    dob: targetIsoDate,
    time: '12:00:00',
    includeOuter: natal.input.includeOuter,
  };
  const tReport = calculateKundli(transitInput);
  const sat = tReport.planets.find((p) => p.id === 'Saturn')!;
  const jup = tReport.planets.find((p) => p.id === 'Jupiter')!;

  const satHouses = [sat.rashi, ...sat.aspectsHouses.map((h) => (tReport.lagna.rashi + h - 1) % 12)]
    .map((r) => houseDistance(natal.lagna.rashi, r));
  const jupHouses = [jup.rashi, ...jup.aspectsHouses.map((h) => (tReport.lagna.rashi + h - 1) % 12)]
    .map((r) => houseDistance(natal.lagna.rashi, r));
  const doubleTransitHouses = Array.from(
    new Set(satHouses.filter((h) => jupHouses.includes(h))),
  ).sort((a, b) => a - b);

  const rows: TransitRow[] = tReport.planets.map((p) => {
    const id = p.id as ClassicalGrahaId;
    const fromLagna = houseDistance(natal.lagna.rashi, p.rashi);
    const fromMoon = houseDistance(natal.moonRashi.index, p.rashi);
    const favorable = FAVORABLE_FROM_MOON[id].includes(fromMoon);
    return {
      id: p.id,
      rashi: p.rashi,
      rashiName: RASHIS[p.rashi].english,
      dmsShort: p.dmsShort,
      isRetrograde: p.isRetrograde,
      fromLagna,
      fromMoon,
      favorable,
      note: favorable
        ? `Supportive ${fromMoon}th from Moon`
        : `Reflective / demanding ${fromMoon}th from Moon`,
    };
  });

  return {
    dateLabel: targetIsoDate,
    transitReport: tReport,
    rows,
    doubleTransitHouses,
  };
}

// ==================== 2. SHANI SADE SATI & DHAIYA TIMELINE ====================

function saturnSiderealLongitude(date: Date, ayanamsaDeg: number): number {
  const vec = Astronomy.GeoVector(Astronomy.Body.Saturn, date, true);
  const ecl = Astronomy.Ecliptic(vec);
  return norm360(ecl.elon - ayanamsaDeg);
}

export interface SadeSatiPeriod {
  phase: 'Rising (12th)' | 'Peak (1st)' | 'Setting (2nd)' | 'Kantaka Dhaiya (4th)' | 'Ashtama Dhaiya (8th)';
  rashi: string;
  startLabel: string;
  endLabel: string;
  startMs: number;
  endMs: number;
  summary: string;
}

export function computeSadeSatiTimeline(natal: KundliReport, birthYear: number): SadeSatiPeriod[] {
  const moonRashi = natal.moonRashi.index;
  const startYear = birthYear;
  const endYear = birthYear + 90;
  const fmt = (ms: number) => DateTime.fromMillis(ms, { zone: 'utc' }).toFormat('LLL yyyy');

  const phaseForHouse = (h: number): SadeSatiPeriod['phase'] | null => {
    if (h === 12) return 'Rising (12th)';
    if (h === 1) return 'Peak (1st)';
    if (h === 2) return 'Setting (2nd)';
    if (h === 4) return 'Kantaka Dhaiya (4th)';
    if (h === 8) return 'Ashtama Dhaiya (8th)';
    return null;
  };

  const summaryForPhase: Record<SadeSatiPeriod['phase'], string> = {
    'Rising (12th)': 'Saturn enters 12th from Moon — subtle shifts in expenses, sleep, travel, and priorities.',
    'Peak (1st)': 'Saturn crosses natal Moon — deeper personal accountability, patience, and restructuring.',
    'Setting (2nd)': 'Saturn moves through 2nd from Moon — stabilizing finances, speech, and family foundations.',
    'Kantaka Dhaiya (4th)': '2.5-year Saturn transit 4th from Moon — focus on home, career duties, and inner steadiness.',
    'Ashtama Dhaiya (8th)': '2.5-year Saturn transit 8th from Moon — pacing, resilience, and long-term transformation.',
  };

  // Sample Saturn every 30 days across 90 years and refine boundaries
  const stepMs = 30 * MS_PER_DAY;
  let t = Date.UTC(startYear, 0, 1);
  const endMsLimit = Date.UTC(endYear, 11, 31);

  const periods: SadeSatiPeriod[] = [];
  let currentPhase: SadeSatiPeriod['phase'] | null = null;
  let currentRashi = -1;
  let phaseStart = t;

  while (t <= endMsLimit) {
    // Adjust ayanamsa slowly (~50.29"/year) relative to birth epoch
    const yearsFromBirth = (t - Date.parse(natal.utcIso)) / (365.2425 * MS_PER_DAY);
    const approxAyan = natal.ayanamsaDeg + (yearsFromBirth * 50.29) / 3600;
    const sLon = saturnSiderealLongitude(new Date(t), approxAyan);
    const sRashi = Math.floor(sLon / 30);
    const hFromMoon = houseDistance(moonRashi, sRashi);
    const phase = phaseForHouse(hFromMoon);

    if (phase !== currentPhase) {
      if (currentPhase && t - phaseStart > 60 * MS_PER_DAY) {
        periods.push({
          phase: currentPhase,
          rashi: RASHIS[currentRashi].english,
          startLabel: fmt(phaseStart),
          endLabel: fmt(t),
          startMs: phaseStart,
          endMs: t,
          summary: summaryForPhase[currentPhase],
        });
      }
      currentPhase = phase;
      currentRashi = sRashi;
      phaseStart = t;
    }

    t += stepMs;
  }

  if (currentPhase) {
    periods.push({
      phase: currentPhase,
      rashi: RASHIS[currentRashi].english,
      startLabel: fmt(phaseStart),
      endLabel: fmt(endMsLimit),
      startMs: phaseStart,
      endMs: endMsLimit,
      summary: summaryForPhase[currentPhase],
    });
  }

  return periods;
}

// ==================== 3. VARSHAPHAL (TAJIK ANNUAL HOROSCOPE) ====================

export interface VarshaphalReport {
  targetYear: number;
  age: number;
  solarReturnLocal: string;
  annualChart: KundliReport;
  munthaRashi: number;
  munthaHouse: number;
  yearLord: ClassicalGrahaId;
  muddaDasha: Array<{ lord: ClassicalGrahaId; startLabel: string; endLabel: string; days: number }>;
  sahams: Array<{ name: string; sign: string; degree: string; house: number }>;
}

function signedLonDiff(a: number, b: number): number {
  let d = norm360(a) - norm360(b);
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function computeVarshaphal(natal: KundliReport, targetYear: number): VarshaphalReport {
  const birthYear = Number.parseInt(natal.input.dob.slice(0, 4), 10);
  const age = Math.max(0, targetYear - birthYear);
  const natalSunLon = natal.planets.find((p) => p.id === 'Sun')!.siderealLongitude;

  // Find exact UTC instant when sidereal Sun equals natalSunLon around the birthday in targetYear
  const bMonth = Number.parseInt(natal.input.dob.slice(5, 7), 10);
  const bDay = Number.parseInt(natal.input.dob.slice(8, 10), 10);
  let guessMs = Date.UTC(targetYear, bMonth - 1, bDay, 12, 0, 0);
  const targetAyan = natal.ayanamsaDeg + (age * 50.29) / 3600;

  for (let i = 0; i < 10; i++) {
    const sunTrop = norm360(Astronomy.SunPosition(new Date(guessMs)).elon);
    const sunSid = norm360(sunTrop - targetAyan);
    const err = signedLonDiff(natalSunLon, sunSid);
    guessMs += (err / 0.985647) * MS_PER_DAY;
    if (Math.abs(err) < 0.0005) break;
  }

  const returnDt = DateTime.fromMillis(guessMs, { zone: natal.input.timezone });
  const annualInput: BirthInput = {
    ...natal.input,
    name: `${natal.input.name} · Varshaphal ${targetYear}`,
    dob: returnDt.toFormat('yyyy-MM-dd'),
    time: returnDt.toFormat('HH:mm:ss'),
  };
  const annualChart = calculateKundli(annualInput);

  // Muntha progresses 1 sign per year from natal Lagna
  const munthaRashi = (natal.lagna.rashi + age) % 12;
  const munthaHouse = houseDistance(annualChart.lagna.rashi, munthaRashi);

  // Varsheshwara (simplified Panchadhikari selector: Muntha lord / Annual Lagna lord / Natal Lagna lord)
  const munthaLord = RASHIS[munthaRashi].lord;
  const yearLord: ClassicalGrahaId = munthaLord;

  // Mudda Dasha (365.25 days scaled from Vimshottari starting from annual Moon)
  const annualMoon = annualChart.planets.find((p) => p.id === 'Moon')!;
  const startIdx = annualMoon.nakshatra.index % 9;
  const fmt = (ms: number) => DateTime.fromMillis(ms, { zone: 'utc' }).toFormat('dd LLL yyyy');
  let cursor = guessMs;
  const muddaDasha = Array.from({ length: 9 }, (_, i) => {
    const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const days = (VIMSHOTTARI_YEARS[lord] / 120) * 365.25;
    const end = cursor + days * MS_PER_DAY;
    const row = {
      lord,
      startLabel: fmt(cursor),
      endLabel: fmt(end),
      days: Number(days.toFixed(1)),
    };
    cursor = end;
    return row;
  });

  // Key Tajik Sahams (sensitive points)
  const asc = annualChart.lagna.siderealLongitude;
  const sun = annualChart.planets.find((p) => p.id === 'Sun')!.siderealLongitude;
  const moon = annualMoon.siderealLongitude;
  const merc = annualChart.planets.find((p) => p.id === 'Mercury')!.siderealLongitude;
  const jup = annualChart.planets.find((p) => p.id === 'Jupiter')!.siderealLongitude;
  const ven = annualChart.planets.find((p) => p.id === 'Venus')!.siderealLongitude;
  const sat = annualChart.planets.find((p) => p.id === 'Saturn')!.siderealLongitude;
  const mar = annualChart.planets.find((p) => p.id === 'Mars')!.siderealLongitude;
  const isDay = returnDt.hour >= 6 && returnDt.hour < 18;

  const sahamDefs = [
    { name: 'Punya (Fortune)', lon: isDay ? asc + moon - sun : asc + sun - moon },
    { name: 'Vidya (Learning)', lon: isDay ? asc + sun - moon : asc + moon - sun },
    { name: 'Yashas (Fame)', lon: asc + jup - sun },
    { name: 'Mitra (Friends)', lon: asc + jup - moon },
    { name: 'Karma (Work)', lon: asc + mar - merc },
    { name: 'Vivaha (Marriage)', lon: asc + ven - sat },
  ];

  const sahams = sahamDefs.map((s) => {
    const l = norm360(s.lon);
    const r = Math.floor(l / 30);
    return {
      name: s.name,
      sign: RASHIS[r].english,
      degree: formatDms(l % 30, false),
      house: houseDistance(annualChart.lagna.rashi, r),
    };
  });

  void CLASSICAL_GRAHAS;

  return {
    targetYear,
    age,
    solarReturnLocal: returnDt.toFormat('dd LLL yyyy · HH:mm:ss'),
    annualChart,
    munthaRashi,
    munthaHouse,
    yearLord,
    muddaDasha,
    sahams,
  };
}
