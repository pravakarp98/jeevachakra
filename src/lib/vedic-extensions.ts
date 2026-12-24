import {
  AshtakavargaContributor,
  BPHS_ASHTAKAVARGA,
  PLANET_META,
  RASHIS,
  SEVEN_GRAHAS,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_YEARS,
} from './celestial-data';
import { angularDiff, computeDivisionalSign, formatDms, houseDistance, norm360 } from './astro-engine';
import {
  ClassicalGrahaId,
  DivisionalChartId,
  KundliReport,
  PlanetId,
  SevenGrahaId,
} from './types';

// ==================== 1. KP STAR / SUB / SUB-SUB LORDS ====================

export interface KpHierarchy {
  signLord: SevenGrahaId;
  starLord: ClassicalGrahaId;
  subLord: ClassicalGrahaId;
  subSubLord: ClassicalGrahaId;
}

export function computeKpHierarchy(siderealLon: number): KpHierarchy {
  const lon = norm360(siderealLon);
  const rashiIdx = Math.floor(lon / 30);
  const signLord = RASHIS[rashiIdx].lord;

  const nakSpan = 360 / 27; // 13.3333333°
  const nakIdx = Math.min(26, Math.floor(lon / nakSpan));
  const starStartIdx = nakIdx % 9; // matches VIMSHOTTARI_ORDER
  const starLord = VIMSHOTTARI_ORDER[starStartIdx];
  const posInNak = lon - nakIdx * nakSpan; // 0 .. 13.333333°

  // Sub-lord proportional division inside Nakshatra (total 120 yrs)
  let accSub = 0;
  let subLord: ClassicalGrahaId = starLord;
  let subStart = 0;
  let subSpan = nakSpan * (VIMSHOTTARI_YEARS[starLord] / 120);
  let subOrderIdx = starStartIdx;
  for (let i = 0; i < 9; i++) {
    const idx = (starStartIdx + i) % 9;
    const lord = VIMSHOTTARI_ORDER[idx];
    const span = (nakSpan * VIMSHOTTARI_YEARS[lord]) / 120;
    if (posInNak < accSub + span || i === 8) {
      subLord = lord;
      subStart = accSub;
      subSpan = span;
      subOrderIdx = idx;
      break;
    }
    accSub += span;
  }

  // Sub-sub-lord proportional division inside Sub
  const posInSub = Math.max(0, posInNak - subStart);
  let accSubSub = 0;
  let subSubLord: ClassicalGrahaId = subLord;
  for (let i = 0; i < 9; i++) {
    const lord = VIMSHOTTARI_ORDER[(subOrderIdx + i) % 9];
    const span = (subSpan * VIMSHOTTARI_YEARS[lord]) / 120;
    if (posInSub < accSubSub + span || i === 8) {
      subSubLord = lord;
      break;
    }
    accSubSub += span;
  }

  return { signLord, starLord, subLord, subSubLord };
}

// ==================== 2. AVAKAHADA CHAKRA ====================

export const NAKSHATRA_YONI: Array<{ animal: string; index: number }> = [
  { animal: 'Horse', index: 0 }, { animal: 'Elephant', index: 1 }, { animal: 'Sheep', index: 2 },
  { animal: 'Serpent', index: 3 }, { animal: 'Serpent', index: 3 }, { animal: 'Dog', index: 4 },
  { animal: 'Cat', index: 5 }, { animal: 'Sheep', index: 2 }, { animal: 'Cat', index: 5 },
  { animal: 'Rat', index: 6 }, { animal: 'Rat', index: 6 }, { animal: 'Cow', index: 7 },
  { animal: 'Buffalo', index: 8 }, { animal: 'Tiger', index: 9 }, { animal: 'Buffalo', index: 8 },
  { animal: 'Tiger', index: 9 }, { animal: 'Deer', index: 10 }, { animal: 'Deer', index: 10 },
  { animal: 'Dog', index: 4 }, { animal: 'Monkey', index: 11 }, { animal: 'Mongoose', index: 12 },
  { animal: 'Monkey', index: 11 }, { animal: 'Lion', index: 13 }, { animal: 'Horse', index: 0 },
  { animal: 'Lion', index: 13 }, { animal: 'Cow', index: 7 }, { animal: 'Elephant', index: 1 },
];

export const NAKSHATRA_NADI: Array<'Adi (Vata)' | 'Madhya (Pitta)' | 'Antya (Kapha)'> = [
  'Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)',
  'Antya (Kapha)', 'Madhya (Pitta)', 'Adi (Vata)',
  'Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)',
  'Antya (Kapha)', 'Madhya (Pitta)', 'Adi (Vata)',
  'Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)',
  'Antya (Kapha)', 'Madhya (Pitta)', 'Adi (Vata)',
  'Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)',
  'Antya (Kapha)', 'Madhya (Pitta)', 'Adi (Vata)',
  'Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)',
];

