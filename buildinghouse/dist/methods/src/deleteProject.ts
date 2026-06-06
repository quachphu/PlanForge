import { auth, db } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';

export async function deleteProject(input: { projectId: string }) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const project = await Projects.get(input.projectId);
  if (!project) {
    return { deleted: false };
  }
  if (project.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }

  // Hard-delete the project AND all its plan generations
  const projectId = input.projectId;
  await db.batch(
    Projects.remove(input.projectId),
    PlanGenerations.removeAll(
      (pg, $) => pg.projectId === $.projectId,
      { projectId }, // bindings: lifts closure var so removeAll compiles to SQL
    ),
  );

  return { deleted: true };
}
