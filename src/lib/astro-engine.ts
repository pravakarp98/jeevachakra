import * as Astronomy from 'astronomy-engine';
import { DateTime } from 'luxon';
import {
  BPHS_ASHTAKAVARGA,
  CHARA_KARAKA_LABELS,
  CHART_ORDER,
  CLASSICAL_GRAHAS,
  DIVISIONAL_CHARTS_META,
  HOUSE_SIGNIFICATIONS,
  MOVABLE_KARANAS,
  NAKSHATRAS,
  OUTER_PLANETS,
  PLANET_META,
  RASHIS,
  SEVEN_GRAHAS,
  TITHI_NAMES,
  VARA_INFO,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_YEARS,
  YOGA_NAMES,
  AshtakavargaContributor,
} from './celestial-data';
import { localBirthToUtc } from './timezone';
import {
  AntarDasha,
  AshtakavargaTable,
  AvasthaStatus,
  AyanamsaId,
  BirthInput,
  ChartPlacement,
  ClassicalGrahaId,
  DignityStatus,
  DivisionalChart,
  DivisionalChartId,
  HouseInfo,
  KundliReport,
  MahaDasha,
  PanchangInfo,
  PlanetId,
  PlanetPosition,
  PratyantarDasha,
  SevenGrahaId,
  YogaResult,
} from './types';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const J2000_JD = 2451545.0;
const MS_PER_DAY = 86_400_000;
const DAYS_PER_YEAR = 365.2425;

// Swiss Ephemeris J2000.0 anchor values (mean ayanamsa at JD 2451545.0 TT)
const AYANAMSA_J2000: Record<AyanamsaId, { deg: number; label: string }> = {
  lahiri: { deg: 23.857092333, label: 'Lahiri (Chitrapaksha)' },
  kp: { deg: 23.757933333, label: 'Krishnamurti (KP)' },
  raman: { deg: 22.411955556, label: 'B.V. Raman' },
};

export function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export function angularDiff(a: number, b: number): number {
  const d = Math.abs(norm360(a) - norm360(b));
  return d > 180 ? 360 - d : d;
}

