import { db, type User } from '@mindstudio-ai/agent';

export type ProjectType = 'residential' | 'commercial' | 'mixed-use' | 'industrial' | 'educational';
export type ProjectStatus = 'draft' | 'generating' | 'complete' | 'error';

export interface ProjectRow {
  ownerId: User;
  name: string;
  city: string;
  state: string; // 2-letter US state code
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: ProjectType;
  description: string;
  status: ProjectStatus;
  shareEnabled: boolean;
  shareSlug: string;
  currentPlanId?: string; // points to a plan_generations row
}

export const Projects = db.defineTable<ProjectRow>('projects', {
  unique: [['shareSlug']],
  defaults: {
    status: 'draft',
    shareEnabled: false,
  },
});
