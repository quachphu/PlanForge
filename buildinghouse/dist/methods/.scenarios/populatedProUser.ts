import { ensureTestUser, seedProjectFromPlan } from './_helpers/seed';
import { SEED_PLANS } from './_helpers/seedPlans';

/**
 * Populated Pro user with five completed projects across all project types
 * and US cities. The first project has sharing enabled.
 */
export async function populatedProUser() {
  const userId = await ensureTestUser({ tier: 'pro' });

  for (const plan of SEED_PLANS) {
    await seedProjectFromPlan(userId, plan);
  }

  console.log(`Seeded ${SEED_PLANS.length} projects for Pro user.`);
}
