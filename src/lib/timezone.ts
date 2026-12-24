import { DateTime } from 'luxon';
import { AyanamsaId, BirthInput, NodeMode } from './types';

export function isValidTimeZone(tz: string): boolean {
  if (!tz) return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function normalizeTime(raw: string): string {
  const parts = raw.trim().split(':');
  const hh = Math.min(23, Math.max(0, Number.parseInt(parts[0] ?? '12', 10) || 0));
  const mm = Math.min(59, Math.max(0, Number.parseInt(parts[1] ?? '0', 10) || 0));
  const ss = Math.min(59, Math.max(0, Number.parseInt(parts[2] ?? '0', 10) || 0));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

export function localBirthToUtc(input: BirthInput): {
  utcDate: Date;
  localDt: DateTime;
  offsetMinutes: number;
  offsetLabel: string;
} {
  const [yStr, mStr, dStr] = input.dob.split('-');
  const [hStr, minStr, sStr] = normalizeTime(input.time).split(':');

  const year = Number.parseInt(yStr ?? '2000', 10);
  const month = Number.parseInt(mStr ?? '1', 10);
  const day = Number.parseInt(dStr ?? '1', 10);
  const hour = Number.parseInt(hStr ?? '12', 10);
  const minute = Number.parseInt(minStr ?? '0', 10);
  const second = Number.parseInt(sStr ?? '0', 10);

  const safeZone = isValidTimeZone(input.timezone) ? input.timezone : 'UTC';

  const localDt = DateTime.fromObject(
    { year, month, day, hour, minute, second },
    { zone: safeZone },
  );

  // Special historical precision note for India pre-1906? IANA tzdata already handles
  // Kolkata/Madras/Bombay historical LMT -> IST shifts accurately inside Asia/Kolkata!
  const offsetMinutes = localDt.offset;
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const offH = String(Math.floor(abs / 60)).padStart(2, '0');
  const offM = String(abs % 60).padStart(2, '0');

  return {
    utcDate: localDt.toUTC().toJSDate(),
    localDt,
    offsetMinutes,
    offsetLabel: `UTC${sign}${offH}:${offM}`,
  };
}

export function buildChartQuery(input: BirthInput): string {
  const params = new URLSearchParams();
  if (input.name.trim()) params.set('name', input.name.trim());
  params.set('dob', input.dob);
  params.set('time', normalizeTime(input.time));
  params.set('place', input.place);
  params.set('lat', input.latitude.toFixed(4));
  params.set('lon', input.longitude.toFixed(4));
  params.set('tz', input.timezone);
  params.set('ayanamsa', input.ayanamsa);
  params.set('node', input.nodeMode);
  params.set('outer', input.includeOuter ? '1' : '0');
  return params.toString();
}

export function parseBirthInputFromParams(
  params: Record<string, string | string[] | undefined>,
): BirthInput | null {
  const get = (key: string): string | undefined => {
    const val = params[key];
    return Array.isArray(val) ? val[0] : val;
  };

  const dob = get('dob');
  const time = get('time');
  const latStr = get('lat');
  const lonStr = get('lon');

  if (!dob || !time || !latStr || !lonStr) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;

  const latitude = Number.parseFloat(latStr);
  const longitude = Number.parseFloat(lonStr);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -66.5 || latitude > 66.5 || longitude < -180 || longitude > 180) return null;

  const ayanRaw = get('ayanamsa');
  const ayanamsa: AyanamsaId =
    ayanRaw === 'raman' || ayanRaw === 'kp' ? ayanRaw : 'lahiri';

  const nodeRaw = get('node');
  const nodeMode: NodeMode = nodeRaw === 'mean' ? 'mean' : 'true';

  const tzRaw = get('tz') || 'UTC';
  const timezone = isValidTimeZone(tzRaw) ? tzRaw : 'UTC';

  return {
    name: get('name')?.trim() || 'Native Birth Chart',
    dob,
    time: normalizeTime(time),
    place: get('place')?.trim() || `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    latitude,
    longitude,
    timezone,
    ayanamsa,
    nodeMode,
    includeOuter: get('outer') !== '0',
  };
}

export function formatCoords(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
}
