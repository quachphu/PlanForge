import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';

/**
 * Public method (no auth). Looks up a project by share slug and returns it
 * read-only. Returns minimal data — never exposes the owner's identity or email.
 */
export async function getSharedProject(input: { shareSlug: string }) {
  if (!input.shareSlug) {
    throw new Error('Share link not found.');
  }

  const slug = input.shareSlug;
  const project = await Projects.findOne(
    (p, $) => p.shareSlug === $.slug,
    { slug }, // bindings: lifts closure var so findOne compiles to SQL
  );

  if (!project || !project.shareEnabled) {
    throw new Error('This plan is not shared.');
  }

  let plan = null;
  if (project.currentPlanId) {
    const planRow = await PlanGenerations.get(project.currentPlanId);
    if (planRow && planRow.status === 'complete') {
      plan = {
        id: planRow.id,
        status: planRow.status,
        sitePlan: planRow.sitePlan ? safeParse(planRow.sitePlan) : null,
        costEstimate: planRow.costEstimate ? safeParse(planRow.costEstimate) : null,
        zoningNotes: planRow.zoningNotes ? safeParse(planRow.zoningNotes) : null,
        thumbnailUrl: planRow.thumbnailUrl ?? null,
        validationWarning: planRow.validationWarning ?? null,
        createdAt: planRow.created_at,
      };
    }
  }

  if (!plan) {
    throw new Error('This plan is not shared.');
  }

  // Deliberately omits ownerId, email, etc.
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
      createdAt: project.created_at,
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