// Classical 108 Nakshatra-Pada name syllables (4 per Nakshatra)
export const NAKSHATRA_SYLLABLES: string[][] = [
  ['Chu', 'Che', 'Cho', 'La'], ['Li', 'Lu', 'Le', 'Lo'], ['Aa', 'Ee', 'Oo', 'Ae'],
  ['O', 'Va', 'Vi', 'Vu'], ['Ve', 'Vo', 'Ka', 'Ki'], ['Ku', 'Gha', 'Ng', 'Chha'],
  ['Ke', 'Ko', 'Ha', 'Hi'], ['Hu', 'He', 'Ho', 'Da'], ['Di', 'Du', 'De', 'Do'],
  ['Ma', 'Mi', 'Mu', 'Me'], ['Mo', 'Ta', 'Ti', 'Tu'], ['Te', 'To', 'Pa', 'Pi'],
  ['Pu', 'Sha', 'Na', 'Tha'], ['Pe', 'Po', 'Ra', 'Ri'], ['Ru', 'Re', 'Ro', 'Ta'],
  ['Ti', 'Tu', 'Te', 'To'], ['Na', 'Ni', 'Nu', 'Ne'], ['No', 'Ya', 'Yi', 'Yu'],
  ['Ye', 'Yo', 'Bha', 'Bhi'], ['Bhu', 'Dha', 'Pha', 'Dha'], ['Bhe', 'Bho', 'Ja', 'Ji'],
  ['Ju', 'Je', 'Jo', 'Gha'], ['Ga', 'Gi', 'Gu', 'Ge'], ['Go', 'Sa', 'Si', 'Su'],
  ['Se', 'So', 'Da', 'Di'], ['Du', 'Tha', 'Jha', 'Na'], ['De', 'Do', 'Cha', 'Chi'],
];

export const RASHI_VARNA: string[] = [
  'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin',
  'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin',
  'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin',
];

export const RASHI_VASHYA: string[] = [
  'Chatushpada', 'Chatushpada', 'Manava', 'Jalachara',
  'Vanachara', 'Manava', 'Manava', 'Keeta',
  'Manava / Chatush.', 'Chatush. / Jala.', 'Manava', 'Jalachara',
];

export interface AvakahadaInfo {
  paya: 'Gold' | 'Silver' | 'Copper' | 'Iron';
  varna: string;
  vashya: string;
  yoni: string;
  gana: string;
  nadi: string;
  tatva: string;
  yunja: 'Purva' | 'Madhya' | 'Antya';
  nameSyllable: string;
  allSyllables: string[];
  signLord: SevenGrahaId;
  nakshatraLord: ClassicalGrahaId;
  ascendantLord: SevenGrahaId;
  karan: string;
  yoga: string;
  tithi: string;
  moonSign: string;
  nakshatra: string;
  pada: number;
}

export function computeAvakahada(report: KundliReport): AvakahadaInfo {
  const moonPos = report.planets.find((p) => p.id === 'Moon')!;
  const nakIdx = moonPos.nakshatra.index;
  const rashiIdx = moonPos.rashi;

  // Traditional Paya by Moon's house from Lagna
  const h = moonPos.house;
  const paya: AvakahadaInfo['paya'] =
    [1, 6, 11].includes(h)
      ? 'Gold'
      : [2, 5, 9].includes(h)
        ? 'Silver'
        : [3, 7, 10].includes(h)
          ? 'Copper'
          : 'Iron';

  const yunja: AvakahadaInfo['yunja'] =
    nakIdx < 9 ? 'Purva' : nakIdx < 18 ? 'Madhya' : 'Antya';

  return {
    paya,
    varna: RASHI_VARNA[rashiIdx],
    vashya: RASHI_VASHYA[rashiIdx],
    yoni: NAKSHATRA_YONI[nakIdx].animal,
    gana: moonPos.nakshatra.gana,
    nadi: NAKSHATRA_NADI[nakIdx],
    tatva: RASHIS[rashiIdx].element,
    yunja,
    nameSyllable: NAKSHATRA_SYLLABLES[nakIdx][moonPos.pada - 1],
    allSyllables: NAKSHATRA_SYLLABLES[nakIdx],
    signLord: RASHIS[rashiIdx].lord,
    nakshatraLord: moonPos.nakshatra.lord,
    ascendantLord: RASHIS[report.lagna.rashi].lord,
    karan: report.panchang.karanaName,
    yoga: report.panchang.yogaName,
    tithi: `${report.panchang.paksha} ${report.panchang.tithiName}`,
    moonSign: `${RASHIS[rashiIdx].english} (${RASHIS[rashiIdx].sanskrit})`,
    nakshatra: moonPos.nakshatra.name,
    pada: moonPos.pada,
  };
}

// ==================== 3. PANCHADHA MAITRI (FRIENDSHIP TABLE) ====================

export type MaitriRelation =
  | 'Great Friend'
  | 'Friend'
  | 'Neutral'
  | 'Enemy'
  | 'Great Enemy'
  | 'Self';

export interface PanchadhaMaitriTable {
  natural: Record<SevenGrahaId, Record<SevenGrahaId, string>>;
  temporary: Record<SevenGrahaId, Record<SevenGrahaId, string>>;
  compound: Record<SevenGrahaId, Record<SevenGrahaId, MaitriRelation>>;
}

