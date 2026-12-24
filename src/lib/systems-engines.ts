import { CLASSICAL_GRAHAS, NAKSHATRAS, RASHIS, SEVEN_GRAHAS, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS } from './celestial-data';
import { formatDms, houseDistance, norm360 } from './astro-engine';
import { computeKpHierarchy, computePlacidusCuspsSidereal, KpHierarchy, NAKSHATRA_NADI, NAKSHATRA_YONI } from './vedic-extensions';
import { ClassicalGrahaId, KundliReport, SevenGrahaId } from './types';

// ==================== 1. KP SYSTEM ====================

export interface KpCuspRow extends KpHierarchy {
  house: number;
  longitude: number;
  rashi: string;
  dms: string;
}

export interface KpPlanetRow extends KpHierarchy {
  id: ClassicalGrahaId;
  longitude: number;
  rashi: string;
  dms: string;
  house: number;
  signifiedHouses: number[];
}

export interface KpSystemReport {
  cusps: KpCuspRow[];
  planets: KpPlanetRow[];
  houseSignificators: Array<{ house: number; significators: ClassicalGrahaId[] }>;
  rulingPlanets: Array<{ role: string; planet: ClassicalGrahaId }>;
}

function findPlacidusHouse(lon: number, cusps: number[]): number {
  const n = norm360(lon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const inside = start < end ? n >= start && n < end : n >= start || n < end;
    if (inside) return i + 1;
  }
  return 1;
}

export function computeKpSystem(report: KundliReport): KpSystemReport {
  const placidus = computePlacidusCuspsSidereal(
    report.lstHours,
    report.input.latitude,
    report.obliquityDeg,
    report.ayanamsaDeg,
    report.lagna.siderealLongitude,
    report.mcSiderealDeg,
  );

  const cusps: KpCuspRow[] = placidus.map((lon, idx) => ({
    house: idx + 1,
    longitude: lon,
    rashi: RASHIS[Math.floor(lon / 30)].english,
    dms: formatDms(lon % 30, true),
    ...computeKpHierarchy(lon),
  }));

  const houseByPlanet = {} as Record<ClassicalGrahaId, number>;
  for (const p of report.planets) {
    houseByPlanet[p.id as ClassicalGrahaId] = findPlacidusHouse(p.siderealLongitude, placidus);
  }

  // Houses owned by each planet in Placidus cusps
  const ownedByPlanet = {} as Record<ClassicalGrahaId, number[]>;
  for (const g of CLASSICAL_GRAHAS) ownedByPlanet[g] = [];
  for (const c of cusps) ownedByPlanet[c.signLord].push(c.house);

  const planets: KpPlanetRow[] = report.planets.map((p) => {
    const id = p.id as ClassicalGrahaId;
    const h = computeKpHierarchy(p.siderealLongitude);
    const sigSet = new Set<number>([
      houseByPlanet[h.starLord],
      ...ownedByPlanet[h.starLord],
      houseByPlanet[id],
      ...ownedByPlanet[id],
    ]);
    return {
      id,
      longitude: p.siderealLongitude,
      rashi: RASHIS[p.rashi].english,
      dms: p.dms,
      house: houseByPlanet[id],
      ...h,
      signifiedHouses: Array.from(sigSet).sort((a, b) => a - b),
    };
  });

  const houseSignificators = Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const sigs = planets.filter((p) => p.signifiedHouses.includes(house)).map((p) => p.id);
    return { house, significators: sigs };
  });

  const ascKp = computeKpHierarchy(report.lagna.siderealLongitude);
  const moonKp = computeKpHierarchy(report.planets.find((p) => p.id === 'Moon')!.siderealLongitude);
  const rulingPlanets: KpSystemReport['rulingPlanets'] = [
    { role: 'Day Lord', planet: report.panchang.varaLord },
    { role: 'Lagna Sign Lord', planet: ascKp.signLord },
    { role: 'Lagna Star Lord', planet: ascKp.starLord },
    { role: 'Moon Sign Lord', planet: moonKp.signLord },
    { role: 'Moon Star Lord', planet: moonKp.starLord },
  ];

  return { cusps, planets, houseSignificators, rulingPlanets };
}

