import { auth } from '@mindstudio-ai/agent';
import { Projects, type ProjectType } from './tables/projects';

export async function updateProject(input: {
  projectId: string;
  name?: string;
  city?: string;
  state?: string;
  lotWidthFt?: number;
  lotDepthFt?: number;
  projectType?: ProjectType;
  description?: string;
}) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const project = await Projects.get(input.projectId);
  if (!project) {
    throw new Error('Project not found.');
  }
  if (project.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) {
    const trimmed = input.name.trim();
    if (!trimmed) throw new Error('Project name cannot be empty.');
    if (trimmed.length > 200) throw new Error('Project name is too long.');
    updates.name = trimmed;
  }
  if (input.city !== undefined) {
    if (!input.city.trim()) throw new Error('City cannot be empty.');
    updates.city = input.city.trim();
  }
  if (input.state !== undefined) {
    if (!input.state.trim()) throw new Error('State cannot be empty.');
    updates.state = input.state.trim().toUpperCase();
  }
  if (input.lotWidthFt !== undefined) {
    if (input.lotWidthFt < 20 || input.lotWidthFt > 5000) {
      throw new Error('Lot width must be between 20 and 5,000 feet.');
    }
    updates.lotWidthFt = Math.round(input.lotWidthFt);
  }
  if (input.lotDepthFt !== undefined) {
    if (input.lotDepthFt < 20 || input.lotDepthFt > 5000) {
      throw new Error('Lot depth must be between 20 and 5,000 feet.');
    }
    updates.lotDepthFt = Math.round(input.lotDepthFt);
  }
  if (input.projectType !== undefined) {
    updates.projectType = input.projectType;
  }
  if (input.description !== undefined) {
    updates.description = input.description.trim();
  }

  const updated = await Projects.update(input.projectId, updates);

  return {
    project: {
      id: updated.id,
      name: updated.name,
      city: updated.city,
      state: updated.state,
      lotWidthFt: updated.lotWidthFt,
      lotDepthFt: updated.lotDepthFt,
      projectType: updated.projectType,
      description: updated.description,
      status: updated.status,
      shareEnabled: updated.shareEnabled,
      shareSlug: updated.shareSlug,
      currentPlanId: updated.currentPlanId ?? null,
      updatedAt: updated.updated_at,
    },
  };
}
