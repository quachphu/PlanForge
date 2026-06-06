import { ensureTestUser } from './_helpers/seed';

/**
 * Free user with no projects. Demonstrates the empty dashboard state and
 * the new project flow from a clean slate.
 */
export async function freeUserEmpty() {
  await ensureTestUser({ tier: 'free' });
  console.log('Seeded free user with no projects.');
}