/** KP Horary 1–249 number -> exact starting sidereal longitude (0°..360°) */
export function kpHoraryNumberToLongitude(num: number): {
  number: number;
  longitude: number;
  rashi: string;
  dms: string;
  hierarchy: KpHierarchy;
} {
  const safe = Math.max(1, Math.min(249, Math.round(num)));
  let count = 0;
  let lon = 0;
  outer: for (let r = 0; r < 12; r++) {
    const rStart = r * 30;
    const rEnd = rStart + 30;
    for (let nak = 0; nak < 27; nak++) {
      const nakStart = nak * (360 / 27);
      const starIdx = nak % 9;
      let acc = nakStart;
      for (let s = 0; s < 9; s++) {
        const lord = VIMSHOTTARI_ORDER[(starIdx + s) % 9];
        const span = ((360 / 27) * VIMSHOTTARI_YEARS[lord]) / 120;
        const subEnd = acc + span;
        // Split subs crossing sign boundaries into 2 horary numbers (yielding 249 total!)
        const segStart = Math.max(acc, rStart);
        const segEnd = Math.min(subEnd, rEnd);
        if (segEnd - segStart > 1e-6) {
          count++;
          if (count === safe) {
            lon = segStart;
            break outer;
          }
        }
        acc = subEnd;
      }
    }
  }
  return {
    number: safe,
    longitude: lon,
    rashi: RASHIS[Math.floor(lon / 30)].english,
    dms: formatDms(lon % 30, true),
    hierarchy: computeKpHierarchy(lon),
  };
}

// ==================== 2. LAL KITAB ====================

export const LAL_KITAB_DASHA_CYCLE: Array<{ lord: ClassicalGrahaId; years: number }> = [
  { lord: 'Saturn', years: 6 },
  { lord: 'Rahu', years: 6 },
  { lord: 'Ketu', years: 3 },
  { lord: 'Jupiter', years: 6 },
  { lord: 'Sun', years: 2 },
  { lord: 'Moon', years: 1 },
  { lord: 'Venus', years: 3 },
  { lord: 'Mars', years: 6 },
  { lord: 'Mercury', years: 2 },
]; // Total = 35 years

export interface LalKitabDebt {
  name: string;
  present: boolean;
  reason: string;
}

export interface LalKitabReport {
  tevaHouses: Record<number, ClassicalGrahaId[]>;
  debts: LalKitabDebt[];
  dashaSequence: Array<{ lord: ClassicalGrahaId; ageStart: number; ageEnd: number }>;
  varshaphalHouses: Array<{ natalHouse: number; annualHouse: number; planets: ClassicalGrahaId[] }>;
}

// Classical Lal Kitab annual house progression shift table for ages 1..12 cyclic
const LK_ANNUAL_MAP: number[][] = [
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  [4, 5, 9, 6, 1, 7, 3, 12, 2, 11, 10, 8],
  [8, 12, 6, 10, 4, 1, 2, 9, 7, 3, 5, 11],
  [9, 4, 10, 7, 11, 2, 5, 1, 8, 6, 12, 3],
  [2, 10, 5, 12, 8, 3, 9, 4, 11, 1, 6, 7],
  [3, 1, 12, 8, 2, 9, 4, 10, 5, 7, 11, 6],
  [7, 11, 2, 9, 10, 12, 1, 6, 3, 5, 8, 4],
  [10, 6, 11, 3, 7, 4, 12, 2, 1, 9, 5, 8],
  [6, 7, 1, 2, 9, 11, 10, 5, 12, 8, 4, 3],
  [11, 8, 7, 5, 12, 6, 4, 3, 10, 2, 1, 9],
  [12, 3, 8, 1, 6, 5, 11, 7, 4, 10, 9, 2],
  [5, 9, 4, 11, 3, 8, 6, 10, 7, 12, 2, 1],
];

