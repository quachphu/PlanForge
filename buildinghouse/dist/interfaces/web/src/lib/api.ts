import { createClient } from '@mindstudio-ai/interface';
import type {
  AppUser, Project, ProjectSummary, FullPlan, RegionalRates,
  ProjectType, GenerationStreamEvent, ZoningNotes,
} from './types';

export const api = createClient<{
  getCurrentUser(): Promise<{ user: AppUser | null; projectCount: number }>;
  updateUserProfile(input: { displayName?: string }): Promise<{ user: AppUser }>;
  getRegionalRates(): Promise<RegionalRates>;
  listProjects(): Promise<{ projects: ProjectSummary[] }>;
  getProject(input: { projectId: string }): Promise<{ project: Project; plan: FullPlan | null }>;
  createProject(input: {
    name?: string;
    city: string;
    state: string;
    lotWidthFt: number;
    lotDepthFt: number;
    projectType: ProjectType;
    description: string;
  }): Promise<{ projectId: string }>;
  updateProject(input: {
    projectId: string;
    name?: string;
    city?: string;
    state?: string;
    lotWidthFt?: number;
    lotDepthFt?: number;
    projectType?: ProjectType;
    description?: string;
  }): Promise<{ project: Project }>;
  deleteProject(input: { projectId: string }): Promise<{ deleted: boolean }>;
  duplicateProject(input: { projectId: string }): Promise<{ projectId: string }>;
  generateProjectPlan(
    input: { projectId: string },
    opts?: { stream?: boolean; onStreamData?: (data: GenerationStreamEvent) => void }
  ): Promise<{ planId: string }>;
  setProjectShareEnabled(input: { projectId: string; enabled: boolean }): Promise<{ shareEnabled: boolean; shareSlug: string }>;
  saveProjectThumbnail(input: { projectId: string; planId: string; thumbnailUrl: string }): Promise<{ ok: boolean }>;
  getSharedProject(input: { shareSlug: string }): Promise<{
    project: Omit<Project, 'shareEnabled' | 'shareSlug' | 'currentPlanId' | 'status' | 'updatedAt'>;
    plan: { id: string; status: string; sitePlan: ZoningNotes['setbacks'] extends never ? never : any; costEstimate: any; zoningNotes: any; thumbnailUrl: string | null; validationWarning: string | null; createdAt: number };
  }>;
  exportProjectPdf(input: { projectId: string }): Promise<{ url: string }>;
}>();
