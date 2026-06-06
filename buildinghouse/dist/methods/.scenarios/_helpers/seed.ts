/**
 * Common scenario seed helpers. Find-or-create the dev test user, seed projects.
 */

import { db } from '@mindstudio-ai/agent';
import { Users } from '../../src/tables/users';
import { Projects } from '../../src/tables/projects';
import { PlanGenerations } from '../../src/tables/planGenerations';
import { generateShareSlug } from '../../src/common/slug';
import type { SeedPlan } from './seedPlans';

const TEST_EMAIL = 'remy@mindstudio.ai';

/**
 * Find or create the dev test user. Returns the user id (UUID).
 * The dev sandbox can only authenticate as this user via the test-bypass.
 */
export async function ensureTestUser(opts: { tier: 'free' | 'pro' }): Promise<string> {
  const existing = await Users.findOne(
    (u, $) => u.email === $.email,
    { email: TEST_EMAIL }, // bindings: lifts closure var so findOne compiles to SQL
  );

  if (existing) {
    // Update tier and displayName so scenarios can re-run cleanly
    if (existing.tier !== opts.tier) {
      await Users.update(existing.id, { tier: opts.tier });
    }
    return existing.id;
  }

  const created = await Users.push({
    email: TEST_EMAIL,
    displayName: 'Test User',
    tier: opts.tier,
  });
  return created.id;
}

// Warm up the SDK's schema cache for the projects table so the first push
// of a session correctly prefixes User-typed columns. Without this, the very
// first Projects.push() in a session writes ownerId without the @@user@@
// prefix, and downstream filters fail to match.
let warmedUp = false;
async function warmUpProjectsSchema(): Promise<void> {
  if (warmedUp) return;
  warmedUp = true;
  // A cheap read forces the SDK to hydrate the table schema metadata.
  await Projects.count();
}

/**
 * Seed a project with a complete plan generation.
 * Returns the project id.
 */
export async function seedProjectFromPlan(userId: string, plan: SeedPlan): Promise<string> {
  await warmUpProjectsSchema();

  // Create the plan_generations row first
  const pg = await PlanGenerations.push({
    projectId: 'placeholder', // updated below after project exists
    status: 'complete',
    city: plan.city,
    state: plan.state,
    lotWidthFt: plan.lotWidthFt,
    lotDepthFt: plan.lotDepthFt,
    projectType: plan.projectType,
    description: plan.description,
    sitePlan: JSON.stringify(plan.sitePlan),
    costEstimate: JSON.stringify(plan.costEstimate),
    zoningNotes: JSON.stringify(plan.zoningNotes),
    thumbnailUrl: plan.thumbnailUrl,
  });

  const project = await Projects.push({
    ownerId: db.userRef(userId),
    name: plan.name,
    city: plan.city,
    state: plan.state,
    lotWidthFt: plan.lotWidthFt,
    lotDepthFt: plan.lotDepthFt,
    projectType: plan.projectType,
    description: plan.description,
    status: 'complete',
    shareEnabled: !!plan.shareEnabled,
    shareSlug: generateShareSlug(),
    currentPlanId: pg.id,
  });

  // Update the plan generation row with the real project id
  await PlanGenerations.update(pg.id, { projectId: project.id });

  return project.id;
}
