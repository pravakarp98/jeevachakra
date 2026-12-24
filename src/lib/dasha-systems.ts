import { DateTime } from 'luxon';
import { RASHIS } from './celestial-data';
import { norm360 } from './astro-engine';
import { ClassicalGrahaId, KundliReport } from './types';

const MS_PER_DAY = 86_400_000;
const DAYS_PER_YEAR = 365.2425;

// ==================== 1. YOGINI DASHA (36-YEAR CYCLE) ====================

export const YOGINIS: Array<{ name: string; lord: ClassicalGrahaId; years: number; quality: string }> = [
  { name: 'Mangala', lord: 'Moon', years: 1, quality: 'Growth, emotional vitality, new starts' },
  { name: 'Pingala', lord: 'Sun', years: 2, quality: 'Energy, heat, visibility & self-assertion' },
  { name: 'Dhanya', lord: 'Jupiter', years: 3, quality: 'Prosperity, wisdom, learning & fortune' },
  { name: 'Bhramari', lord: 'Mars', years: 4, quality: 'Movement, travel, drive & shifts' },
  { name: 'Bhadrika', lord: 'Mercury', years: 5, quality: 'Intellect, commerce, friends & balance' },
  { name: 'Ulka', lord: 'Saturn', years: 6, quality: 'Effort, delays, testing & restructuring' },
  { name: 'Siddha', lord: 'Venus', years: 7, quality: 'Fulfillment, harmony, comforts & success' },
  { name: 'Sankata', lord: 'Rahu', years: 8, quality: 'Transformation, karmic pivots & intensity' },
];

export interface YoginiAntar {
  name: string;
  lord: ClassicalGrahaId;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
}

export interface YoginiMaha {
  name: string;
  lord: ClassicalGrahaId;
  quality: string;
  years: number;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
  isBalanceAtBirth: boolean;
  antardashas: YoginiAntar[];
}

export function computeYoginiDasha(report: KundliReport): YoginiMaha[] {
  const moonLon = report.planets.find((p) => p.id === 'Moon')!.siderealLongitude;
  const nakSpan = 360 / 27;
  const lon = norm360(moonLon);
  const nakIdx = Math.min(26, Math.floor(lon / nakSpan)); // 0..26 (Ashwini = 0 -> 1-indexed = 1)
  const elapsedFrac = (lon - nakIdx * nakSpan) / nakSpan;

  // Classical formula: (Nakshatra_1based + 3) mod 8; 1=Mangala, 2=Pingala, ..., 0=Sankata
  const yoginiIdx = (nakIdx + 1 + 3 - 1) % 8;
  const birthMs = Date.parse(report.utcIso);
  const firstFullYears = YOGINIS[yoginiIdx].years;
  let cursorMs = birthMs - firstFullYears * elapsedFrac * DAYS_PER_YEAR * MS_PER_DAY;
  const fmt = (ms: number) => DateTime.fromMillis(ms, { zone: 'utc' }).toFormat('dd LLL yyyy');

  const out: YoginiMaha[] = [];
  // Generate 3 cycles (108 years) for full life coverage
  for (let i = 0; i < 24; i++) {
    const yIdx = (yoginiIdx + i) % 8;
    const y = YOGINIS[yIdx];
    const fullEndMs = cursorMs + y.years * DAYS_PER_YEAR * MS_PER_DAY;
    const visStartMs = i === 0 ? birthMs : cursorMs;

    const antardashas: YoginiAntar[] = [];
    let aCursor = cursorMs;
    for (let j = 0; j < 8; j++) {
      const ay = YOGINIS[(yIdx + j) % 8];
      const aYears = (y.years * ay.years) / 36;
      const aEnd = aCursor + aYears * DAYS_PER_YEAR * MS_PER_DAY;
      if (aEnd > visStartMs - 1000) {
        const aStart = Math.max(aCursor, visStartMs);
        antardashas.push({
          name: ay.name,
          lord: ay.lord,
          startIso: new Date(aStart).toISOString(),
          endIso: new Date(aEnd).toISOString(),
          startLabel: fmt(aStart),
          endLabel: fmt(aEnd),
        });
      }
      aCursor = aEnd;
    }

    out.push({
      name: y.name,
      lord: y.lord,
      quality: y.quality,
      years: Number(((fullEndMs - visStartMs) / (DAYS_PER_YEAR * MS_PER_DAY)).toFixed(2)),
      startIso: new Date(visStartMs).toISOString(),
      endIso: new Date(fullEndMs).toISOString(),
      startLabel: fmt(visStartMs),
      endLabel: fmt(fullEndMs),
      isBalanceAtBirth: i === 0,
      antardashas,
    });

    cursorMs = fullEndMs;
  }

  return out;
}

