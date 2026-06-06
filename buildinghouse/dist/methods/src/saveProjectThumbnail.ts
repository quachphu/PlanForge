import { auth } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';

/**
 * Updates the thumbnail URL on a plan generation. Called by the frontend
 * after rendering the SVG to a PNG and uploading it via platform.uploadFile.
 *
 * Per architecture decision: thumbnails are generated client-side rather than
 * server-side because the SVG renderer already runs in the browser and we
 * avoid an extra slow round-trip after AI generation.
 */
export async function saveProjectThumbnail(input: {
  projectId: string;
  planId: string;
  thumbnailUrl: string;
}) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const project = await Projects.get(input.projectId);
  if (!project || project.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }

  const plan = await PlanGenerations.get(input.planId);
  if (!plan || plan.projectId !== input.projectId) {
    throw new Error('Plan not found.');
  }

  await PlanGenerations.update(input.planId, {
    thumbnailUrl: input.thumbnailUrl,
  });

  return { ok: true };
}
