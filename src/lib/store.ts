import type { UploadedImage, DamageRecord, PriorityItem, Detection, PageId } from '@/lib/types';

export interface AssessmentState {
  regionId: string | null;
  images: UploadedImage[];
  detections: Detection[];
  damages: DamageRecord[];
  priorities: PriorityItem[];
  status: 'idle' | 'ready';
}

export type Action =
  | { type: 'SELECT_REGION'; regionId: string }
  | { type: 'ADD_IMAGES'; images: UploadedImage[] }
  | { type: 'REMOVE_IMAGE'; id: string }
  | { type: 'SET_DETECTIONS'; detections: Detection[] }
  | { type: 'SET_DAMAGES'; damages: DamageRecord[] }
  | { type: 'SET_PRIORITIES'; priorities: PriorityItem[] }
  | { type: 'RESET_SESSION' };

export const initialState: AssessmentState = {
  regionId: null,
  images: [],
  detections: [],
  damages: [],
  priorities: [],
  status: 'idle',
};

export function reducer(state: AssessmentState, action: Action): AssessmentState {
  switch (action.type) {
    case 'SELECT_REGION':
      return { ...state, regionId: action.regionId };
    case 'ADD_IMAGES':
      return { ...state, images: [...state.images, ...action.images], status: 'ready' };
    case 'REMOVE_IMAGE':
      return { ...state, images: state.images.filter((i) => i.id !== action.id) };
    case 'SET_DETECTIONS':
      return { ...state, detections: action.detections };
    case 'SET_DAMAGES':
      return { ...state, damages: action.damages };
    case 'SET_PRIORITIES':
      return { ...state, priorities: action.priorities };
    case 'RESET_SESSION':
      return { ...initialState };
    default:
      return state;
  }
}

export const NAV: { id: PageId; label: string; step?: number }[] = [
  { id: 'home', label: 'Command Overview' },
  { id: 'location', label: 'Disaster Location', step: 1 },
  { id: 'upload', label: 'Image Upload', step: 2 },
  { id: 'detection', label: 'AI Detection', step: 3 },
  { id: 'assessment', label: 'Damage Assessment', step: 4 },
  { id: 'priority', label: 'Priority Analysis', step: 5 },
  { id: 'map', label: 'Live Map', step: 6 },
  { id: 'recommendations', label: 'AI Recommendations', step: 7 },
  { id: 'reports', label: 'Reports & Export' },
];
