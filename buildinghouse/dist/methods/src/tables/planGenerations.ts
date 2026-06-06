import { db } from '@mindstudio-ai/agent';

export type GenerationStatus = 'generating' | 'complete' | 'error';

export interface PlanGenerationRow {
  projectId: string;
  status: GenerationStatus;
  // Snapshot of inputs at generation time
  city: string;
  state: string;
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: string;
  description: string;
  // Outputs (stored as JSON strings, parsed on read)
  sitePlan?: string;
  costEstimate?: string;
  zoningNotes?: string;
  errorMessage?: string;
  validationWarning?: string;
  thumbnailUrl?: string;
}

export const PlanGenerations = db.defineTable<PlanGenerationRow>('plan_generations');