export function computeLalKitab(report: KundliReport, age = 1): LalKitabReport {
  const tevaHouses: Record<number, ClassicalGrahaId[]> = {};
  for (let h = 1; h <= 12; h++) tevaHouses[h] = [];
  for (const p of report.planets) {
    tevaHouses[p.house].push(p.id as ClassicalGrahaId);
  }

  const hOf = (id: ClassicalGrahaId) => report.planets.find((p) => p.id === id)!.house;

  const debts: LalKitabDebt[] = [
    {
      name: 'Pitri Rin (Ancestral)',
      present: [2, 5, 9, 12].includes(hOf('Venus')) || [2, 5, 9, 12].includes(hOf('Mercury')) || [2, 5, 9, 12].includes(hOf('Rahu')),
      reason: 'Venus, Mercury, or Rahu placed in houses 2, 5, 9, or 12.',
    },
    {
      name: 'Matri Rin (Maternal)',
      present: hOf('Ketu') === 4,
      reason: 'Ketu occupying the 4th house of home and mother.',
    },
    {
      name: 'Stri Rin (Spouse / Harmony)',
      present: [2, 7].includes(hOf('Sun')) || [2, 7].includes(hOf('Moon')) || [2, 7].includes(hOf('Rahu')),
      reason: 'Sun, Moon, or Rahu occupying the 2nd or 7th house.',
    },
    {
      name: 'Swa Rin (Self Debt)',
      present: hOf('Venus') === 5 && hOf('Saturn') === 5,
      reason: 'Venus and Saturn conjoined in the 5th house.',
    },
    {
      name: 'Kanya / Sibling Rin',
      present: [3, 6].includes(hOf('Moon')),
      reason: 'Moon occupying the 3rd or 6th house.',
    },
  ];

  // 35-year repeating sequence up to age 70
  const dashaSequence: LalKitabReport['dashaSequence'] = [];
  let curAge = 0;
  for (let c = 0; c < 2; c++) {
    for (const d of LAL_KITAB_DASHA_CYCLE) {
      dashaSequence.push({ lord: d.lord, ageStart: curAge, ageEnd: curAge + d.years });
      curAge += d.years;
    }
  }

  const safeAgeIdx = Math.max(0, (Math.max(1, age) - 1) % 12);
  const row = LK_ANNUAL_MAP[safeAgeIdx];
  const varshaphalHouses = row.map((annualHouse, idx) => ({
    natalHouse: idx + 1,
    annualHouse,
    planets: tevaHouses[idx + 1],
  }));

  return { tevaHouses, debts, dashaSequence, varshaphalHouses };
}

// ==================== 3. SARVATOBHADRA CHAKRA (9 × 9) ====================

export interface SbcCell {
  row: number;
  col: number;
  label: string;
  kind: 'corner' | 'nakshatra' | 'rashi' | 'vowel' | 'tithi' | 'vara' | 'center';
  isNatalMoon?: boolean;
  hasTransit?: boolean;
}

const SBC_TOP_NAKS = ['Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha'];
const SBC_RIGHT_NAKS = ['Magha', 'P.Phal', 'U.Phal', 'Hasta', 'Chitra', 'Swati', 'Vishakha'];
const SBC_BOTTOM_NAKS = ['Anuradha', 'Jyeshtha', 'Mula', 'P.Ashadha', 'U.Ashadha', 'Abhijit', 'Shravana'];
const SBC_LEFT_NAKS = ['Dhanishta', 'Shatabhi.', 'P.Bhadra', 'U.Bhadra', 'Revati', 'Ashwini', 'Bharani'];

