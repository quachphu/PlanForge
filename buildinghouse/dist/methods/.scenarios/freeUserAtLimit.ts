import { ensureTestUser, seedProjectFromPlan } from './_helpers/seed';
import { SEED_PLANS } from './_helpers/seedPlans';

/**
 * Free user with exactly 3 projects (tier limit hit). Demonstrates the
 * locked New Project button and upgrade modal trigger.
 */
export async function freeUserAtLimit() {
  const userId = await ensureTestUser({ tier: 'free' });

  // Use the first three seed plans
  for (const plan of SEED_PLANS.slice(0, 3)) {
    await seedProjectFromPlan(userId, plan);
  }

  console.log('Seeded free user at 3-project limit.');
}
