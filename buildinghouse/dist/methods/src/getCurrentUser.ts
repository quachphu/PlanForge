import { auth, db } from '@mindstudio-ai/agent';
import { Users } from './tables/users';
import { Projects } from './tables/projects';

/**
 * Returns the current user's profile plus their active project count for
 * tier-limit checks. Returns null if not authenticated.
 *
 * Side effect: on first call where the user has 0 projects, attempt to claim
 * any "orphaned" demo projects (projects whose ownerId references a user that
 * no longer exists in the users table) for this user. This handles the dev
 * scenario where the seeding creates a user with a different id than the
 * platform's auth flow eventually assigns.
 */
export async function getCurrentUser() {
  if (!auth.userId) {
    return { user: null, projectCount: 0 };
  }

  const ownerId = auth.userId;

  const [user, ownedProjects] = await db.batch(
    Users.get(auth.userId),
    Projects.filter(
      (p, $) => p.ownerId === $.ownerId,
      { ownerId }, // bindings: lifts closure var so filter compiles to SQL
    ),
  );

  if (!user) {
    return { user: null, projectCount: 0 };
  }

  // Backfill tier for users created by the platform's auth flow.
  // The auth flow creates rows with only the auth-managed columns (email),
  // so app-managed fields like `tier` start as null. The table's `defaults`
  // only apply on push/upsert from our code, not on auth-created rows.
  if (!user.tier) {
    await Users.update(user.id, { tier: 'free' });
    user.tier = 'free';
  }

  let projectCount = ownedProjects.length;

  // Claim orphaned demo projects on first sign-in. Only do this if the user
  // currently has zero projects (otherwise we don't want to disturb anything).
  if (projectCount === 0) {
    const allProjects = await Projects.toArray();
    const allUsers = await Users.toArray();
    const userIds = new Set(allUsers.map((u) => u.id));
    const orphans = allProjects.filter((p) => !userIds.has(p.ownerId));
    if (orphans.length > 0) {
      await db.batch(...orphans.map((p) => Projects.update(p.id, { ownerId: db.userRef(ownerId) })));
      projectCount = orphans.length;
    }
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName ?? null,
      tier: user.tier,
      createdAt: user.created_at,
    },
    projectCount,
  };
}
