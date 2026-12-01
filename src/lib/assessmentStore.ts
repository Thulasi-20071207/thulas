import type { AssessmentRecord } from './types';
import { supabase, isDbConfigured } from './supabase';

interface AssessmentRow {
  id: string;
  region_id: string;
  created_at: string;
  image_count: number;
  buildings_assessed: number;
  critical_count: number;
  avg_damage_percent: number;
  top_priority_score: number;
  image_names: string[] | null;
  status: 'ai-analyzed' | 'pending-review';
}

/**
 * Persists an assessment record. Returns an error string on failure instead of
 * throwing so the UI can show a soft warning without losing the user's work.
 */
export async function saveAssessment(
  record: Omit<AssessmentRecord, 'id' | 'createdAt'>
): Promise<string | null> {
  if (!isDbConfigured || !supabase) {
    return 'Cloud storage is not connected — the report was not saved to the database.';
  }
  const { error } = await supabase.from('assessments').insert({
    region_id: record.regionId,
    image_count: record.imageCount,
    buildings_assessed: record.buildingsAssessed,
    critical_count: record.criticalCount,
    avg_damage_percent: record.avgDamagePercent,
    top_priority_score: record.topPriorityScore,
    image_names: record.imageNames,
    status: record.status,
  });
  return error ? `Could not save assessment: ${error.message}` : null;
}

export async function loadAssessments(): Promise<{ data: AssessmentRecord[]; error: string | null }> {
  if (!isDbConfigured || !supabase) {
    return { data: [], error: 'Cloud storage is not connected — past assessments unavailable.' };
  }
  const { data, error } = await supabase
    .from('assessments')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return { data: [], error: error.message };
  return {
    data: (data ?? []).map((row: AssessmentRow) => ({
      id: row.id,
      regionId: row.region_id,
      createdAt: row.created_at,
      imageCount: row.image_count,
      buildingsAssessed: row.buildings_assessed,
      criticalCount: row.critical_count,
      avgDamagePercent: row.avg_damage_percent,
      topPriorityScore: row.top_priority_score,
      imageNames: row.image_names ?? [],
      status: row.status,
    })),
    error: null,
  };
}
