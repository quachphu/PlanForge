import { auth, db } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';

/**
 * Returns the current user's projects with summary info for the dashboard:
 * project metadata + thumbnail + cost estimate range + zone code.
 */
export async function listProjects() {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const ownerId = auth.userId;

  const projects = await Projects.filter(
    (p, $) => p.ownerId === $.ownerId,
    { ownerId }, // bindings: lifts closure var so filter compiles to SQL
  ).sortBy((p) => p.created_at).reverse();

  // Batch-fetch the current plan generations for projects that have one
  const planIds = projects.map((p) => p.currentPlanId).filter((id): id is string => !!id);
  const plans = planIds.length
    ? await db.batch(...planIds.map((id) => PlanGenerations.get(id)))
    : [];

  const plansById = new Map<string, (typeof plans)[number]>();
  plans.forEach((plan, i) => {
    if (plan) plansById.set(planIds[i], plan);
  });

  return {
    projects: projects.map((p) => {
      const plan = p.currentPlanId ? plansById.get(p.currentPlanId) : null;
      let costRangeLow: number | null = null;
      let costRangeHigh: number | null = null;
      let zoneCode: string | null = null;

      if (plan?.costEstimate) {
        try {
          const cost = JSON.parse(plan.costEstimate);
          costRangeLow = cost.grandTotalLow;
          costRangeHigh = cost.grandTotalHigh;
        } catch {
          // ignore parse errors — older or corrupt rows
        }
      }
      if (plan?.zoningNotes) {
        try {
          const zoning = JSON.parse(plan.zoningNotes);
          zoneCode = zoning.zoneCode;
        } catch {
          // ignore
        }
      }

      return {
        id: p.id,
        name: p.name,
        city: p.city,
        state: p.state,
        lotWidthFt: p.lotWidthFt,
        lotDepthFt: p.lotDepthFt,
        projectType: p.projectType,
        description: p.description,
        status: p.status,
        shareEnabled: p.shareEnabled,
        shareSlug: p.shareSlug,
        currentPlanId: p.currentPlanId ?? null,
        thumbnailUrl: plan?.thumbnailUrl ?? null,
        costRangeLow,
        costRangeHigh,
        zoneCode,
        createdAt: p.created_at,
        updatedAt: p.updated_at,
      };
    }),
  };
}
