export type PlanetId =
  | 'Lagna'
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu'
  | 'Uranus'
  | 'Neptune'
  | 'Pluto';

export type ClassicalGrahaId =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type SevenGrahaId =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn';

export type AyanamsaId = 'lahiri' | 'raman' | 'kp';
export type NodeMode = 'true' | 'mean';
export type ColorMode = 'astronomical' | 'navagraha';
export type ChartStyle = 'north' | 'south' | 'east' | 'wheel';

export interface BirthInput {
  name: string;
  dob: string; // YYYY-MM-DD
  time: string; // HH:mm or HH:mm:ss
  place: string;
  latitude: number; // +N, -S
  longitude: number; // +E, -W
  timezone: string; // IANA zone e.g. Asia/Kolkata
  ayanamsa: AyanamsaId;
  nodeMode: NodeMode;
  includeOuter: boolean;
}

export interface CityOption {
  name: string;
  admin?: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  source?: 'offline' | 'open-meteo';
}

export interface PlanetMeta {
  id: PlanetId;
  code: string; // Short non-overlapping 2-char code (As, Su, Mo, Ma, Me, Ju, Ve, Sa, Ra, Ke, Ur, Ne, Pl)
  name: string;
  sanskrit: string;
  isClassical: boolean;
  isOuter: boolean;
  // True astronomical appearance (NASA / Oxford 2024 / natural albedo spectra)
  astroColor: string;
  astroTextColor: string; // High-contrast readable ink on light card backgrounds
  astroSurfaceNote: string;
  astroSource: string;
  astroRingColor?: string;
  astroBandColor?: string;
  // Traditional Vedic Navagraha color
  vedicColor: string;
  vedicTextColor: string;
  vedicColorName: string;
  // Astrological attributes
  nature: 'Benefic' | 'Malefic' | 'Neutral' | 'Shadow' | 'Point' | 'Outer';
  element?: string;
  gemstone?: string;
  day?: string;
  ownSigns: number[]; // 0-11
  exaltSign?: number; // 0-11
  exaltDegree?: number;
  debilSign?: number; // 0-11
  moolatrikona?: { sign: number; start: number; end: number };
  friends: PlanetId[];
  enemies: PlanetId[];
  specialAspects?: number[]; // extra house offsets beyond 7th
  combustionOrbDirect?: number;
  combustionOrbRetro?: number;
  digBalaHouse?: number;
}

export interface RashiInfo {
  index: number; // 0-11
  sanskrit: string;
  english: string;
  short: string;
  symbol: string;
  glyph: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Movable' | 'Fixed' | 'Dual';
  lord: SevenGrahaId;
  polarity: 'Odd' | 'Even';
  traditionalColor: string;
  hexColor: string;
}

export interface NakshatraInfo {
  index: number; // 0-26
  name: string;
  lord: ClassicalGrahaId;
  deity: string;
  symbol: string;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  yogatara: string; // Principal star name
  bayer: string; // Bayer/Flamsteed designation
  spectralClass: string; // O/B/A/F/G/K/M
  starColorName: string;
  starHex: string; // Calibrated blackbody true color
  starBadgeInk: string; // High-contrast text color for light backgrounds
  startDeg: number; // 0..346.6667
  endDeg: number;
}

export type DignityStatus =
  | 'Exalted'
  | 'Moolatrikona'
  | 'Own Sign'
  | 'Great Friend'
  | 'Friend'
  | 'Neutral'
  | 'Enemy'
  | 'Debilitated'
  | 'Shadow'
  | 'Ascendant'
  | 'Outer';

export type AvasthaStatus = 'Bala' | 'Kumara' | 'Yuva' | 'Vriddha' | 'Mrita';

export interface PlanetPosition {
  id: PlanetId;
  code: string;
  name: string;
  sanskrit: string;
  tropicalLongitude: number;
  siderealLongitude: number;
  latitude: number;
  speedDegPerDay: number;
  isRetrograde: boolean;
  isCombust: boolean;
  isCazimi: boolean;
  isWar: boolean;
  isVargottama: boolean;
  sunDistanceDeg: number;
  rashi: number; // 0-11
  degreeInRashi: number; // 0..30
  dms: string; // e.g. 07° 44′ 12″
  dmsShort: string; // e.g. 07°44′
  house: number; // 1-12 Whole Sign from Lagna
  bhavaHouse: number; // 1-12 Equal/Sripati Bhava Chalit
  moonHouse: number; // 1-12 from Moon
  sunHouse: number; // 1-12 from Sun
  navamsaRashi: number; // 0-11 D9 sign
  nakshatra: NakshatraInfo;
  pada: 1 | 2 | 3 | 4;
  nakshatraProgressPct: number;
  dignity: DignityStatus;
  avastha: AvasthaStatus;
  ownedHouses: number[];
  aspectsHouses: number[]; // Whole-sign houses aspected by this planet
  digBalaScore: number; // 0-100 normalized directional strength
  charaKaraka?: string; // AK, AmK, BK, MK, PK, GK, DK
  charaKarakaName?: string;
}

export type DivisionalChartId =
  | 'D1'
  | 'D2'
  | 'D3'
  | 'D4'
  | 'D7'
  | 'D9'
  | 'D10'
  | 'D12'
  | 'D16'
  | 'D20'
  | 'D24'
  | 'D27'
  | 'D30'
  | 'D40'
  | 'D45'
  | 'D60'
  | 'Chandra'
  | 'Surya'
  | 'Bhava';

