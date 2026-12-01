import type { DamageRecord, PriorityItem, UploadedImage } from './types';
import { REGIONS, SEVERITY_META } from './domain';

export interface ReportPayload {
  generatedAt: string;
  incident: {
    event: string;
    city: string;
    system: string;
  };
  aiStatus: {
    connected: boolean;
    note: string;
  };
  region: {
    id: string;
    name: string;
    zone: string;
    population: number;
  } | null;
  images: Array<{ name: string; source: string; sizeBytes: number; uploadedAt: string }>;
  damageRecords: Array<{
    buildingId: string;
    structureType: string;
    damagePercent: number;
    severity: string;
    occupants: number;
    lat: number;
    lng: number;
  }>;
  priorities: Array<{
    regionId: string;
    score: number;
    severity: string;
    trappedPeople: number;
    waterDepthM: number;
    accessStatus: string;
    notes: string;
  }>;
}

export function buildPayload(
  regionId: string | null,
  images: UploadedImage[],
  damages: DamageRecord[],
  priorities: PriorityItem[],
  aiConnected: boolean
): ReportPayload {
  const region = REGIONS.find((r) => r.id === regionId) ?? null;
  return {
    generatedAt: new Date().toISOString(),
    incident: {
      event: 'Flood Disaster',
      city: 'Chennai, Tamil Nadu, India',
      system: 'AEGIS — Agentic AI-Powered Disaster Assessment and Emergency Response System',
    },
    aiStatus: {
      connected: aiConnected,
      note: aiConnected
        ? 'AI model connected.'
        : 'AI processing NOT connected. All figures were entered manually by the operations team; no AI inference results are included.',
    },
    region: region
      ? { id: region.id, name: region.name, zone: region.zone, population: region.population }
      : null,
    images: images.map((i) => ({
      name: i.name,
      source: i.source,
      sizeBytes: i.sizeBytes,
      uploadedAt: i.uploadedAt,
    })),
    damageRecords: damages.map((d) => ({
      buildingId: d.buildingId,
      structureType: d.structureType,
      damagePercent: d.damagePercent,
      severity: d.severity,
      occupants: d.occupants,
      lat: d.lat,
      lng: d.lng,
    })),
    priorities: priorities.map((p) => ({
      regionId: p.regionId,
      score: p.score,
      severity: p.severity,
      trappedPeople: p.trappedPeople,
      waterDepthM: p.waterDepthM,
      accessStatus: p.accessStatus,
      notes: p.notes,
    })),
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(payload: ReportPayload): string {
  const lines: string[] = [];
  lines.push(csvEscape(`AEGIS Flood Assessment Report — generated ${payload.generatedAt}`));
  lines.push(csvEscape(`AI connected: ${payload.aiStatus.connected ? 'YES' : 'NO — manual data only'}`));
  lines.push('');

  lines.push('REGION');
  lines.push(['id', 'name', 'zone', 'population'].join(','));
  if (payload.region) {
    lines.push(
      [payload.region.id, payload.region.name, payload.region.zone, payload.region.population]
        .map(csvEscape)
        .join(',')
    );
  }
  lines.push('');

  lines.push('IMAGES');
  lines.push(['name', 'source', 'sizeBytes', 'uploadedAt'].join(','));
  for (const i of payload.images) {
    lines.push([i.name, i.source, i.sizeBytes, i.uploadedAt].map(csvEscape).join(','));
  }
  lines.push('');

  lines.push('DAMAGE RECORDS');
  lines.push(['buildingId', 'structureType', 'damagePercent', 'severity', 'occupants', 'lat', 'lng'].join(','));
  for (const d of payload.damageRecords) {
    lines.push(
      [d.buildingId, d.structureType, d.damagePercent, d.severity, d.occupants, d.lat, d.lng]
        .map(csvEscape)
        .join(',')
    );
  }
  lines.push('');

  lines.push('PRIORITY ANALYSIS');
  lines.push(['regionId', 'score', 'severity', 'trappedPeople', 'waterDepthM', 'accessStatus', 'notes'].join(','));
  for (const p of payload.priorities) {
    lines.push(
      [p.regionId, p.score, p.severity, p.trappedPeople, p.waterDepthM, p.accessStatus, p.notes]
        .map(csvEscape)
        .join(',')
    );
  }
  return lines.join('\n');
}

export function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export { SEVERITY_META };