export function computePanchadhaMaitri(report: KundliReport): PanchadhaMaitriTable {
  const byId = Object.fromEntries(report.planets.map((p) => [p.id, p])) as Record<
    ClassicalGrahaId,
    (typeof report.planets)[number]
  >;

  const natural = {} as Record<SevenGrahaId, Record<SevenGrahaId, string>>;
  const temporary = {} as Record<SevenGrahaId, Record<SevenGrahaId, string>>;
  const compound = {} as Record<SevenGrahaId, Record<SevenGrahaId, MaitriRelation>>;

  for (const a of SEVEN_GRAHAS) {
    natural[a] = {} as Record<SevenGrahaId, string>;
    temporary[a] = {} as Record<SevenGrahaId, string>;
    compound[a] = {} as Record<SevenGrahaId, MaitriRelation>;

    for (const b of SEVEN_GRAHAS) {
      if (a === b) {
        natural[a][b] = '—';
        temporary[a][b] = '—';
        compound[a][b] = 'Self';
        continue;
      }

      const natScore = PLANET_META[a].friends.includes(b)
        ? 1
        : PLANET_META[a].enemies.includes(b)
          ? -1
          : 0;
      natural[a][b] = natScore === 1 ? 'Friend' : natScore === -1 ? 'Enemy' : 'Neutral';

      // Tatkalika Maitri: houses 2, 3, 4, 10, 11, 12 from planet A are temporary friends
      const dist = houseDistance(byId[a].rashi, byId[b].rashi);
      const tempScore = [2, 3, 4, 10, 11, 12].includes(dist) ? 1 : -1;
      temporary[a][b] = tempScore === 1 ? 'Friend' : 'Enemy';

      const sum = natScore + tempScore;
      compound[a][b] =
        sum === 2
          ? 'Great Friend'
          : sum === 1
            ? 'Friend'
            : sum === 0
              ? 'Neutral'
              : sum === -1
                ? 'Enemy'
                : 'Great Enemy';
    }
  }

  return { natural, temporary, compound };
}

// ==================== 4. SHODASHVARGA MATRIX + VIMSHOPAKA BALA ====================

export const SHODASHVARGA_IDS: DivisionalChartId[] = [
  'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
  'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
];

// BPHS Shodashvarga Vimshopaka weights (sum === 20)
const VIMSHOPAKA_WEIGHTS_16: Partial<Record<DivisionalChartId, number>> = {
  D1: 3.5, D2: 1.0, D3: 1.0, D4: 0.5, D7: 0.5, D9: 3.0, D10: 0.5, D12: 0.5,
  D16: 2.0, D20: 0.5, D24: 0.5, D27: 0.5, D30: 1.0, D40: 0.5, D45: 0.5, D60: 4.0,
};

const VIMSHOPAKA_WEIGHTS_6: Partial<Record<DivisionalChartId, number>> = {
  D1: 6, D2: 2, D3: 4, D9: 5, D12: 2, D30: 1,
};

function vargaDignityPoints(id: PlanetId, rashi: number, maitri: PanchadhaMaitriTable): number {
  if (!SEVEN_GRAHAS.includes(id as SevenGrahaId)) return 10;
  const g = id as SevenGrahaId;
  const meta = PLANET_META[g];
  if (meta.exaltSign === rashi) return 20;
  if (meta.moolatrikona?.sign === rashi) return 20;
  if (meta.ownSigns.includes(rashi)) return 20;
  if (meta.debilSign === rashi) return 5;
  const lord = RASHIS[rashi].lord;
  const rel = maitri.compound[g][lord];
  if (rel === 'Great Friend') return 18;
  if (rel === 'Friend') return 15;
  if (rel === 'Neutral') return 10;
  if (rel === 'Enemy') return 7;
  return 5;
}

export interface ShodashvargaSummaryRow {
  id: PlanetId;
  code: string;
  signs: Record<DivisionalChartId, number>;
  vimshopaka16: number; // out of 20
  vimshopaka6: number; // out of 20
}

export function computeShodashvargaSummary(
  report: KundliReport,
  maitri: PanchadhaMaitriTable,
): ShodashvargaSummaryRow[] {
  const bodies = [report.lagna, ...report.planets];
  return bodies.map((b) => {
    const signs = {} as Record<DivisionalChartId, number>;
    let v16 = 0;
    let v6 = 0;

    for (const cid of SHODASHVARGA_IDS) {
      const s = computeDivisionalSign(b.siderealLongitude, cid);
      signs[cid] = s;
      if (SEVEN_GRAHAS.includes(b.id as SevenGrahaId)) {
        const pts = vargaDignityPoints(b.id, s, maitri);
        v16 += (pts * (VIMSHOPAKA_WEIGHTS_16[cid] ?? 0)) / 20;
        v6 += (pts * (VIMSHOPAKA_WEIGHTS_6[cid] ?? 0)) / 20;
      }
    }

    return {
      id: b.id,
      code: b.code,
      signs,
      vimshopaka16: Number(v16.toFixed(2)),
      vimshopaka6: Number(v6.toFixed(2)),
    };
  });
}

// ==================== 5. SHADBALA & BHAVABALA ====================

export interface ShadbalaRow {
  id: SevenGrahaId;
  sthanaBala: number;
  digBala: number;
  kalaBala: number;
  cheshtaBala: number;
  naisargikaBala: number;
  drikBala: number;
  totalShashtiamsas: number;
  totalRupas: number;
  requiredRupas: number;
  ratio: number;
  rank: number;
}

export interface BhavabalaRow {
  house: number;
  label: string;
  lord: SevenGrahaId;
  bhavadhipatiBala: number;
  bhavaDigBala: number;
  bhavaDrishtiBala: number;
  totalRupas: number;
  strengthLabel: 'Strong' | 'Average' | 'Moderate';
}