export function buildSarvatobhadraGrid(natalMoonNakName: string): SbcCell[][] {
  const grid: SbcCell[][] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => ({
      row: r,
      col: c,
      label: '',
      kind: 'center' as const,
    })),
  );

  const corners = [
    { r: 0, c: 0, l: 'अ' },
    { r: 0, c: 8, l: 'आ' },
    { r: 8, c: 8, l: 'इ' },
    { r: 8, c: 0, l: 'ई' },
  ];
  for (const k of corners) grid[k.r][k.c] = { row: k.r, col: k.c, label: k.l, kind: 'corner' };

  for (let i = 0; i < 7; i++) {
    grid[0][i + 1] = {
      row: 0,
      col: i + 1,
      label: SBC_TOP_NAKS[i],
      kind: 'nakshatra',
      isNatalMoon: natalMoonNakName.startsWith(SBC_TOP_NAKS[i].slice(0, 5)),
    };
    grid[i + 1][8] = {
      row: i + 1,
      col: 8,
      label: SBC_RIGHT_NAKS[i],
      kind: 'nakshatra',
      isNatalMoon: natalMoonNakName.toLowerCase().includes(SBC_RIGHT_NAKS[i].slice(0, 4).toLowerCase()),
    };
    grid[8][7 - i] = {
      row: 8,
      col: 7 - i,
      label: SBC_BOTTOM_NAKS[i],
      kind: 'nakshatra',
      isNatalMoon: natalMoonNakName.toLowerCase().includes(SBC_BOTTOM_NAKS[i].slice(0, 4).toLowerCase()),
    };
    grid[7 - i][0] = {
      row: 7 - i,
      col: 0,
      label: SBC_LEFT_NAKS[i],
      kind: 'nakshatra',
      isNatalMoon: natalMoonNakName.toLowerCase().includes(SBC_LEFT_NAKS[i].slice(0, 4).toLowerCase()),
    };
  }

  // Ring 2 (Signs / Rashis + vowels)
  const rashiRing: Array<[number, number, string]> = [
    [1, 2, 'Tau'], [1, 3, 'Gem'], [1, 4, 'Can'], [1, 5, 'Ari'], [1, 6, 'Leo'],
    [2, 7, 'Vir'], [3, 7, 'Lib'], [4, 7, 'Sco'],
    [7, 6, 'Sag'], [7, 5, 'Cap'], [7, 4, 'Aqu'], [7, 3, 'Pis'],
  ];
  for (const [r, c, l] of rashiRing) grid[r][c] = { row: r, col: c, label: l, kind: 'rashi' };

  const innerRing: Array<[number, number, string, SbcCell['kind']]> = [
    [2, 4, 'Nanda', 'tithi'], [3, 4, 'Bhadra', 'tithi'], [4, 4, 'Jaya', 'tithi'],
    [5, 4, 'Rikta', 'tithi'], [6, 4, 'Purna', 'tithi'],
    [2, 2, 'Sun', 'vara'], [2, 6, 'Mon', 'vara'], [4, 2, 'Tue', 'vara'],
    [4, 6, 'Wed', 'vara'], [6, 2, 'Thu', 'vara'], [6, 6, 'Fri', 'vara'], [5, 5, 'Sat', 'vara'],
    [3, 3, 'अं', 'vowel'], [3, 5, 'अः', 'vowel'], [5, 3, 'ऊ', 'vowel'],
  ];
  for (const [r, c, l, k] of innerRing) grid[r][c] = { row: r, col: c, label: l, kind: k };

  return grid;
}

// ==================== 4. KUNDALI MILAN (36-POINT ASHTAKOOT) ====================

export interface AshtakootScore {
  name: string;
  obtained: number;
  maximum: number;
  description: string;
}

export interface KundaliMilanResult {
  kootas: AshtakootScore[];
  totalObtained: number;
  totalMax: number;
  verdict: string;
  manglikMatch: string;
}

const VARNA_RANK = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4]; // Kshat=3, Vaish=2, Shudra=1, Brahmin=4
const GANA_IDX = { Deva: 0, Manushya: 1, Rakshasa: 2 };
const GANA_MATRIX = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

