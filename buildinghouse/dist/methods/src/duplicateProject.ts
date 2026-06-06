import { auth, db } from '@mindstudio-ai/agent';
import { Users } from './tables/users';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';
import { generateShareSlug } from './common/slug';

const FREE_TIER_LIMIT = 3;

export async function duplicateProject(input: { projectId: string }) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const ownerId = auth.userId;

  const source = await Projects.get(input.projectId);
  if (!source || source.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }

  // Tier limit check
  const [user, projectCount] = await db.batch(
    Users.get(auth.userId),
    Projects.count(
      (p, $) => p.ownerId === $.ownerId,
      { ownerId }, // bindings: lifts closure var so count compiles to SQL
    ),
  );

  if (!user) throw new Error('User not found.');

  if (user.tier === 'free' && projectCount >= FREE_TIER_LIMIT) {
    const error = new Error(`You're at ${FREE_TIER_LIMIT} projects on the free plan. Upgrade to Pro for unlimited.`);
    (error as Error & { code: string }).code = 'tier_limit_exceeded';
    throw error;
  }

  const newName = source.name.endsWith(' (copy)') ? source.name : `${source.name} (copy)`;

  const duplicate = await Projects.push({
    ownerId: db.userRef(auth.userId),
    name: newName,
    city: source.city,
    state: source.state,
    lotWidthFt: source.lotWidthFt,
    lotDepthFt: source.lotDepthFt,
    projectType: source.projectType,
    description: source.description,
    status: source.status,
    shareEnabled: false,
    shareSlug: generateShareSlug(),
  });

  // Duplicate the current plan generation if it exists
  let newPlanId: string | undefined;
  if (source.currentPlanId) {
    const sourcePlan = await PlanGenerations.get(source.currentPlanId);
    if (sourcePlan) {
      const newPlan = await PlanGenerations.push({
        projectId: duplicate.id,
        status: sourcePlan.status,
        city: sourcePlan.city,
        state: sourcePlan.state,
        lotWidthFt: sourcePlan.lotWidthFt,
        lotDepthFt: sourcePlan.lotDepthFt,
        projectType: sourcePlan.projectType,
        description: sourcePlan.description,
        sitePlan: sourcePlan.sitePlan,
        costEstimate: sourcePlan.costEstimate,
        zoningNotes: sourcePlan.zoningNotes,
        validationWarning: sourcePlan.validationWarning,
        thumbnailUrl: sourcePlan.thumbnailUrl,
      });
      newPlanId = newPlan.id;
      await Projects.update(duplicate.id, { currentPlanId: newPlanId });
    }
  }

  return { projectId: duplicate.id };
}