export function houseDistance(fromRashi: number, toRashi: number): number {
  return ((toRashi - fromRashi + 12) % 12) + 1; // 1..12
}

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function formatDms(deg: number, includeSeconds = true): string {
  const clamped = Math.max(0, deg);
  const totalSec = includeSeconds ? Math.round(clamped * 3600) : Math.round(clamped * 60) * 60;
  const d = Math.floor(totalSec / 3600);
  const rem = totalSec % 3600;
  const m = Math.floor(rem / 60);
  const s = rem % 60;
  if (!includeSeconds) {
    return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}′`;
  }
  return `${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}′ ${String(s).padStart(2, '0')}″`;
}

export function dateToJulianDayUT(date: Date): number {
  return date.getTime() / MS_PER_DAY + 2440587.5;
}

/**
 * Computes Ayanamsa in degrees matching Swiss Ephemeris SE_SIDM_LAHIRI / KP / Raman.
 * Uses IAU P03 general precession in longitude from J2000.0 (TT) plus nutation in longitude
 * (`dpsi`) so that subtracting it from apparent true ecliptic longitudes yields exact
 * nutation-free sidereal coordinates.
 */
function computeAyanamsa(
  astroTime: Astronomy.AstroTime,
  ayanamsaId: AyanamsaId,
): { ayanamsaDeg: number; meanAyanamsaDeg: number; obliquityDeg: number; dpsiArcsec: number } {
  const tilt = Astronomy.e_tilt(astroTime);
  const T = astroTime.tt / 36525.0;
  // IAU 2006 / P03 general precession in longitude (arcseconds)
  const pA =
    5028.796195 * T +
    1.1054348 * T * T +
    0.00007964 * T * T * T -
    0.000023857 * T * T * T * T;

  const base = AYANAMSA_J2000[ayanamsaId].deg;
  const meanAyanamsaDeg = base + pA / 3600.0;
  // Note: astronomy-engine's e_tilt().dpsi is returned in arcseconds.
  // Adding dpsi/3600 aligns apparent ecliptic-of-date longitudes (which include +dpsi)
  // to the mean sidereal frame used by SE_SIDM_LAHIRI / Jagannatha Hora.
  const ayanamsaDeg = meanAyanamsaDeg + tilt.dpsi / 3600.0;
  return {
    ayanamsaDeg,
    meanAyanamsaDeg,
    obliquityDeg: tilt.tobl,
    dpsiArcsec: tilt.dpsi,
  };
}

/**
 * Mean ascending lunar node (Meeus, Astronomical Algorithms, Ch. 47, Eq. 47.7).
 */
function meanLunarNodeTropical(astroTime: Astronomy.AstroTime): number {
  const T = astroTime.tt / 36525.0;
  const omega =
    125.0445479 -
    1934.1362891 * T +
    0.0020754 * T * T +
    (T * T * T) / 467441.0 -
    (T * T * T * T) / 60616000.0;
  return norm360(omega);
}

/**
 * Osculating True ascending lunar node derived from the Moon's instantaneous
 * geocentric position & velocity vectors rotated into the true ecliptic plane.
 */
function trueLunarNodeTropical(astroTime: Astronomy.AstroTime): number {
  const state = Astronomy.GeoMoonState(astroTime);
  const tilt = Astronomy.e_tilt(astroTime);
  const eps = tilt.tobl * DEG2RAD;
  const cosE = Math.cos(eps);
  const sinE = Math.sin(eps);

  // Rotate EQJ vector roughly to date ecliptic (using Astronomy.RotateVector for exact precession+nutation)
  const rot = Astronomy.Rotation_EQJ_ECT(astroTime);
  const r = Astronomy.RotateVector(rot, new Astronomy.Vector(state.x, state.y, state.z, astroTime));
  const v = Astronomy.RotateVector(rot, new Astronomy.Vector(state.vx, state.vy, state.vz, astroTime));

  // Orbital angular momentum h = r × v in ecliptic coordinates
  const hx = r.y * v.z - r.z * v.y;
  const hy = r.z * v.x - r.x * v.z;

  // Ascending node vector n = ẑ × h = (-hy, hx, 0)
  const nx = -hy;
  const ny = hx;
  if (Math.hypot(nx, ny) < 1e-12) {
    return meanLunarNodeTropical(astroTime);
  }
  void cosE;
  void sinE;
  return norm360(Math.atan2(ny, nx) * RAD2DEG);
}

function getBodyTropicalCoords(
  id: PlanetId,
  astroTime: Astronomy.AstroTime,
  nodeMode: 'true' | 'mean',
): { lon: number; lat: number } {
  if (id === 'Sun') {
    const s = Astronomy.SunPosition(astroTime);
    return { lon: norm360(s.elon), lat: s.elat };
  }
  if (id === 'Moon') {
    const m = Astronomy.EclipticGeoMoon(astroTime);
    return { lon: norm360(m.lon), lat: m.lat };
  }
  if (id === 'Rahu') {
    const lon =
      nodeMode === 'true'
        ? trueLunarNodeTropical(astroTime)
        : meanLunarNodeTropical(astroTime);
    return { lon, lat: 0 };
  }
  if (id === 'Ketu') {
    const rahuLon =
      nodeMode === 'true'
        ? trueLunarNodeTropical(astroTime)
        : meanLunarNodeTropical(astroTime);
    return { lon: norm360(rahuLon + 180), lat: 0 };
  }

  const bodyMap: Record<string, Astronomy.Body> = {
    Mars: Astronomy.Body.Mars,
    Mercury: Astronomy.Body.Mercury,
    Jupiter: Astronomy.Body.Jupiter,
    Venus: Astronomy.Body.Venus,
    Saturn: Astronomy.Body.Saturn,
    Uranus: Astronomy.Body.Uranus,
    Neptune: Astronomy.Body.Neptune,
    Pluto: Astronomy.Body.Pluto,
  };
  const body = bodyMap[id];
  const vec = Astronomy.GeoVector(body, astroTime, true);
  const ecl = Astronomy.Ecliptic(vec);
  return { lon: norm360(ecl.elon), lat: ecl.elat };
}

function getSignedLonDelta(lonA: number, lonB: number): number {
  let d = norm360(lonB) - norm360(lonA);
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

/**
 * Exact spherical trigonometry for Tropical Ascendant (Lagna) and Midheaven (MC).
 * Uses Local Apparent Sidereal Time (LST) and true obliquity of date.
 */
function computeAscendantAndMc(
  astroTime: Astronomy.AstroTime,
  latitudeDeg: number,
  longitudeDeg: number,
  obliquityDeg: number,
): { ascTropical: number; mcTropical: number; gastHours: number; lstHours: number } {
  const gastHours = Astronomy.SiderealTime(astroTime); // [0, 24)
  let lstHours = (gastHours + longitudeDeg / 15.0) % 24.0;
  if (lstHours < 0) lstHours += 24.0;

  const theta = lstHours * 15.0 * DEG2RAD;
  const eps = obliquityDeg * DEG2RAD;
  const phi = latitudeDeg * DEG2RAD;

  // Ascendant: λ = atan2(cos θ, -(sin θ cos ε + tan φ sin ε))
  const ascY = Math.cos(theta);
  const ascX = -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  const ascTropical = norm360(Math.atan2(ascY, ascX) * RAD2DEG);

  // Midheaven (MC): λ = atan2(sin θ, cos θ cos ε)
  const mcY = Math.sin(theta);
  const mcX = Math.cos(theta) * Math.cos(eps);
  const mcTropical = norm360(Math.atan2(mcY, mcX) * RAD2DEG);

  return { ascTropical, mcTropical, gastHours, lstHours };
}

/**
 * Parashari Shodashvarga mapping function (BPHS Ch. 6).
 * Maps a sidereal longitude in [0, 360) to its divisional sign index [0..11].
 */
export function computeDivisionalSign(
  siderealLon: number,
  chartId: DivisionalChartId,
): number {
  const lon = norm360(siderealLon);
  const rashi = Math.floor(lon / 30); // 0..11
  const deg = lon - rashi * 30; // 0..30
  const isOdd = rashi % 2 === 0; // Aries(0), Gemini(2), ... are odd signs (1,3,5...)
  const mod = rashi % 3; // 0=Movable, 1=Fixed, 2=Dual
  const elem = rashi % 4; // 0=Fire, 1=Earth, 2=Air, 3=Water

  switch (chartId) {
    case 'D1':
    case 'Chandra':
    case 'Surya':
    case 'Bhava':
      return rashi;

    case 'D2': {
      // Parashari Hora: Leo (4) = Sun, Cancer (3) = Moon
      if (isOdd) return deg < 15 ? 4 : 3;
      return deg < 15 ? 3 : 4;
    }

    case 'D3': {
      const part = Math.min(2, Math.floor(deg / 10));
      return (rashi + part * 4) % 12;
    }

    case 'D4': {
      const part = Math.min(3, Math.floor(deg / 7.5));
      return (rashi + part * 3) % 12;
    }

    case 'D7': {
      const part = Math.min(6, Math.floor((deg * 7) / 30));
      const start = isOdd ? rashi : (rashi + 6) % 12;
      return (start + part) % 12;
    }

    case 'D9': {
      const part = Math.min(8, Math.floor((deg * 9) / 30));
      const starts = [0, 9, 6, 3]; // Fire:Aries, Earth:Cap, Air:Lib, Water:Can
      return (starts[elem] + part) % 12;
    }

    case 'D10': {
      // BPHS Ch.6 v.11: Odd starts from same sign; Even starts from 9th sign
      const part = Math.min(9, Math.floor(deg / 3));
      const start = isOdd ? rashi : (rashi + 8) % 12;
      return (start + part) % 12;
    }

    case 'D12': {
      const part = Math.min(11, Math.floor(deg / 2.5));
      return (rashi + part) % 12;
    }

    case 'D16': {
      const part = Math.min(15, Math.floor((deg * 16) / 30));
      const starts = [0, 4, 8]; // Movable:Ari, Fixed:Leo, Dual:Sag
      return (starts[mod] + part) % 12;
    }

    case 'D20': {
      const part = Math.min(19, Math.floor((deg * 20) / 30));
      const starts = [0, 8, 4]; // Movable:Ari, Fixed:Sag, Dual:Leo
      return (starts[mod] + part) % 12;
    }

    case 'D24': {
      const part = Math.min(23, Math.floor((deg * 24) / 30));
      const start = isOdd ? 4 : 3; // Odd:Leo, Even:Cancer
      return (start + part) % 12;
    }

    case 'D27': {
      const part = Math.min(26, Math.floor((deg * 27) / 30));
      const starts = [0, 3, 6, 9]; // Fire:Ari, Earth:Can, Air:Lib, Water:Cap
      return (starts[elem] + part) % 12;
    }

    case 'D30': {
      if (isOdd) {
        if (deg < 5) return 0; // Aries (Mars)
        if (deg < 10) return 10; // Aquarius (Saturn)
        if (deg < 18) return 8; // Sagittarius (Jupiter)
        if (deg < 25) return 2; // Gemini (Mercury)
        return 6; // Libra (Venus)
      }
      if (deg < 5) return 1; // Taurus (Venus)
      if (deg < 12) return 5; // Virgo (Mercury)
      if (deg < 20) return 11; // Pisces (Jupiter)
      if (deg < 25) return 9; // Capricorn (Saturn)
      return 7; // Scorpio (Mars)
    }

    case 'D40': {
      const part = Math.min(39, Math.floor((deg * 40) / 30));
      const start = isOdd ? 0 : 6; // Odd:Aries, Even:Libra
      return (start + part) % 12;
    }

    case 'D45': {
      const part = Math.min(44, Math.floor((deg * 45) / 30));
      const starts = [0, 4, 8]; // Movable:Ari, Fixed:Leo, Dual:Sag
      return (starts[mod] + part) % 12;
    }

    case 'D60': {
      // Standard Parashari Shashtiamsha (Jagannatha Hora default)
      const part = Math.min(59, Math.floor(deg * 2));
      return (rashi + part) % 12;
    }
  }
}

function getNakshatraFromLongitude(siderealLon: number) {
  const lon = norm360(siderealLon);
  const span = 360 / 27;
  const idx = Math.min(26, Math.floor(lon / span));
  const offset = lon - idx * span;
  const pada = (Math.min(3, Math.floor((offset / span) * 4)) + 1) as 1 | 2 | 3 | 4;
  return {
    nakshatra: NAKSHATRAS[idx],
    pada,
    progressPct: (offset / span) * 100,
  };
}

function computeDignity(id: PlanetId, rashi: number, degInRashi: number): DignityStatus {
  if (id === 'Lagna') return 'Ascendant';
  const meta = PLANET_META[id];
  if (meta.isOuter) return 'Outer';
  if (id === 'Rahu' || id === 'Ketu') {
    if (meta.exaltSign === rashi) return 'Exalted';
    if (meta.debilSign === rashi) return 'Debilitated';
    return 'Shadow';
  }

  if (meta.exaltSign === rashi) return 'Exalted';
  if (meta.debilSign === rashi) return 'Debilitated';
  if (
    meta.moolatrikona &&
    meta.moolatrikona.sign === rashi &&
    degInRashi >= meta.moolatrikona.start &&
    degInRashi < meta.moolatrikona.end
  ) {
    return 'Moolatrikona';
  }
  if (meta.ownSigns.includes(rashi)) return 'Own Sign';

  const lord = RASHIS[rashi].lord;
  if (meta.friends.includes(lord)) return 'Friend';
  if (meta.enemies.includes(lord)) return 'Enemy';
  return 'Neutral';
}

function computeAvastha(rashi: number, degInRashi: number): AvasthaStatus {
  const isOdd = rashi % 2 === 0;
  const band = Math.min(4, Math.floor(degInRashi / 6)); // 0..4
  const oddSeq: AvasthaStatus[] = ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrita'];
  const evenSeq: AvasthaStatus[] = ['Mrita', 'Vriddha', 'Yuva', 'Kumara', 'Bala'];
  return isOdd ? oddSeq[band] : evenSeq[band];
}

function computeDigBalaScore(id: PlanetId, house: number): number {
  const strongHouse = PLANET_META[id].digBalaHouse;
  if (!strongHouse) return 50;
  // Angular distance in houses from the weakest house (opposite strongHouse)
  const diff = Math.abs(((house - strongHouse + 18) % 12) - 6); // 0..6, 6=strongest
  return Math.round((diff / 6) * 100);
}

function computeAspects(id: PlanetId, house: number): number[] {
  if (id === 'Lagna' || PLANET_META[id].isOuter) return [];
  const offsets = [7, ...(PLANET_META[id].specialAspects ?? [])];
  return Array.from(new Set(offsets.map((off) => ((house - 1 + off - 1) % 12) + 1))).sort(
    (a, b) => a - b,
  );
}

function computeVimshottariDasha(
  moonSiderealLon: number,
  birthUtcDate: Date,
  referenceTimeMs?: number,
): {
  dashas: MahaDasha[];
  birthDashaBalanceText: string;
  activeSummary: { maha: ClassicalGrahaId; antar: ClassicalGrahaId; pratyantar: ClassicalGrahaId } | null;
} {
  const nakSpan = 360 / 27;
  const lon = norm360(moonSiderealLon);
  const nakIdx = Math.min(26, Math.floor(lon / nakSpan));
  const elapsedFrac = (lon - nakIdx * nakSpan) / nakSpan; // 0..1
  const remainFrac = 1 - elapsedFrac;

  const startLordIdx = nakIdx % 9; // matches VIMSHOTTARI_ORDER starting at Ketu (Ashwini=0)
  const startLord = VIMSHOTTARI_ORDER[startLordIdx];
  const birthFullYears = VIMSHOTTARI_YEARS[startLord];
  const birthRemainYears = birthFullYears * remainFrac;

  const fmtDate = (ms: number) =>
    DateTime.fromMillis(ms, { zone: 'utc' }).toFormat('dd LLL yyyy');
  const nowMs = referenceTimeMs ?? null;
  const isNowIn = (start: number, end: number) =>
    nowMs !== null && nowMs >= start && nowMs < end;

  const buildPratyantars = (
    mahaLord: ClassicalGrahaId,
    antarLord: ClassicalGrahaId,
    antarFullStartMs: number,
    antarFullYears: number,
    visibleStartMs: number,
  ): PratyantarDasha[] => {
    const startIdx = VIMSHOTTARI_ORDER.indexOf(antarLord);
    let cursorMs = antarFullStartMs;
    const out: PratyantarDasha[] = [];
    for (let k = 0; k < 9; k++) {
      const pLord = VIMSHOTTARI_ORDER[(startIdx + k) % 9];
      const pYears = (antarFullYears * VIMSHOTTARI_YEARS[pLord]) / 120;
      const endMs = cursorMs + pYears * DAYS_PER_YEAR * MS_PER_DAY;
      if (endMs > visibleStartMs - 1000) {
        const clampedStart = Math.max(cursorMs, visibleStartMs);
        out.push({
          lord: pLord,
          startIso: new Date(clampedStart).toISOString(),
          endIso: new Date(endMs).toISOString(),
          startLabel: fmtDate(clampedStart),
          endLabel: fmtDate(endMs),
          years: (endMs - clampedStart) / (DAYS_PER_YEAR * MS_PER_DAY),
          isActive: isNowIn(clampedStart, endMs),
        });
      }
      cursorMs = endMs;
    }
    void mahaLord;
    return out;
  };

  const dashas: MahaDasha[] = [];
  // Virtual start of the birth Mahadasha (before birth) so Antardasha proportions stay exact
  const birthMs = birthUtcDate.getTime();
  let mahaCursorFullStartMs = birthMs - birthFullYears * elapsedFrac * DAYS_PER_YEAR * MS_PER_DAY;
  let activeSummary: {
    maha: ClassicalGrahaId;
    antar: ClassicalGrahaId;
    pratyantar: ClassicalGrahaId;
  } | null = null;

  for (let i = 0; i < 9; i++) {
    const lord = VIMSHOTTARI_ORDER[(startLordIdx + i) % 9];
    const fullYears = VIMSHOTTARI_YEARS[lord];
    const mahaFullEndMs = mahaCursorFullStartMs + fullYears * DAYS_PER_YEAR * MS_PER_DAY;
    const visibleStartMs = i === 0 ? birthMs : mahaCursorFullStartMs;

    const antardashas: AntarDasha[] = [];
    const antarStartIdx = VIMSHOTTARI_ORDER.indexOf(lord);
    let aCursor = mahaCursorFullStartMs;
    for (let j = 0; j < 9; j++) {
      const aLord = VIMSHOTTARI_ORDER[(antarStartIdx + j) % 9];
      const aYears = (fullYears * VIMSHOTTARI_YEARS[aLord]) / 120;
      const aEndMs = aCursor + aYears * DAYS_PER_YEAR * MS_PER_DAY;
      if (aEndMs > visibleStartMs - 1000) {
        const clampedStart = Math.max(aCursor, visibleStartMs);
        const isActive = isNowIn(clampedStart, aEndMs);
        const pratyantardashas = buildPratyantars(
          lord,
          aLord,
          aCursor,
          aYears,
          clampedStart,
        );
        if (isActive) {
          const activePrat = pratyantardashas.find((p) => p.isActive);
          activeSummary = {
            maha: lord,
            antar: aLord,
            pratyantar: activePrat?.lord ?? aLord,
          };
        }
        antardashas.push({
          lord: aLord,
          startIso: new Date(clampedStart).toISOString(),
          endIso: new Date(aEndMs).toISOString(),
          startLabel: fmtDate(clampedStart),
          endLabel: fmtDate(aEndMs),
          years: (aEndMs - clampedStart) / (DAYS_PER_YEAR * MS_PER_DAY),
          isActive,
          pratyantardashas,
        });
      }
      aCursor = aEndMs;
    }

    const isActive = isNowIn(visibleStartMs, mahaFullEndMs);
    dashas.push({
      lord,
      fullYears,
      startIso: new Date(visibleStartMs).toISOString(),
      endIso: new Date(mahaFullEndMs).toISOString(),
      startLabel: fmtDate(visibleStartMs),
      endLabel: fmtDate(mahaFullEndMs),
      durationYears: (mahaFullEndMs - visibleStartMs) / (DAYS_PER_YEAR * MS_PER_DAY),
      isBalanceAtBirth: i === 0,
      isActive,
      antardashas,
    });

    mahaCursorFullStartMs = mahaFullEndMs;
  }

  const wholeY = Math.floor(birthRemainYears);
  const remM = (birthRemainYears - wholeY) * 12;
  const wholeM = Math.floor(remM);
  const wholeD = Math.round((remM - wholeM) * 30.4375);

  return {
    dashas,
    birthDashaBalanceText: `${startLord} · ${wholeY}y ${wholeM}m ${wholeD}d remaining at birth`,
    activeSummary,
  };
}

function computePanchang(
  utcDate: Date,
  localDt: DateTime,
  sunSidereal: number,
  moonSidereal: number,
  sunTropical: number,
  moonTropical: number,
  latitude: number,
  longitude: number,
  timezone: string,
): PanchangInfo {
  // Tithi uses Moon - Sun angle (same in tropical and sidereal)
  const moonPhaseAngle = norm360(moonTropical - sunTropical);
  const tithiIndex = Math.min(29, Math.floor(moonPhaseAngle / 12));
  const tithiProgressPct = ((moonPhaseAngle % 12) / 12) * 100;
  const paksha: 'Shukla Paksha' | 'Krishna Paksha' =
    tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiNumber = (tithiIndex % 15) + 1;
  const illuminationPct = Math.round(((1 - Math.cos(moonPhaseAngle * DEG2RAD)) / 2) * 100);

  // Vara (day of week at local birth date; note 0=Sun..6=Sat)
  const dow = localDt.weekday === 7 ? 0 : localDt.weekday;
  const varaObj = VARA_INFO[dow];

  // Nakshatra
  const moonNak = getNakshatraFromLongitude(moonSidereal);

  // Nitya Yoga: (Sun + Moon sidereal) / 13°20'
  const yogaSum = norm360(sunSidereal + moonSidereal);
  const yogaIndex = Math.min(26, Math.floor(yogaSum / (360 / 27)));
  const yogaObj = YOGA_NAMES[yogaIndex];

  // Karana (half-tithi = 6°)
  const karanaIndex = Math.min(59, Math.floor(moonPhaseAngle / 6));
  let karanaName = '';
  if (karanaIndex === 0) karanaName = 'Kimstughna';
  else if (karanaIndex >= 1 && karanaIndex <= 56) {
    karanaName = MOVABLE_KARANAS[(karanaIndex - 1) % 7];
  } else if (karanaIndex === 57) karanaName = 'Shakuni';
  else if (karanaIndex === 58) karanaName = 'Chatushpada';
  else karanaName = 'Naga';

  // Local Mean Time (LMT) = UTC + longitude * 4 minutes
  const utcMinutes =
    utcDate.getUTCHours() * 60 + utcDate.getUTCMinutes() + utcDate.getUTCSeconds() / 60;
  let lmtMin = (utcMinutes + longitude * 4) % 1440;
  if (lmtMin < 0) lmtMin += 1440;
  const lmtH = Math.floor(lmtMin / 60);
  const lmtM = Math.floor(lmtMin % 60);
  const lmtS = Math.floor((lmtMin * 60) % 60);
  const localMeanTime = `${String(lmtH).padStart(2, '0')}:${String(lmtM).padStart(2, '0')}:${String(lmtS).padStart(2, '0')}`;

  // Sunrise & Sunset for the local calendar date
  const dayStartUtc = localDt.startOf('day').toUTC().toJSDate();
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  let sunriseLocal: string | null = null;
  let sunsetLocal: string | null = null;
  let rahuKalam: string | null = null;
  let gulikaKalam: string | null = null;
  let yamagandam: string | null = null;
  let abhijitMuhurta: string | null = null;

  try {
    const sr = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, dayStartUtc, 1.5);
    const ss = Astronomy.SearchRiseSet(
      Astronomy.Body.Sun,
      observer,
      -1,
      sr ? sr.date : dayStartUtc,
      1.5,
    );
    if (sr && ss) {
      const srDt = DateTime.fromJSDate(sr.date).setZone(timezone);
      const ssDt = DateTime.fromJSDate(ss.date).setZone(timezone);
      sunriseLocal = srDt.toFormat('HH:mm:ss');
      sunsetLocal = ssDt.toFormat('HH:mm:ss');

      const dayDurMs = ss.date.getTime() - sr.date.getTime();
      if (dayDurMs > 0) {
        const seg = dayDurMs / 8;
        const fmtRange = (sIdx: number) => {
          const a = DateTime.fromMillis(sr.date.getTime() + (sIdx - 1) * seg).setZone(timezone);
          const b = DateTime.fromMillis(sr.date.getTime() + sIdx * seg).setZone(timezone);
          return `${a.toFormat('HH:mm')} – ${b.toFormat('HH:mm')}`;
        };
        // Traditional 1-indexed 8th-parts by weekday (Sun=0 .. Sat=6)
        const rahuPart = [8, 2, 7, 5, 6, 4, 3][dow];
        const gulikaPart = [7, 6, 5, 4, 3, 2, 1][dow];
        const yamaPart = [5, 4, 3, 2, 1, 7, 6][dow];
        rahuKalam = fmtRange(rahuPart);
        gulikaKalam = fmtRange(gulikaPart);
        yamagandam = fmtRange(yamaPart);

        const m15 = dayDurMs / 15;
        const abA = DateTime.fromMillis(sr.date.getTime() + 7 * m15).setZone(timezone);
        const abB = DateTime.fromMillis(sr.date.getTime() + 8 * m15).setZone(timezone);
        abhijitMuhurta = `${abA.toFormat('HH:mm')} – ${abB.toFormat('HH:mm')}`;
      }
    }
  } catch {
    // Polar edge cases safely stay null
  }

  return {
    tithiIndex,
    tithiNumber,
    tithiName: TITHI_NAMES[tithiIndex],
    paksha,
    tithiProgressPct,
    moonPhaseAngle,
    illuminationPct,
    vara: varaObj.name,
    varaSanskrit: varaObj.sanskrit,
    varaLord: varaObj.lord,
    nakshatra: moonNak.nakshatra,
    nakshatraPada: moonNak.pada,
    yogaIndex,
    yogaName: yogaObj.name,
    yogaNature: yogaObj.nature,
    karanaIndex,
    karanaName,
    sunriseLocal,
    sunsetLocal,
    rahuKalam,
    gulikaKalam,
    yamagandam,
    abhijitMuhurta,
    localMeanTime,
  };
}

function computeAshtakavarga(
  lagnaRashi: number,
  byId: Record<PlanetId, PlanetPosition>,
): AshtakavargaTable {
  const contributors: AshtakavargaContributor[] = [...SEVEN_GRAHAS, 'Lagna'];
  const bav = {} as Record<SevenGrahaId, number[]>;
  const bavTotals = {} as Record<SevenGrahaId, number>;
  const sav = new Array<number>(12).fill(0);

  for (const target of SEVEN_GRAHAS) {
    const scores = new Array<number>(12).fill(0);
    const rules = BPHS_ASHTAKAVARGA[target];
    for (const contrib of contributors) {
      const refRashi = byId[contrib].rashi;
      for (const offset of rules[contrib]) {
        const signIdx = (refRashi + offset - 1) % 12;
        scores[signIdx] += 1;
      }
    }
    bav[target] = scores;
    bavTotals[target] = scores.reduce((a, b) => a + b, 0);
    for (let s = 0; s < 12; s++) sav[s] += scores[s];
  }

  const savByHouse = Array.from({ length: 12 }, (_, h) => sav[(lagnaRashi + h) % 12]);
  const totalBindus = sav.reduce((a, b) => a + b, 0);

  return { bav, bavTotals, sav, savByHouse, totalBindus };
}

function detectYogasAndDoshas(
  lagna: PlanetPosition,
  planets: PlanetPosition[],
  byId: Record<PlanetId, PlanetPosition>,
  houses: HouseInfo[],
): {
  yogas: YogaResult[];
  manglik: KundliReport['manglik'];
  kaalSarp: KundliReport['kaalSarp'];
} {
  const yogas: YogaResult[] = [];
  const sun = byId.Sun;
  const moon = byId.Moon;
  const mars = byId.Mars;
  const mercury = byId.Mercury;
  const jupiter = byId.Jupiter;
  const venus = byId.Venus;
  const saturn = byId.Saturn;
  const rahu = byId.Rahu;
  const ketu = byId.Ketu;

  const isKendra = (h: number) => [1, 4, 7, 10].includes(h);
  const isTrikona = (h: number) => [1, 5, 9].includes(h);
  const isDusthana = (h: number) => [6, 8, 12].includes(h);
  const isStrong = (p: PlanetPosition) =>
    p.dignity === 'Exalted' || p.dignity === 'Own Sign' || p.dignity === 'Moolatrikona';

  // 1. Gajakesari Yoga: Jupiter in Kendra from Moon
  const jupFromMoon = houseDistance(moon.rashi, jupiter.rashi);
  if (isKendra(jupFromMoon)) {
    yogas.push({
      id: 'gajakesari',
      name: 'Gajakesari Yoga',
      sanskrit: 'गजकेसरी योग',
      category: 'Auspicious',
      present: true,
      strength: isStrong(jupiter) || isStrong(moon) ? 'Strong' : 'Moderate',
      planets: ['Jupiter', 'Moon'],
      description: `Jupiter sits in the ${ordinal(jupFromMoon)} house from the Moon, bestowing wisdom, resilience, public respect, and steady prosperity.`,
    });
  }

  // 2. Budha-Aditya Yoga: Sun & Mercury in same sign
  if (sun.rashi === mercury.rashi) {
    yogas.push({
      id: 'budha-aditya',
      name: 'Budha-Aditya Yoga',
      sanskrit: 'बुधादित्य योग',
      category: 'Auspicious',
      present: true,
      strength: mercury.isCombust ? 'Mild' : isStrong(sun) || isStrong(mercury) ? 'Strong' : 'Moderate',
      planets: ['Sun', 'Mercury'],
      description: mercury.isCombust
        ? 'Sun and Mercury occupy the same sign (Mercury is combust), blending intellect with authority.'
        : 'Sun and Mercury conjunct cleanly without combustion, enhancing analytical clarity, eloquence, and leadership.',
    });
  }

  // 3. Chandra-Mangala Yoga: Moon & Mars conjunct or mutually opposing (7th)
  const maFromMo = houseDistance(moon.rashi, mars.rashi);
  if (maFromMo === 1 || maFromMo === 7) {
    yogas.push({
      id: 'chandra-mangala',
      name: 'Chandra-Mangala Yoga',
      sanskrit: 'चन्द्र-मंगल योग',
      category: 'Dhana',
      present: true,
      strength: maFromMo === 1 ? 'Strong' : 'Moderate',
      planets: ['Moon', 'Mars'],
      description:
        'Moon and Mars link by conjunction or opposition, driving enterprising energy, financial resourcefulness, and decisive willpower.',
    });
  }

  // 4. Pancha Mahapurusha Yogas
  const mahapurushaSpecs: Array<{
    planet: PlanetPosition;
    name: string;
    desc: string;
  }> = [
    {
      planet: mars,
      name: 'Ruchaka Yoga',
      desc: 'Mars in own/exalted sign inside a Kendra — courage, command, vitality, and protective leadership.',
    },
    {
      planet: mercury,
      name: 'Bhadra Yoga',
      desc: 'Mercury in own/exalted sign inside a Kendra — keen intellect, communication mastery, and business acumen.',
    },
    {
      planet: jupiter,
      name: 'Hamsa Yoga',
      desc: 'Jupiter in own/exalted sign inside a Kendra — ethical grace, wisdom, learning, and spiritual fortune.',
    },
    {
      planet: venus,
      name: 'Malavya Yoga',
      desc: 'Venus in own/exalted sign inside a Kendra — refined aesthetics, harmony, artistic talent, and comforts.',
    },
    {
      planet: saturn,
      name: 'Shasha Yoga',
      desc: 'Saturn in own/exalted sign inside a Kendra — discipline, enduring authority, patience, and organizational power.',
    },
  ];
  for (const spec of mahapurushaSpecs) {
    if (isStrong(spec.planet) && isKendra(spec.planet.house)) {
      yogas.push({
        id: spec.name.toLowerCase().replace(/\s+/g, '-'),
        name: spec.name,
        category: 'Mahapurusha',
        present: true,
        strength: 'Strong',
        planets: [spec.planet.id],
        description: spec.desc,
      });
    }
  }

  // 5. Dhana Yoga: 2nd & 11th / 5th / 9th lord conjunctions or exchange
  const lord2 = byId[houses[1].lord];
  const lord11 = byId[houses[10].lord];
  const lord5 = byId[houses[4].lord];
  const lord9 = byId[houses[8].lord];
  if (lord2.rashi === lord11.rashi || lord2.rashi === lord9.rashi || lord5.rashi === lord11.rashi) {
    yogas.push({
      id: 'dhana-yoga',
      name: 'Dhana Yoga',
      category: 'Dhana',
      present: true,
      strength: 'Moderate',
      planets: Array.from(new Set([lord2.id, lord11.id, lord5.id, lord9.id])).slice(0, 3),
      description:
        'Wealth-governing house lords (2nd, 5th, 9th, or 11th) unite in the same sign, supporting material growth and resource stability.',
    });
  }

  // 6. Dharma-Karmadhipati Raja Yoga (9th & 10th lords conjunct or mutual aspect)
  const lord10 = byId[houses[9].lord];
  if (
    lord9.id !== lord10.id &&
    (lord9.rashi === lord10.rashi ||
      lord9.aspectsHouses.includes(lord10.house) ||
      lord10.aspectsHouses.includes(lord9.house))
  ) {
    yogas.push({
      id: 'dharma-karma-raja',
      name: 'Dharma-Karmadhipati Raja Yoga',
      category: 'Raja Yoga',
      present: true,
      strength: lord9.rashi === lord10.rashi ? 'Strong' : 'Moderate',
      planets: [lord9.id, lord10.id],
      description: `The 9th lord (${lord9.name}) and 10th lord (${lord10.name}) connect directly, uniting fortune with career achievement.`,
    });
  }

  // 7. Additional Kendra-Trikona Raja Yoga check
  const lord1 = byId[houses[0].lord];
  const lord4 = byId[houses[3].lord];
  const lord7 = byId[houses[6].lord];
  const kendraLords = [lord1, lord4, lord7, lord10];
  const trikonaLords = [lord1, lord5, lord9];
  for (const kl of kendraLords) {
    for (const tl of trikonaLords) {
      if (kl.id === tl.id) continue;
      if (
        (kl.id === lord9.id && tl.id === lord10.id) ||
        (kl.id === lord10.id && tl.id === lord9.id)
      ) {
        continue;
      }
      if (kl.rashi === tl.rashi) {
        yogas.push({
          id: `raja-${kl.id}-${tl.id}`,
          name: `Raja Yoga (${kl.code}–${tl.code})`,
          category: 'Raja Yoga',
          present: true,
          strength: isKendra(kl.house) || isTrikona(tl.house) ? 'Strong' : 'Moderate',
          planets: [kl.id, tl.id],
          description: `Kendra lord ${kl.name} and Trikona lord ${tl.name} conjoin in the ${kl.house}th house (${RASHIS[kl.rashi].english}), supporting rise in status.`,
        });
        break;
      }
    }
    if (yogas.filter((y) => y.category === 'Raja Yoga').length >= 3) break;
  }

  // 8. Viparita Raja Yoga (6th, 8th, or 12th lord in another dusthana)
  const dusthanaLords = [
    { h: 6, p: byId[houses[5].lord], name: 'Harsha' },
    { h: 8, p: byId[houses[7].lord], name: 'Sarala' },
    { h: 12, p: byId[houses[11].lord], name: 'Vimala' },
  ];
  for (const dl of dusthanaLords) {
    if (isDusthana(dl.p.house)) {
      yogas.push({
        id: `viparita-${dl.name.toLowerCase()}`,
        name: `Viparita Raja (${dl.name})`,
        category: 'Raja Yoga',
        present: true,
        strength: dl.p.house === dl.h ? 'Moderate' : 'Mild',
        planets: [dl.p.id],
        description: `${dl.h}th lord ${dl.p.name} sits in the ${dl.p.house}th Dusthana house, turning adversity into resilience and unexpected breakthroughs.`,
      });
    }
  }

  // 9. Vargottama Planets (same sign in D1 and D9)
  const vargottama = planets.filter((p) => p.isVargottama && p.id !== 'Rahu' && p.id !== 'Ketu');
  if (vargottama.length > 0) {
    yogas.push({
      id: 'vargottama',
      name: `Vargottama (${vargottama.map((p) => p.code).join(', ')})`,
      category: 'Special',
      present: true,
      strength: vargottama.length >= 2 ? 'Strong' : 'Moderate',
      planets: vargottama.map((p) => p.id),
      description: `${vargottama.map((p) => p.name).join(', ')} occupy the exact same zodiac sign in both D1 (Rashi) and D9 (Navamsa), granting deep inner stability.`,
    });
  }

  // 10. Neecha Bhanga (cancellation of debilitation)
  for (const p of planets) {
    if (p.dignity !== 'Debilitated' || p.id === 'Rahu' || p.id === 'Ketu') continue;
    const debilLord = byId[RASHIS[p.rashi].lord];
    const exaltSign = PLANET_META[p.id].exaltSign;
    const exaltLord = exaltSign !== undefined ? byId[RASHIS[exaltSign].lord] : undefined;
    if (
      isKendra(debilLord.house) ||
      isKendra(houseDistance(moon.rashi, debilLord.rashi)) ||
      (exaltLord && isKendra(exaltLord.house))
    ) {
      yogas.push({
        id: `neecha-bhanga-${p.id}`,
        name: `Neecha Bhanga (${p.name})`,
        category: 'Special',
        present: true,
        strength: 'Moderate',
        planets: [p.id, debilLord.id],
        description: `${p.name}'s debilitation in ${RASHIS[p.rashi].english} receives cancellation support via Kendra placement of ${debilLord.name}, transforming early struggles into mastery.`,
      });
    }
  }

  // 11. Manglik / Kuja Dosha check (houses 1, 2, 4, 7, 8, 12 from Lagna, Moon, Venus)
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const fromLagna = manglikHouses.includes(mars.house);
  const fromMoon = manglikHouses.includes(mars.moonHouse);
  const fromVenus = manglikHouses.includes(houseDistance(venus.rashi, mars.rashi));
  const count = [fromLagna, fromMoon, fromVenus].filter(Boolean).length;
  const severity: KundliReport['manglik']['severity'] =
    count === 0 ? 'None' : count === 1 ? 'Mild' : count === 2 ? 'Moderate' : 'High';
  const isManglik = fromLagna || (fromMoon && fromVenus);

  let manglikNote = `Mars occupies the ${ordinal(mars.house)} house from Lagna (${ordinal(mars.moonHouse)} from Moon, ${ordinal(houseDistance(venus.rashi, mars.rashi))} from Venus). `;
  if (!isManglik) {
    manglikNote += 'No major Kuja Dosha indicated from the Ascendant.';
  } else if (isStrong(mars)) {
    manglikNote += 'Traditionally softened because Mars sits in its own or exalted sign.';
  } else {
    manglikNote +=
      'Indicates strong assertive energy in partnerships; classical matching evaluates cancellation factors such as Jupiter aspects and D9 harmony.';
  }

  // 12. Kaal Sarp check (all 7 classical planets trapped strictly inside one semicircle between Rahu & Ketu)
  const rLon = rahu.siderealLongitude;
  const kLon = ketu.siderealLongitude;
  const seven = [sun, moon, mars, mercury, jupiter, venus, saturn];
  const inRahuToKetu = seven.every((p) => norm360(p.siderealLongitude - rLon) <= norm360(kLon - rLon));
  const inKetuToRahu = seven.every((p) => norm360(p.siderealLongitude - kLon) <= norm360(rLon - kLon));
  const ksPresent = inRahuToKetu || inKetuToRahu;
  const ksNames = [
    'Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma',
    'Takshak', 'Karkotak', 'Shankhchud', 'Ghatak', 'Vishdhar', 'Sheshnag',
  ];
  const ksType = ksPresent ? ksNames[rahu.house - 1] : null;
  const kaalSarp: KundliReport['kaalSarp'] = {
    present: ksPresent,
    type: ksType,
    note: ksPresent
      ? `All seven classical planets fall on one side of the Rahu–Ketu nodal axis (${ksType} Kaal Sarp, Rahu in House ${rahu.house}).`
      : 'Planets are distributed across both sides of the Rahu–Ketu nodal axis — no Kaal Sarp Yoga.',
  };

  if (ksPresent) {
    yogas.push({
      id: 'kaal-sarp',
      name: `${ksType} Kaal Sarp Yoga`,
      category: 'Dosha',
      present: true,
      strength: 'Moderate',
      planets: ['Rahu', 'Ketu'],
      description: kaalSarp.note,
    });
  }
  if (isManglik) {
    yogas.push({
      id: 'manglik-dosha',
      name: `Kuja / Manglik (${severity})`,
      category: 'Dosha',
      present: true,
      strength: severity === 'High' ? 'Strong' : severity === 'Moderate' ? 'Moderate' : 'Mild',
      planets: ['Mars'],
      description: manglikNote,
    });
  }

  void lagna;
  return {
    yogas,
    manglik: {
      isManglik,
      severity,
      fromLagna,
      fromMoon,
      fromVenus,
      marsHouseLagna: mars.house,
      note: manglikNote,
    },
    kaalSarp,
  };
}