const NAISARGIKA_BALA: Record<SevenGrahaId, number> = {
  Sun: 60.0, Moon: 51.43, Venus: 42.86, Jupiter: 34.29, Mercury: 25.71, Mars: 17.14, Saturn: 8.57,
};

const REQUIRED_SHADBALA_RUPAS: Record<SevenGrahaId, number> = {
  Sun: 6.5, Moon: 6.0, Mars: 5.0, Mercury: 7.0, Jupiter: 6.5, Venus: 5.5, Saturn: 5.0,
};

const DEEP_EXALT_LON: Record<SevenGrahaId, number> = {
  Sun: 10, Moon: 33, Mars: 298, Mercury: 165, Jupiter: 95, Venus: 357, Saturn: 200,
};

export function computeShadbalaAndBhavabala(
  report: KundliReport,
  maitri: PanchadhaMaitriTable,
): { shadbala: ShadbalaRow[]; bhavabala: BhavabalaRow[] } {
  const byId = Object.fromEntries(report.planets.map((p) => [p.id, p])) as Record<
    ClassicalGrahaId,
    (typeof report.planets)[number]
  >;

  const sunLon = byId.Sun.siderealLongitude;
  const moonLon = byId.Moon.siderealLongitude;
  const elong = norm360(moonLon - sunLon); // 0..360

  // Local hour angle approximate for Natonnata Bala from local clock time
  const [hh, mm] = report.localTimeLabel.split(':').map((x) => Number.parseInt(x, 10) || 0);
  const hourDec = hh + mm / 60;
  const dayFactor = Math.max(0, Math.min(1, 1 - Math.abs(hourDec - 12) / 12)); // 1 at noon, 0 at midnight

  const rows: ShadbalaRow[] = SEVEN_GRAHAS.map((g) => {
    const p = byId[g];
    const meta = PLANET_META[g];

    // --- 1. Sthana Bala (Uchcha + Saptavargaja + Ojhayugma + Kendradi + Drekkana)
    const debilLon = norm360(DEEP_EXALT_LON[g] + 180);
    const uchchaDist = angularDiff(p.siderealLongitude, debilLon); // 0..180
    const uchchaBala = uchchaDist / 3; // 0..60

    const saptavargas: DivisionalChartId[] = ['D1', 'D2', 'D3', 'D7', 'D9', 'D12', 'D30'];
    let saptavargaja = 0;
    for (const cid of saptavargas) {
      const s = computeDivisionalSign(p.siderealLongitude, cid);
      if (meta.moolatrikona?.sign === s) saptavargaja += 45;
      else if (meta.ownSigns.includes(s)) saptavargaja += 30;
      else {
        const rel = maitri.compound[g][RASHIS[s].lord];
        saptavargaja +=
          rel === 'Great Friend' ? 22.5 : rel === 'Friend' ? 15 : rel === 'Neutral' ? 7.5 : rel === 'Enemy' ? 3.75 : 1.875;
      }
    }

    const isOddRashi = p.rashi % 2 === 0;
    const isOddD9 = p.navamsaRashi % 2 === 0;
    const female = g === 'Moon' || g === 'Venus';
    const ojhayugma =
      ((female ? !isOddRashi : isOddRashi) ? 15 : 0) +
      ((female ? !isOddD9 : isOddD9) ? 15 : 0);

    const kendradi = [1, 4, 7, 10].includes(p.house)
      ? 60
      : [2, 5, 8, 11].includes(p.house)
        ? 30
        : 15;

    const drekPart = Math.floor(p.degreeInRashi / 10);
    const drekkana =
      (['Sun', 'Jupiter', 'Mars'].includes(g) && drekPart === 0) ||
      (['Moon', 'Venus'].includes(g) && drekPart === 2) ||
      (['Saturn', 'Mercury'].includes(g) && drekPart === 1)
        ? 15
        : 0;

    const sthanaBala = uchchaBala + saptavargaja + ojhayugma + kendradi + drekkana;

    // --- 2. Dig Bala (0..60 shashtiamsas)
    const digBala = (p.digBalaScore / 100) * 60;

    // --- 3. Kala Bala (Natonnata + Paksha + Vara/Hora + Ayana proxy)
    const natonnata = ['Sun', 'Jupiter', 'Venus'].includes(g)
      ? dayFactor * 60
      : g === 'Mercury'
        ? 60
        : (1 - dayFactor) * 60;
    const moonPaksha = (elong <= 180 ? elong : 360 - elong) / 3; // 0..60
    const isBenefic = ['Jupiter', 'Venus', 'Mercury'].includes(g) || (g === 'Moon' && moonPaksha >= 30);
    const pakshaBala = isBenefic ? moonPaksha : 60 - moonPaksha;
    const varaBonus = report.panchang.varaLord === g ? 45 : 15;
    const ayanaProxy = 30 + 30 * Math.cos(((norm360(p.tropicalLongitude - 90)) * Math.PI) / 180) * (['Sun', 'Mars', 'Jupiter', 'Venus'].includes(g) ? 1 : -1);
    const kalaBala = natonnata + pakshaBala + varaBonus + Math.max(0, Math.min(60, ayanaProxy));

    // --- 4. Cheshta Bala (Motional strength)
    let cheshtaBala = 30;
    if (g === 'Sun') cheshtaBala = Math.max(0, Math.min(60, ayanaProxy));
    else if (g === 'Moon') cheshtaBala = moonPaksha;
    else if (p.isRetrograde) cheshtaBala = 60;
    else {
      // Distance from Sun approximates slow/fast elongation phase
      const dSun = angularDiff(p.siderealLongitude, sunLon);
      cheshtaBala = Math.min(55, Math.max(8, (dSun / 180) * 52));
    }

    // --- 5. Naisargika Bala
    const naisargikaBala = NAISARGIKA_BALA[g];

    // --- 6. Drik Bala (Aspectual net strength from natural benefics minus malefics)
    let drikSum = 0;
    for (const otherId of SEVEN_GRAHAS) {
      if (otherId === g) continue;
      const other = byId[otherId];
      if (!other.aspectsHouses.includes(p.house)) continue;
      const sep = norm360(p.siderealLongitude - other.siderealLongitude);
      const intensity = sep >= 150 && sep <= 210 ? 60 : other.aspectsHouses.includes(p.house) ? 40 : 0;
      const otherIsBenefic = otherId === 'Jupiter' || otherId === 'Venus' || otherId === 'Mercury' || (otherId === 'Moon' && moonPaksha >= 30);
      drikSum += (otherIsBenefic ? 1 : -1) * (intensity / 4);
    }

    const totalShashtiamsas = sthanaBala + digBala + kalaBala + cheshtaBala + naisargikaBala + drikSum;
    const totalRupas = totalShashtiamsas / 60;
    const requiredRupas = REQUIRED_SHADBALA_RUPAS[g];

    return {
      id: g,
      sthanaBala: Number(sthanaBala.toFixed(1)),
      digBala: Number(digBala.toFixed(1)),
      kalaBala: Number(kalaBala.toFixed(1)),
      cheshtaBala: Number(cheshtaBala.toFixed(1)),
      naisargikaBala: Number(naisargikaBala.toFixed(1)),
      drikBala: Number(drikSum.toFixed(1)),
      totalShashtiamsas: Number(totalShashtiamsas.toFixed(1)),
      totalRupas: Number(totalRupas.toFixed(2)),
      requiredRupas,
      ratio: Number((totalRupas / requiredRupas).toFixed(2)),
      rank: 0,
    };
  });

  // Assign ranks 1..7 by totalRupas descending
  const sorted = [...rows].sort((a, b) => b.totalRupas - a.totalRupas);
  sorted.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  const strengthByPlanet = Object.fromEntries(rows.map((r) => [r.id, r.totalShashtiamsas])) as Record<
    SevenGrahaId,
    number
  >;

  const bhavabala: BhavabalaRow[] = report.houses.map((h) => {
    const lordStrength = strengthByPlanet[h.lord];
    const bhavaDig =
      [1, 4, 7, 10].includes(h.house) ? 50 : [2, 5, 8, 11].includes(h.house) ? 35 : 20;
    let drishti = 0;
    for (const aspId of h.aspectingPlanets) {
      if (aspId === 'Jupiter' || aspId === 'Venus') drishti += 22;
      else if (aspId === 'Mercury' || aspId === 'Moon') drishti += 12;
      else drishti -= 12;
    }
    const totRupas = (lordStrength + bhavaDig + drishti) / 60;
    return {
      house: h.house,
      label: h.label,
      lord: h.lord,
      bhavadhipatiBala: Number((lordStrength / 60).toFixed(2)),
      bhavaDigBala: Number((bhavaDig / 60).toFixed(2)),
      bhavaDrishtiBala: Number((drishti / 60).toFixed(2)),
      totalRupas: Number(totRupas.toFixed(2)),
      strengthLabel: totRupas >= 8.2 ? 'Strong' : totRupas >= 6.5 ? 'Average' : 'Moderate',
    };
  });

  return { shadbala: rows, bhavabala };
}