export function computeKundaliMilan(
  personA: KundliReport,
  personB: KundliReport,
): KundaliMilanResult {
  const mA = personA.planets.find((p) => p.id === 'Moon')!;
  const mB = personB.planets.find((p) => p.id === 'Moon')!;
  const rA = mA.rashi;
  const rB = mB.rashi;
  const nA = mA.nakshatra.index;
  const nB = mB.nakshatra.index;

  // 1. Varna (1)
  const varna = VARNA_RANK[rB] >= VARNA_RANK[rA] ? 1 : 0;

  // 2. Vashya (2) — simplified group match
  const vGrp = (r: number) => [0, 1, 9].includes(r) ? 0 : [2, 5, 6, 8, 10].includes(r) ? 1 : [3, 11].includes(r) ? 2 : r === 4 ? 3 : 4;
  const vashya = vGrp(rA) === vGrp(rB) ? 2 : Math.abs(vGrp(rA) - vGrp(rB)) === 1 ? 1 : 0.5;

  // 3. Tara (3)
  const tA = (((nB - nA + 27) % 27) % 9) + 1;
  const tB = (((nA - nB + 27) % 27) % 9) + 1;
  const badTaras = new Set([3, 5, 7]);
  const tara = (badTaras.has(tA) ? 0 : 1.5) + (badTaras.has(tB) ? 0 : 1.5);

  // 4. Yoni (4)
  const yA = NAKSHATRA_YONI[nA].index;
  const yB = NAKSHATRA_YONI[nB].index;
  const enemies = new Set(['0-8', '1-13', '2-11', '3-12', '4-10', '5-6', '7-9']);
  const pairKey = [Math.min(yA, yB), Math.max(yA, yB)].join('-');
  const yoni = yA === yB ? 4 : enemies.has(pairKey) ? 0 : 2;

  // 5. Graha Maitri (5)
  const lA = RASHIS[rA].lord;
  const lB = RASHIS[rB].lord;
  const rel = (a: SevenGrahaId, b: SevenGrahaId) => {
    if (a === b) return 2;
    if (['Sun', 'Moon', 'Mars', 'Jupiter'].includes(a) && ['Sun', 'Moon', 'Mars', 'Jupiter'].includes(b)) return 1;
    if (['Mercury', 'Venus', 'Saturn'].includes(a) && ['Mercury', 'Venus', 'Saturn'].includes(b)) return 1;
    return 0;
  };
  const mSum = rel(lA, lB) + rel(lB, lA);
  const maitri = mSum === 4 ? 5 : mSum === 3 ? 5 : mSum === 2 ? 4 : mSum === 1 ? 1 : 0.5;

  // 6. Gana (6)
  const gana = GANA_MATRIX[GANA_IDX[mA.nakshatra.gana]][GANA_IDX[mB.nakshatra.gana]];

  // 7. Bhakoot (7)
  const d = houseDistance(rA, rB);
  const bhakootBad = [2, 12, 5, 9, 6, 8].includes(d);
  const bhakoot = bhakootBad ? 0 : 7;

  // 8. Nadi (8)
  const nadi = NAKSHATRA_NADI[nA] === NAKSHATRA_NADI[nB] ? 0 : 8;

  const kootas: AshtakootScore[] = [
    { name: 'Varna', obtained: varna, maximum: 1, description: 'Work temperament & mutual respect' },
    { name: 'Vashya', obtained: vashya, maximum: 2, description: 'Magnetic harmony & adaptability' },
    { name: 'Tara', obtained: tara, maximum: 3, description: 'Birth-star alignment & wellbeing' },
    { name: 'Yoni', obtained: yoni, maximum: 4, description: `Physical/instinctual rapport (${NAKSHATRA_YONI[nA].animal} / ${NAKSHATRA_YONI[nB].animal})` },
    { name: 'Graha Maitri', obtained: maitri, maximum: 5, description: `Mental friendship (${lA} & ${lB})` },
    { name: 'Gana', obtained: gana, maximum: 6, description: `Nature match (${mA.nakshatra.gana} & ${mB.nakshatra.gana})` },
    { name: 'Bhakoot', obtained: bhakoot, maximum: 7, description: `Moon sign axis (${RASHIS[rA].short}–${RASHIS[rB].short})` },
    { name: 'Nadi', obtained: nadi, maximum: 8, description: `Constitutional balance (${NAKSHATRA_NADI[nA].split(' ')[0]} / ${NAKSHATRA_NADI[nB].split(' ')[0]})` },
  ];

  const totalObtained = Number(kootas.reduce((s, k) => s + k.obtained, 0).toFixed(1));
  const verdict =
    totalObtained >= 28
      ? 'Excellent Alignment'
      : totalObtained >= 21
        ? 'Very Good Compatibility'
        : totalObtained >= 18
          ? 'Acceptable / Moderate'
          : 'Needs Careful Evaluation';

  const manglikMatch =
    personA.manglik.isManglik === personB.manglik.isManglik
      ? 'Balanced — both charts share the same Manglik status.'
      : 'Differing Manglik status between charts; compare House 7, D9, and Jupiter aspects.';

  void NAKSHATRAS;
  void SEVEN_GRAHAS;
  return { kootas, totalObtained, totalMax: 36, verdict, manglikMatch };
}