export interface DivisionalChartMeta {
  id: DivisionalChartId;
  shortTitle: string;
  title: string;
  sanskrit: string;
  division: number;
  category: 'Core' | 'Wealth & Family' | 'Karma & Dharma' | 'Higher';
  signification: string;
}

export interface ChartPlacement {
  id: PlanetId;
  code: string;
  rashi: number; // 0-11
  house: number; // 1-12 relative to this chart's lagna
  degreeInRashi: number;
  isRetrograde: boolean;
  isCombust: boolean;
  isVargottama?: boolean;
  siderealLongitude: number;
}

export interface DivisionalChart {
  meta: DivisionalChartMeta;
  lagnaRashi: number; // 0-11
  placements: ChartPlacement[]; // includes Lagna as well as planets
}

export interface PanchangInfo {
  tithiIndex: number; // 0-29
  tithiNumber: number; // 1-15 within paksha
  tithiName: string;
  paksha: 'Shukla Paksha' | 'Krishna Paksha';
  tithiProgressPct: number;
  moonPhaseAngle: number; // 0..360 (Moon - Sun)
  illuminationPct: number; // 0..100
  vara: string;
  varaSanskrit: string;
  varaLord: SevenGrahaId;
  nakshatra: NakshatraInfo;
  nakshatraPada: 1 | 2 | 3 | 4;
  yogaIndex: number; // 0-26
  yogaName: string;
  yogaNature: 'Auspicious' | 'Neutral' | 'Challenging';
  karanaIndex: number;
  karanaName: string;
  sunriseLocal: string | null;
  sunsetLocal: string | null;
  rahuKalam: string | null;
  gulikaKalam: string | null;
  yamagandam: string | null;
  abhijitMuhurta: string | null;
  localMeanTime: string;
}

export interface PratyantarDasha {
  lord: ClassicalGrahaId;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
  years: number;
  isActive: boolean;
}

export interface AntarDasha {
  lord: ClassicalGrahaId;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
  years: number;
  isActive: boolean;
  pratyantardashas: PratyantarDasha[];
}

export interface MahaDasha {
  lord: ClassicalGrahaId;
  fullYears: number;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
  durationYears: number;
  isBalanceAtBirth: boolean;
  isActive: boolean;
  antardashas: AntarDasha[];
}

export interface YogaResult {
  id: string;
  name: string;
  sanskrit?: string;
  category: 'Auspicious' | 'Raja Yoga' | 'Dhana' | 'Mahapurusha' | 'Dosha' | 'Special';
  present: boolean;
  cancelled?: boolean;
  strength: 'Strong' | 'Moderate' | 'Mild';
  planets: PlanetId[];
  rule?: string;
  trigger?: string;
  description: string;
}

export interface AshtakavargaTable {
  bav: Record<SevenGrahaId, number[]>; // 12 values per planet indexed by rashi 0..11
  bavTotals: Record<SevenGrahaId, number>;
  sav: number[]; // 12 values indexed by rashi 0..11, sum === 337
  savByHouse: number[]; // 12 values indexed by house 0..11 (1st..12th from Lagna)
  totalBindus: number; // always 337
}

export interface HouseInfo {
  house: number; // 1-12
  label: string; // One..Twelve
  rashi: RashiInfo;
  lord: SevenGrahaId;
  lordHouse: number;
  occupants: PlanetId[];
  aspectingPlanets: PlanetId[];
  savBindus: number;
  bhavaCuspDeg: number; // sidereal degree of cusp (Equal/Sripati midpoint)
  signification: string;
  people: string;
  body: string;
  bhavaType: string;
}

export interface KundliReport {
  input: BirthInput;
  utcIso: string;
  localDateLabel: string;
  localTimeLabel: string;
  timezoneOffsetLabel: string;
  julianDayUT: number;
  gastHours: number;
  lstHours: number;
  obliquityDeg: number;
  nutationLongArcsec: number;
  ayanamsaDeg: number;
  ayanamsaDms: string;
  ayanamsaName: string;
  mcSiderealDeg: number;
  lagna: PlanetPosition;
  planets: PlanetPosition[]; // 9 Vedic classical grahas
  outerPlanets: PlanetPosition[]; // Uranus, Neptune, Pluto
  allBodies: PlanetPosition[]; // Lagna + 9 classical (+ 3 outer if enabled)
  moonRashi: RashiInfo;
  sunRashi: RashiInfo;
  atmakaraka: PlanetPosition;
  panchang: PanchangInfo;
  charts: Record<DivisionalChartId, DivisionalChart>;
  chartOrder: DivisionalChartId[];
  dashas: MahaDasha[];
  birthDashaBalanceText: string;
  activeDashaSummary: {
    maha: ClassicalGrahaId;
    antar: ClassicalGrahaId;
    pratyantar: ClassicalGrahaId;
  } | null;
  yogas: YogaResult[];
  ashtakavarga: AshtakavargaTable;
  houses: HouseInfo[];
  charaKarakas: {
    code: string;
    label: string;
    meaning: string;
    planet: PlanetPosition;
  }[];
  manglik: {
    isManglik: boolean;
    severity: 'None' | 'Mild' | 'Moderate' | 'High';
    fromLagna: boolean;
    fromMoon: boolean;
    fromVenus: boolean;
    marsHouseLagna: number;
    note: string;
  };
  kaalSarp: {
    present: boolean;
    type: string | null;
    note: string;
  };
}
