export type Severity = 'critical' | 'high' | 'moderate' | 'low';

export interface DisasterRegion {
  id: string;
  name: string;
  zone: string;
  lat: number;
  lng: number;
  radiusKm: number;
  population: number;
  riverBaseline: string;
}

export interface UploadedImage {
  id: string;
  name: string;
  sizeBytes: number;
  type: string;
  source: 'satellite' | 'drone';
  dataUrl: string;
  uploadedAt: string;
  regionId: string;
}

export interface Detection {
  id: string;
  label: string;
  confidence: number;
  bbox: { x: number; y: number; w: number; h: number };
  imageId: string;
}

export interface DamageRecord {
  id: string;
  buildingId: string;
  regionId: string;
  structureType: string;
  damagePercent: number;
  severity: Severity;
  lat: number;
  lng: number;
  occupants: number;
}

export interface PriorityItem {
  id: string;
  regionId: string;
  score: number;
  severity: Severity;
  trappedPeople: number;
  waterDepthM: number;
  accessStatus: 'blocked' | 'partial' | 'open';
  notes: string;
}

export interface AssessmentRecord {
  id: string;
  regionId: string;
  createdAt: string;
  imageCount: number;
  buildingsAssessed: number;
  criticalCount: number;
  avgDamagePercent: number;
  topPriorityScore: number;
  imageNames: string[];
  status: 'ai-analyzed' | 'pending-review';
}

export type PageId =
  | 'home'
  | 'location'
  | 'upload'
  | 'detection'
  | 'assessment'
  | 'priority'
  | 'map'
  | 'recommendations'
  | 'reports';