// ==================== 5. NUMEROLOGY ====================

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

function reduceNum(n: number): number {
  let x = Math.abs(Math.floor(n));
  while (x > 9) {
    x = String(x).split('').reduce((a, b) => a + Number(b), 0);
  }
  return x || 1;
}

const NUMBER_PROFILE: Record<number, { ruler: string; color: string; day: string; trait: string }> = {
  1: { ruler: 'Sun', color: 'Gold / Warm White', day: 'Sunday', trait: 'Independent, initiative-driven, natural leadership' },
  2: { ruler: 'Moon', color: 'Pearl / Silver', day: 'Monday', trait: 'Empathetic, intuitive, diplomatic, collaborative' },
  3: { ruler: 'Jupiter', color: 'Yellow / Saffron', day: 'Thursday', trait: 'Expressive, optimistic, creative, knowledge-seeking' },
  4: { ruler: 'Rahu', color: 'Smoky Blue / Grey', day: 'Saturday', trait: 'Practical, methodical, unconventional, disciplined builder' },
  5: { ruler: 'Mercury', color: 'Emerald / Mint', day: 'Wednesday', trait: 'Versatile, sharp, communicative, adaptable' },
  6: { ruler: 'Venus', color: 'Cream / Rose', day: 'Friday', trait: 'Harmonious, aesthetic, nurturing, balanced' },
  7: { ruler: 'Ketu', color: 'Earthy Ochre / White', day: 'Monday', trait: 'Reflective, analytical, spiritual, research-minded' },
  8: { ruler: 'Saturn', color: 'Indigo / Slate', day: 'Saturday', trait: 'Enduring, executive, resilient, karmically focused' },
  9: { ruler: 'Mars', color: 'Terracotta / Crimson', day: 'Tuesday', trait: 'Courageous, energetic, humanitarian, decisive' },
};

export function computeNumerology(name: string, dob: string) {
  const [y, m, d] = dob.split('-').map((x) => Number.parseInt(x, 10) || 0);
  const mulank = reduceNum(d);
  const bhagyank = reduceNum(`${y}${m}${d}`.split('').reduce((a, b) => a + Number(b), 0));
  const cleanName = name.toUpperCase().replace(/[^A-Z]/g, '');
  const namankSum = cleanName.split('').reduce((acc, ch) => acc + (CHALDEAN_MAP[ch] ?? 0), 0);
  const namank = cleanName.length > 0 ? reduceNum(namankSum) : bhagyank;

  return {
    mulank,
    mulankProfile: NUMBER_PROFILE[mulank],
    bhagyank,
    bhagyankProfile: NUMBER_PROFILE[bhagyank],
    namank,
    namankRaw: namankSum,
    namankProfile: NUMBER_PROFILE[namank],
    friendlyNumbers: [mulank, bhagyank, ((mulank + 2) % 9) + 1],
  };
}