// ==================== 6. PRASTHARASHTAKAVARGA (7 × 8 × 12) ====================

export interface PrastharaTable {
  planet: SevenGrahaId;
  rows: Array<{ contributor: AshtakavargaContributor; bindus: number[]; total: number }>;
  totals: number[];
  grandTotal: number;
}

export function computePrastharashtakavarga(report: KundliReport): Record<SevenGrahaId, PrastharaTable> {
  const contributors: AshtakavargaContributor[] = [...SEVEN_GRAHAS, 'Lagna'];
  const rashiByBody: Record<AshtakavargaContributor, number> = {
    Lagna: report.lagna.rashi,
    Sun: report.planets.find((p) => p.id === 'Sun')!.rashi,
    Moon: report.planets.find((p) => p.id === 'Moon')!.rashi,
    Mars: report.planets.find((p) => p.id === 'Mars')!.rashi,
    Mercury: report.planets.find((p) => p.id === 'Mercury')!.rashi,
    Jupiter: report.planets.find((p) => p.id === 'Jupiter')!.rashi,
    Venus: report.planets.find((p) => p.id === 'Venus')!.rashi,
    Saturn: report.planets.find((p) => p.id === 'Saturn')!.rashi,
  };

  const out = {} as Record<SevenGrahaId, PrastharaTable>;
  for (const target of SEVEN_GRAHAS) {
    const totals = new Array<number>(12).fill(0);
    const rows = contributors.map((c) => {
      const bindus = new Array<number>(12).fill(0);
      const refRashi = rashiByBody[c];
      for (const offset of BPHS_ASHTAKAVARGA[target][c]) {
        const s = (refRashi + offset - 1) % 12;
        bindus[s] = 1;
        totals[s] += 1;
      }
      return { contributor: c, bindus, total: bindus.reduce((a, b) => a + b, 0) };
    });
    out[target] = {
      planet: target,
      rows,
      totals,
      grandTotal: totals.reduce((a, b) => a + b, 0),
    };
  }
  return out;
}

