import { auth } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';

export async function setProjectShareEnabled(input: {
  projectId: string;
  enabled: boolean;
}) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const project = await Projects.get(input.projectId);
  if (!project || project.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }

  const updated = await Projects.update(input.projectId, {
    shareEnabled: input.enabled,
  });

  return {
    shareEnabled: updated.shareEnabled,
    shareSlug: updated.shareSlug,
  };
}