export function calculateKundli(
  input: BirthInput,
  referenceTimeMs?: number,
): KundliReport {
  const { utcDate, localDt, offsetLabel } = localBirthToUtc(input);
  const astroTime = Astronomy.MakeTime(utcDate);
  const astroTimeNext = Astronomy.MakeTime(new Date(utcDate.getTime() + MS_PER_DAY));
  const julianDayUT = dateToJulianDayUT(utcDate);

  const { ayanamsaDeg, obliquityDeg, dpsiArcsec } = computeAyanamsa(
    astroTime,
    input.ayanamsa,
  );
  const { ascTropical, mcTropical, gastHours, lstHours } = computeAscendantAndMc(
    astroTime,
    input.latitude,
    input.longitude,
    obliquityDeg,
  );

  const lagnaSidereal = norm360(ascTropical - ayanamsaDeg);
  const mcSiderealDeg = norm360(mcTropical - ayanamsaDeg);
  const lagnaRashi = Math.floor(lagnaSidereal / 30);

  // Build planet positions
  const targetIds: PlanetId[] = [...CLASSICAL_GRAHAS, ...OUTER_PLANETS];
  const rawPositions: Record<
    string,
    {
      tropical: number;
      sidereal: number;
      lat: number;
      speed: number;
      rashi: number;
      deg: number;
    }
  > = {};

  for (const id of targetIds) {
    const cur = getBodyTropicalCoords(id, astroTime, input.nodeMode);
    const nxt = getBodyTropicalCoords(id, astroTimeNext, input.nodeMode);
    const speed = getSignedLonDelta(cur.lon, nxt.lon);
    const sidereal = norm360(cur.lon - ayanamsaDeg);
    const rashi = Math.floor(sidereal / 30);
    const deg = sidereal - rashi * 30;
    rawPositions[id] = {
      tropical: cur.lon,
      sidereal,
      lat: cur.lat,
      speed,
      rashi,
      deg,
    };
  }

  const sunSid = rawPositions.Sun.sidereal;
  const moonRashiIdx = rawPositions.Moon.rashi;
  const sunRashiIdx = rawPositions.Sun.rashi;

  const makePosition = (
    id: PlanetId,
    tropical: number,
    sidereal: number,
    latitude: number,
    speed: number,
  ): PlanetPosition => {
    const meta = PLANET_META[id];
    const rashi = Math.floor(norm360(sidereal) / 30);
    const degreeInRashi = norm360(sidereal) - rashi * 30;
    const house = houseDistance(lagnaRashi, rashi);
    // Equal-house (Bhava Chalit centered on exact Lagna degree ± 15°)
    const bhavaOffset = norm360(sidereal - (lagnaSidereal - 15));
    const bhavaHouse = id === 'Lagna' ? 1 : Math.floor(bhavaOffset / 30) + 1;

    const moonHouse = houseDistance(moonRashiIdx, rashi);
    const sunHouse = houseDistance(sunRashiIdx, rashi);
    const navamsaRashi = computeDivisionalSign(sidereal, 'D9');
    const nak = getNakshatraFromLongitude(sidereal);
    const isRetrograde =
      id === 'Rahu' || id === 'Ketu'
        ? input.nodeMode === 'mean' || speed < 0
        : id !== 'Sun' && id !== 'Moon' && id !== 'Lagna' && speed < 0;

    const sunDist = id === 'Sun' || id === 'Lagna' ? 0 : angularDiff(sidereal, sunSid);
    const orb = isRetrograde ? meta.combustionOrbRetro : meta.combustionOrbDirect;
    const isCombust = Boolean(orb && sunDist <= orb);
    const isCazimi = Boolean(orb && id !== 'Moon' && sunDist <= 0.2833);

    const ownedHouses =
      id === 'Lagna' || meta.isOuter
        ? []
        : meta.ownSigns.map((s) => houseDistance(lagnaRashi, s)).sort((a, b) => a - b);

    return {
      id,
      code: meta.code,
      name: meta.name,
      sanskrit: meta.sanskrit,
      tropicalLongitude: tropical,
      siderealLongitude: sidereal,
      latitude,
      speedDegPerDay: speed,
      isRetrograde,
      isCombust,
      isCazimi,
      isWar: false,
      isVargottama: rashi === navamsaRashi,
      sunDistanceDeg: sunDist,
      rashi,
      degreeInRashi,
      dms: formatDms(degreeInRashi, true),
      dmsShort: formatDms(degreeInRashi, false),
      house,
      bhavaHouse,
      moonHouse,
      sunHouse,
      navamsaRashi,
      nakshatra: nak.nakshatra,
      pada: nak.pada,
      nakshatraProgressPct: nak.progressPct,
      dignity: computeDignity(id, rashi, degreeInRashi),
      avastha: computeAvastha(rashi, degreeInRashi),
      ownedHouses,
      aspectsHouses: computeAspects(id, house),
      digBalaScore: computeDigBalaScore(id, house),
    };
  };

  const lagna = makePosition('Lagna', ascTropical, lagnaSidereal, 0, 360.9856);
  const planets = CLASSICAL_GRAHAS.map((id) => {
    const p = rawPositions[id];
    return makePosition(id, p.tropical, p.sidereal, p.lat, p.speed);
  });
  const outerPlanets = OUTER_PLANETS.map((id) => {
    const p = rawPositions[id];
    return makePosition(id, p.tropical, p.sidereal, p.lat, p.speed);
  });

  // Graha Yuddha (Planetary War): Mars, Mercury, Jupiter, Venus, Saturn within 1°
  const warCandidates = planets.filter((p) =>
    ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.id),
  );
  for (let i = 0; i < warCandidates.length; i++) {
    for (let j = i + 1; j < warCandidates.length; j++) {
      if (angularDiff(warCandidates[i].siderealLongitude, warCandidates[j].siderealLongitude) <= 1.0) {
        warCandidates[i].isWar = true;
        warCandidates[j].isWar = true;
      }
    }
  }

  // 7 Chara Karakas (sorted descending by degree in sign)
  const karakaPool = planets
    .filter((p) => SEVEN_GRAHAS.includes(p.id as SevenGrahaId))
    .sort((a, b) => b.degreeInRashi - a.degreeInRashi);
  const charaKarakas = karakaPool.map((planet, idx) => {
    const info = CHARA_KARAKA_LABELS[idx];
    planet.charaKaraka = info.code;
    planet.charaKarakaName = info.label;
    return { ...info, planet };
  });

  const byId = {} as Record<PlanetId, PlanetPosition>;
  byId.Lagna = lagna;
  for (const p of [...planets, ...outerPlanets]) byId[p.id] = p;

  const allBodies = input.includeOuter
    ? [lagna, ...planets, ...outerPlanets]
    : [lagna, ...planets];

  // Build all 16 divisional charts + Chandra + Surya + Bhava Chalit
  const charts = {} as Record<DivisionalChartId, DivisionalChart>;
  for (const chartId of CHART_ORDER) {
    const meta = DIVISIONAL_CHARTS_META[chartId];
    let chartLagnaRashi: number;
    let placements: ChartPlacement[];

    if (chartId === 'Chandra') {
      chartLagnaRashi = moonRashiIdx;
      placements = allBodies.map((b) => ({
        id: b.id,
        code: b.code,
        rashi: b.rashi,
        house: houseDistance(chartLagnaRashi, b.rashi),
        degreeInRashi: b.degreeInRashi,
        isRetrograde: b.isRetrograde,
        isCombust: b.isCombust,
        isVargottama: b.isVargottama,
        siderealLongitude: b.siderealLongitude,
      }));
    } else if (chartId === 'Surya') {
      chartLagnaRashi = sunRashiIdx;
      placements = allBodies.map((b) => ({
        id: b.id,
        code: b.code,
        rashi: b.rashi,
        house: houseDistance(chartLagnaRashi, b.rashi),
        degreeInRashi: b.degreeInRashi,
        isRetrograde: b.isRetrograde,
        isCombust: b.isCombust,
        isVargottama: b.isVargottama,
        siderealLongitude: b.siderealLongitude,
      }));
    } else if (chartId === 'Bhava') {
      chartLagnaRashi = lagnaRashi;
      placements = allBodies.map((b) => ({
        id: b.id,
        code: b.code,
        rashi: (lagnaRashi + b.bhavaHouse - 1) % 12,
        house: b.bhavaHouse,
        degreeInRashi: b.degreeInRashi,
        isRetrograde: b.isRetrograde,
        isCombust: b.isCombust,
        isVargottama: b.isVargottama,
        siderealLongitude: b.siderealLongitude,
      }));
    } else {
      chartLagnaRashi = computeDivisionalSign(lagnaSidereal, chartId);
      placements = allBodies.map((b) => {
        const divRashi = computeDivisionalSign(b.siderealLongitude, chartId);
        return {
          id: b.id,
          code: b.code,
          rashi: divRashi,
          house: houseDistance(chartLagnaRashi, divRashi),
          degreeInRashi: b.degreeInRashi,
          isRetrograde: b.isRetrograde,
          isCombust: b.isCombust,
          isVargottama: b.isVargottama,
          siderealLongitude: b.siderealLongitude,
        };
      });
    }

    charts[chartId] = { meta, lagnaRashi: chartLagnaRashi, placements };
  }

  // Ashtakavarga (7 classical planets + Lagna)
  const ashtakavarga = computeAshtakavarga(lagnaRashi, byId);

  // Houses summary (1..12)
  const houses: HouseInfo[] = Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const rashi = RASHIS[(lagnaRashi + idx) % 12];
    const occupants = allBodies.filter((b) => b.id !== 'Lagna' && b.house === house).map((b) => b.id);
    const aspectingPlanets = planets
      .filter((p) => p.aspectsHouses.includes(house))
      .map((p) => p.id);
    const sig = HOUSE_SIGNIFICATIONS[idx];
    return {
      house,
      label: sig.label,
      rashi,
      lord: rashi.lord,
      lordHouse: byId[rashi.lord].house,
      occupants,
      aspectingPlanets,
      savBindus: ashtakavarga.savByHouse[idx],
      bhavaCuspDeg: norm360(lagnaSidereal + idx * 30),
      signification: sig.meaning,
      people: sig.people,
      body: sig.body,
      bhavaType: sig.type,
    };
  });

  // Panchang
  const panchang = computePanchang(
    utcDate,
    localDt,
    rawPositions.Sun.sidereal,
    rawPositions.Moon.sidereal,
    rawPositions.Sun.tropical,
    rawPositions.Moon.tropical,
    input.latitude,
    input.longitude,
    input.timezone,
  );

  // Vimshottari Dasha
  const dashaInfo = computeVimshottariDasha(
    rawPositions.Moon.sidereal,
    utcDate,
    referenceTimeMs,
  );

  // Yogas & Doshas
  const { yogas, manglik, kaalSarp } = detectYogasAndDoshas(lagna, planets, byId, houses);

  void J2000_JD;

  return {
    input,
    utcIso: utcDate.toISOString(),
    localDateLabel: localDt.toFormat('dd LLLL yyyy'),
    localTimeLabel: localDt.toFormat('HH:mm:ss'),
    timezoneOffsetLabel: offsetLabel,
    julianDayUT,
    gastHours,
    lstHours,
    obliquityDeg,
    nutationLongArcsec: dpsiArcsec,
    ayanamsaDeg,
    ayanamsaDms: formatDms(ayanamsaDeg, true),
    ayanamsaName: AYANAMSA_J2000[input.ayanamsa].label,
    mcSiderealDeg,
    lagna,
    planets,
    outerPlanets,
    allBodies,
    moonRashi: RASHIS[moonRashiIdx],
    sunRashi: RASHIS[sunRashiIdx],
    atmakaraka: charaKarakas[0].planet,
    panchang,
    charts,
    chartOrder: CHART_ORDER,
    dashas: dashaInfo.dashas,
    birthDashaBalanceText: dashaInfo.birthDashaBalanceText,
    activeDashaSummary: dashaInfo.activeSummary,
    yogas,
    ashtakavarga,
    houses,
    charaKarakas,
    manglik,
    kaalSarp,
  };
}