// ==================== 7. PLACIDUS & BHAVA CHALIT CUSPS ====================

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Exact semi-arc iteration for Placidus house cusps (siderealized via report.ayanamsaDeg).
 * Falls back gracefully to Porphyry/Equal at extreme latitudes (|lat| > 62°).
 */
export function computePlacidusCuspsSidereal(
  lstHours: number,
  latitudeDeg: number,
  obliquityDeg: number,
  ayanamsaDeg: number,
  ascSidereal: number,
  mcSidereal: number,
): number[] {
  const cusps = new Array<number>(12).fill(0);
  const ramcDeg = norm360(lstHours * 15);
  const eps = obliquityDeg * DEG2RAD;
  const phi = latitudeDeg * DEG2RAD;

  const raToLon = (raDeg: number) =>
    norm360(
      Math.atan2(Math.sin(raDeg * DEG2RAD), Math.cos(raDeg * DEG2RAD) * Math.cos(eps)) * RAD2DEG,
    );

  const solveCusp = (fraction: number, offsetRa: number, isAbove: boolean): number => {
    if (Math.abs(latitudeDeg) > 62) {
      return norm360((offsetRa === 0 ? mcSidereal : ascSidereal) + fraction * 90);
    }
    let ra = norm360(ramcDeg + offsetRa + fraction * 90);
    for (let i = 0; i < 12; i++) {
      const dec = Math.asin(Math.max(-0.99, Math.min(0.99, Math.sin(ra * DEG2RAD) * Math.sin(eps))));
      const tanProd = -Math.tan(phi) * Math.tan(dec);
      if (Math.abs(tanProd) >= 0.999) {
        return norm360(raToLon(ra) - ayanamsaDeg);
      }
      const ad = Math.asin(tanProd) * RAD2DEG;
      const sa = isAbove ? 90 + ad : 90 - ad; // semi-arc
      ra = isAbove
        ? norm360(ramcDeg + fraction * sa)
        : norm360(ramcDeg + 180 - fraction * sa);
    }
    return norm360(raToLon(ra) - ayanamsaDeg);
  };

  // Standard Placidus cusps (0-indexed: house 1 .. house 12)
  cusps[0] = norm360(ascSidereal); // 1st (ASC)
  cusps[9] = norm360(mcSidereal); // 10th (MC)
  cusps[6] = norm360(ascSidereal + 180); // 7th (DSC)
  cusps[3] = norm360(mcSidereal + 180); // 4th (IC)

  cusps[10] = solveCusp(1 / 3, 0, true); // 11th
  cusps[11] = solveCusp(2 / 3, 0, true); // 12th
  cusps[1] = solveCusp(2 / 3, 90, false); // 2nd
  cusps[2] = solveCusp(1 / 3, 90, false); // 3rd

  // Opposite cusps
  cusps[4] = norm360(cusps[10] + 180);
  cusps[5] = norm360(cusps[11] + 180);
  cusps[7] = norm360(cusps[1] + 180);
  cusps[8] = norm360(cusps[2] + 180);

  return cusps;
}

export interface BhavaChalitRow {
  house: number;
  startDeg: number;
  midDeg: number;
  endDeg: number;
  startLabel: string;
  midLabel: string;
  endLabel: string;
  rashi: string;
  occupants: PlanetId[];
  shiftedPlanets: Array<{ id: PlanetId; fromHouse: number; toHouse: number }>;
}

export function computeBhavaChalitTable(report: KundliReport): {
  rows: BhavaChalitRow[];
  placidusCusps: number[];
  shiftedSummary: Array<{ id: PlanetId; rashiHouse: number; bhavaHouse: number }>;
} {
  const placidusCusps = computePlacidusCuspsSidereal(
    report.lstHours,
    report.input.latitude,
    report.obliquityDeg,
    report.ayanamsaDeg,
    report.lagna.siderealLongitude,
    report.mcSiderealDeg,
  );

  // Sripati/Equal midpoints from exact Lagna degree
  const rows: BhavaChalitRow[] = Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const midDeg = norm360(report.lagna.siderealLongitude + idx * 30);
    const startDeg = norm360(midDeg - 15);
    const endDeg = norm360(midDeg + 15);
    const occupants = report.allBodies
      .filter((b) => b.id !== 'Lagna' && b.bhavaHouse === house)
      .map((b) => b.id);
    const shiftedPlanets = report.allBodies
      .filter((b) => b.id !== 'Lagna' && b.bhavaHouse === house && b.house !== house)
      .map((b) => ({ id: b.id, fromHouse: b.house, toHouse: house }));

    return {
      house,
      startDeg,
      midDeg,
      endDeg,
      startLabel: `${RASHIS[Math.floor(startDeg / 30)].short} ${formatDms(startDeg % 30, false)}`,
      midLabel: `${RASHIS[Math.floor(midDeg / 30)].short} ${formatDms(midDeg % 30, false)}`,
      endLabel: `${RASHIS[Math.floor(endDeg / 30)].short} ${formatDms(endDeg % 30, false)}`,
      rashi: RASHIS[Math.floor(midDeg / 30)].english,
      occupants,
      shiftedPlanets,
    };
  });

  const shiftedSummary = report.allBodies
    .filter((b) => b.id !== 'Lagna' && b.house !== b.bhavaHouse)
    .map((b) => ({ id: b.id, rashiHouse: b.house, bhavaHouse: b.bhavaHouse }));

  return { rows, placidusCusps, shiftedSummary };
}

