import { BirthInput } from './types';

export interface SavedChartEntry {
  id: string;
  label: string;
  savedAt: string;
  input: BirthInput;
}

const STORAGE_KEY = 'jeevachakra_saved_charts_v1';

function buildId(input: BirthInput): string {
  return `${input.name.trim().toLowerCase()}|${input.dob}|${input.time}|${input.latitude.toFixed(3)}|${input.longitude.toFixed(3)}|${input.ayanamsa}`;
}

export function loadSavedCharts(): SavedChartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChartLocally(input: BirthInput): SavedChartEntry[] {
  if (typeof window === 'undefined') return [];
  const current = loadSavedCharts();
  const id = buildId(input);
  const entry: SavedChartEntry = {
    id,
    label: input.name.trim() || 'Native Birth Chart',
    savedAt: new Date().toISOString(),
    input,
  };
  const updated = [entry, ...current.filter((c) => c.id !== id)].slice(0, 40);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota issues
  }
  return updated;
}

export function deleteSavedChart(id: string): SavedChartEntry[] {
  if (typeof window === 'undefined') return [];
  const updated = loadSavedCharts().filter((c) => c.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function isChartSaved(input: BirthInput): boolean {
  const id = buildId(input);
  return loadSavedCharts().some((c) => c.id === id);
}
