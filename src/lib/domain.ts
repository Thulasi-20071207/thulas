import type { Severity } from './types';

export const PROJECT = {
  title: 'Agentic AI-Powered Disaster Assessment and Emergency Response System',
  shortName: 'AEGIS',
  city: 'Chennai, Tamil Nadu, India',
  event: 'Flood Disaster',
  date: 'December 2026',
};

export const REGIONS = [
  {
    id: 'velachery',
    name: 'Velachery',
    zone: 'South Chennai · Zone 13',
    lat: 12.9791,
    lng: 80.221,
    radiusKm: 2.4,
    population: 148000,
    riverBaseline: 'Pallikaranai wetland catchment',
  },
  {
    id: 'pallikaranai',
    name: 'Pallikaranai',
    zone: 'South Chennai · Zone 14',
    lat: 12.9352,
    lng: 80.2103,
    radiusKm: 3.1,
    population: 96000,
    riverBaseline: 'Pallikaranai marsh & Okkiyam canal',
  },
  {
    id: 'anna-nagar',
    name: 'Anna Nagar',
    zone: 'Central Chennai · Zone 8',
    lat: 13.0878,
    lng: 80.2157,
    radiusKm: 2.0,
    population: 205000,
    riverBaseline: 'Virugambakam drain basin',
  },
  {
    id: 'adyar',
    name: 'Adyar',
    zone: 'Central-South · Zone 11',
    lat: 13.0067,
    lng: 80.257,
    radiusKm: 2.2,
    population: 172000,
    riverBaseline: 'Adyar river bank',
  },
  {
    id: 'kolathur',
    name: 'Kolathur',
    zone: 'North-West · Zone 6',
    lat: 13.1117,
    lng: 80.2273,
    radiusKm: 1.8,
    population: 121000,
    riverBaseline: 'Ambattur lake surplus channel',
  },
] as const;

export const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 4,
  high: 3,
  moderate: 2,
  low: 1,
};

export const SEVERITY_META: Record<Severity, { label: string; badge: string; text: string; bar: string; border: string }> = {
  critical: {
    label: 'Critical',
    badge: 'bg-red-500/15 text-red-300 border-red-500/40',
    text: 'text-red-300',
    bar: 'bg-red-500',
    border: 'border-red-500/50',
  },
  high: {
    label: 'High',
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
    text: 'text-orange-300',
    bar: 'bg-orange-500',
    border: 'border-orange-500/50',
  },
  moderate: {
    label: 'Moderate',
    badge: 'bg-amber-400/15 text-amber-300 border-amber-400/40',
    text: 'text-amber-300',
    bar: 'bg-amber-400',
    border: 'border-amber-400/50',
  },
  low: {
    label: 'Low',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    text: 'text-emerald-300',
    bar: 'bg-emerald-500',
    border: 'border-emerald-500/50',
  },
};

export function severityFromDamage(pct: number): Severity {
  if (pct >= 65) return 'critical';
  if (pct >= 40) return 'high';
  if (pct >= 20) return 'moderate';
  return 'low';
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