// ==================== 8. JAIMINI (KARAKAMSA, SWAMSA & ARUDHA PADAS) ====================

export interface ArudhaPadaItem {
  code: string; // AL, A2 .. A11, UL
  house: number;
  label: string;
  rashiIndex: number;
  lord: SevenGrahaId;
  lordHouse: number;
}

export interface JaiminiExtras {
  karakamsaRashi: number; // D9 sign of Atmakaraka
  swamsaLagnaRashi: number;
  arudhaPadas: ArudhaPadaItem[];
  ishtDevataSign: number; // 12th from Karakamsa in D9
  ishtDevataDeities: string[];
  d9PlanetsFromKarakamsa: Array<{ id: PlanetId; sign: number; house: number }>;
}

const DEITY_BY_PLANET: Record<SevenGrahaId | 'Rahu' | 'Ketu', string[]> = {
  Sun: ['Lord Rama', 'Surya', 'Lord Shiva'],
  Moon: ['Gauri / Parvati', 'Lord Krishna', 'Chandra'],
  Mars: ['Lord Hanuman', 'Kartikeya (Skanda)', 'Narasimha'],
  Mercury: ['Lord Vishnu', 'Narayana', 'Buddha'],
  Jupiter: ['Lord Dakshinamurthy', 'Vamana', 'Guru / Brihaspati'],
  Venus: ['Mahalakshmi', 'Devi Saraswati', 'Parashurama'],
  Saturn: ['Lord Shiva (Mahakala)', 'Kurma', 'Shani'],
  Rahu: ['Goddess Durga', 'Varaha', 'Chandi'],
  Ketu: ['Lord Ganesha', 'Matsya', 'Dattatreya'],
};

export function computeJaiminiExtras(report: KundliReport): JaiminiExtras {
  const byId = Object.fromEntries(report.planets.map((p) => [p.id, p])) as Record<
    ClassicalGrahaId,
    (typeof report.planets)[number]
  >;

  const ak = report.atmakaraka;
  const karakamsaRashi = ak.navamsaRashi;

  // Arudha Padas A1..A12 with classical exception rule (cannot fall in 1st or 7th from house)
  const labels = [
    'AL (Arudha Lagna)', 'A2 (Dhana)', 'A3 (Vikrama)', 'A4 (Matri)',
    'A5 (Mantra)', 'A6 (Roga)', 'A7 (Darapada)', 'A8 (Mrityu)',
    'A9 (Bhagya)', 'A10 (Rajya)', 'A11 (Labha)', 'UL (Upapada)',
  ];

  const arudhaPadas: ArudhaPadaItem[] = Array.from({ length: 12 }, (_, idx) => {
    const hRashi = (report.lagna.rashi + idx) % 12;
    const lord = RASHIS[hRashi].lord;
    const lordRashi = byId[lord].rashi;
    const dist = (lordRashi - hRashi + 12) % 12; // 0..11
    let padaRashi = (lordRashi + dist) % 12;

    // Classical exception: if Pada lands in 1st or 7th from the house, shift to 10th from it
    const relFromHouse = (padaRashi - hRashi + 12) % 12;
    if (relFromHouse === 0 || relFromHouse === 6) {
      padaRashi = (padaRashi + 9) % 12;
    }

    return {
      code: idx === 0 ? 'AL' : idx === 11 ? 'UL' : `A${idx + 1}`,
      house: idx + 1,
      label: labels[idx],
      rashiIndex: padaRashi,
      lord,
      lordHouse: byId[lord].house,
    };
  });

  // Isht Devata: 12th sign from Karakamsa in D9
  const ishtDevataSign = (karakamsaRashi + 11) % 12;
  const d9In12th = report.planets.filter((p) => p.navamsaRashi === ishtDevataSign);
  const guidingPlanet: SevenGrahaId | 'Rahu' | 'Ketu' =
    d9In12th.length > 0 ? (d9In12th[0].id as ClassicalGrahaId) : RASHIS[ishtDevataSign].lord;

  const d9PlanetsFromKarakamsa = report.planets.map((p) => ({
    id: p.id,
    sign: p.navamsaRashi,
    house: houseDistance(karakamsaRashi, p.navamsaRashi),
  }));

  return {
    karakamsaRashi,
    swamsaLagnaRashi: karakamsaRashi,
    arudhaPadas,
    ishtDevataSign,
    ishtDevataDeities: DEITY_BY_PLANET[guidingPlanet],
    d9PlanetsFromKarakamsa,
  };
}

// ==================== 9. UPAGRAHAS (SUB-PLANETS) ====================

