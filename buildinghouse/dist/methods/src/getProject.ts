import { auth } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';

/**
 * Returns a single project plus its current plan generation (parsed).
 * Throws 404 if the project doesn't exist or isn't owned by the current user.
 */
export async function getProject(input: { projectId: string }) {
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

  let plan = null;
  if (project.currentPlanId) {
    const planRow = await PlanGenerations.get(project.currentPlanId);
    if (planRow) {
      plan = {
        id: planRow.id,
        status: planRow.status,
        sitePlan: planRow.sitePlan ? safeParse(planRow.sitePlan) : null,
        costEstimate: planRow.costEstimate ? safeParse(planRow.costEstimate) : null,
        zoningNotes: planRow.zoningNotes ? safeParse(planRow.zoningNotes) : null,
        thumbnailUrl: planRow.thumbnailUrl ?? null,
        errorMessage: planRow.errorMessage ?? null,
        validationWarning: planRow.validationWarning ?? null,
        createdAt: planRow.created_at,
      };
    }
  }

  return {
    project: {
      id: project.id,
      name: project.name,
      city: project.city,
      state: project.state,
      lotWidthFt: project.lotWidthFt,
      lotDepthFt: project.lotDepthFt,
      projectType: project.projectType,
      description: project.description,
      status: project.status,
      shareEnabled: project.shareEnabled,
      shareSlug: project.shareSlug,
      currentPlanId: project.currentPlanId ?? null,
      createdAt: project.created_at,
      updatedAt: project.updated_at,
    },
    plan,
  };
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