// ==================== 2. JAIMINI CHARA DASHA (K.N. RAO METHOD) ====================

export interface CharaAntar {
  rashiIndex: number;
  rashiName: string;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
}

export interface CharaMaha {
  rashiIndex: number;
  rashiName: string;
  sanskrit: string;
  lord: string;
  years: number;
  direction: 'Direct' | 'Reverse';
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
  antardashas: CharaAntar[];
}

// Direct signs in standard Jaimini/K.N. Rao progression from Lagna
const DIRECT_SIGNS = new Set([0, 1, 2, 6, 7, 8]); // Ari, Tau, Gem, Lib, Sco, Sag

export function computeCharaDasha(report: KundliReport): CharaMaha[] {
  const byId = Object.fromEntries(report.planets.map((p) => [p.id, p])) as Record<
    ClassicalGrahaId,
    (typeof report.planets)[number]
  >;

  const lagnaRashi = report.lagna.rashi;
  const ninthRashi = (lagnaRashi + 8) % 12;
  // Progression direction determined by 9th sign parity (K.N. Rao standard)
  const isDirectProgression = DIRECT_SIGNS.has(ninthRashi);
  const step = isDirectProgression ? 1 : 11; // +1 or -1 mod 12

  const calcYears = (rashiIdx: number): number => {
    const lord = RASHIS[rashiIdx].lord;
    const lordRashi = byId[lord].rashi;
    if (lordRashi === rashiIdx) return 12; // own sign = 12 years
    const countDir = DIRECT_SIGNS.has(rashiIdx);
    const dist = countDir
      ? (lordRashi - rashiIdx + 12) % 12
      : (rashiIdx - lordRashi + 12) % 12;
    return dist === 0 ? 12 : dist;
  };

  let cursorMs = Date.parse(report.utcIso);
  const fmt = (ms: number) => DateTime.fromMillis(ms, { zone: 'utc' }).toFormat('dd LLL yyyy');

  const out: CharaMaha[] = [];
  for (let i = 0; i < 12; i++) {
    const rIdx = (lagnaRashi + i * step) % 12;
    const years = calcYears(rIdx);
    const endMs = cursorMs + years * DAYS_PER_YEAR * MS_PER_DAY;
    const antarDurMs = (endMs - cursorMs) / 12;
    const isRev = !DIRECT_SIGNS.has(rIdx);
    const aStep = isRev ? 11 : 1;

    const antardashas: CharaAntar[] = Array.from({ length: 12 }, (_, j) => {
      const arIdx = (rIdx + (j + 1) * aStep) % 12;
      const aS = cursorMs + j * antarDurMs;
      const aE = aS + antarDurMs;
      return {
        rashiIndex: arIdx,
        rashiName: RASHIS[arIdx].english,
        startIso: new Date(aS).toISOString(),
        endIso: new Date(aE).toISOString(),
        startLabel: fmt(aS),
        endLabel: fmt(aE),
      };
    });

    out.push({
      rashiIndex: rIdx,
      rashiName: RASHIS[rIdx].english,
      sanskrit: RASHIS[rIdx].sanskrit,
      lord: RASHIS[rIdx].lord,
      years,
      direction: DIRECT_SIGNS.has(rIdx) ? 'Direct' : 'Reverse',
      startIso: new Date(cursorMs).toISOString(),
      endIso: new Date(endMs).toISOString(),
      startLabel: fmt(cursorMs),
      endLabel: fmt(endMs),
      antardashas,
    });

    cursorMs = endMs;
  }

  return out;
}