export interface UpagrahaItem {
  name: string;
  sanskrit: string;
  longitude: number;
  rashiIndex: number;
  dmsShort: string;
  house: number;
  nature: string;
}

export function computeUpagrahas(report: KundliReport): UpagrahaItem[] {
  const sunLon = report.planets.find((p) => p.id === 'Sun')!.siderealLongitude;
  // Classical Parashari solar-derived Upagrahas (exact formulas from BPHS Ch. 3)
  const dhuma = norm360(sunLon + 133.3333333);
  const vyatipata = norm360(360 - dhuma);
  const parivesha = norm360(vyatipata + 180);
  const indrachapa = norm360(360 - parivesha);
  const upaketu = norm360(indrachapa + 16.6666667);

  // Gulika & Mandi (approximate from Sunrise/Sunset Saturn segment of weekday)
  const dow = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(
    report.panchang.vara,
  );
  const saturnPartDay = [7, 6, 5, 4, 3, 2, 1][Math.max(0, dow)];
  const dayOffsetDeg = ((saturnPartDay - 1) / 8) * 180;
  const gulikaLon = norm360(sunLon + dayOffsetDeg);
  const mandiLon = norm360(gulikaLon + 11.25);

  const specs = [
    { name: 'Dhuma', sanskrit: 'धूम', lon: dhuma, nature: 'Heat, drive, sharp transformation' },
    { name: 'Vyatipata', sanskrit: 'व्यतीपात', lon: vyatipata, nature: 'Sudden shifts, obstacles' },
    { name: 'Paridhi / Parivesha', sanskrit: 'परिधि', lon: parivesha, nature: 'Encirclement, protective aura' },
    { name: 'Indrachapa', sanskrit: 'इन्द्रचाप', lon: indrachapa, nature: 'Rainbow arc, secret strengths' },
    { name: 'Upaketu', sanskrit: 'उपकेतु', lon: upaketu, nature: 'Detachment, mystical insight' },
    { name: 'Gulika', sanskrit: 'गुलिक', lon: gulikaLon, nature: 'Saturn shadow, endurance & karma' },
    { name: 'Mandi', sanskrit: 'मान्दि', lon: mandiLon, nature: 'Karmic pressure & timing marker' },
  ];

  return specs.map((s) => {
    const rashiIndex = Math.floor(s.lon / 30);
    return {
      name: s.name,
      sanskrit: s.sanskrit,
      longitude: s.lon,
      rashiIndex,
      dmsShort: formatDms(s.lon % 30, false),
      house: houseDistance(report.lagna.rashi, rashiIndex),
      nature: s.nature,
    };
  });
}

// ==================== 10. WESTERN / ORB-BASED ASPECTS ====================

export interface WesternAspect {
  bodyA: string;
  bodyB: string;
  aspectName: 'Conjunction' | 'Sextile' | 'Square' | 'Trine' | 'Opposition';
  angle: number;
  orb: number;
  nature: 'Harmonious' | 'Dynamic' | 'Neutral';
}

const ASPECT_DEFS: Array<{
  name: WesternAspect['aspectName'];
  angle: number;
  maxOrb: number;
  nature: WesternAspect['nature'];
}> = [
  { name: 'Conjunction', angle: 0, maxOrb: 8, nature: 'Neutral' },
  { name: 'Sextile', angle: 60, maxOrb: 5, nature: 'Harmonious' },
  { name: 'Square', angle: 90, maxOrb: 6, nature: 'Dynamic' },
  { name: 'Trine', angle: 120, maxOrb: 7, nature: 'Harmonious' },
  { name: 'Opposition', angle: 180, maxOrb: 8, nature: 'Dynamic' },
];

export function computeWesternAspects(
  report: KundliReport,
  cusps: number[],
): { planetAspects: WesternAspect[]; cuspAspects: WesternAspect[] } {
  const bodies = [report.lagna, ...report.planets];
  const planetAspects: WesternAspect[] = [];

  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      // Skip Rahu–Ketu trivial opposition
      if (
        (bodies[i].id === 'Rahu' && bodies[j].id === 'Ketu') ||
        (bodies[i].id === 'Ketu' && bodies[j].id === 'Rahu')
      ) {
        continue;
      }
      const sep = angularDiff(bodies[i].siderealLongitude, bodies[j].siderealLongitude);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(sep - def.angle);
        if (orb <= def.maxOrb) {
          planetAspects.push({
            bodyA: bodies[i].id,
            bodyB: bodies[j].id,
            aspectName: def.name,
            angle: def.angle,
            orb: Number(orb.toFixed(2)),
            nature: def.nature,
          });
          break;
        }
      }
    }
  }
  planetAspects.sort((a, b) => a.orb - b.orb);

  const cuspAspects: WesternAspect[] = [];
  for (const p of report.planets) {
    for (let h = 0; h < 12; h++) {
      const sep = angularDiff(p.siderealLongitude, cusps[h]);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(sep - def.angle);
        if (orb <= 4.0) {
          cuspAspects.push({
            bodyA: p.id,
            bodyB: `Cusp H${h + 1}`,
            aspectName: def.name,
            angle: def.angle,
            orb: Number(orb.toFixed(2)),
            nature: def.nature,
          });
          break;
        }
      }
    }
  }
  cuspAspects.sort((a, b) => a.orb - b.orb);

  return { planetAspects, cuspAspects };
}
