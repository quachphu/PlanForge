import { auth } from '@mindstudio-ai/agent';
import { Users } from './tables/users';

export async function updateUserProfile(input: { displayName?: string }) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const updates: { displayName?: string } = {};
  if (input.displayName !== undefined) {
    const trimmed = input.displayName.trim();
    if (trimmed.length > 80) {
      throw new Error('Display name must be 80 characters or fewer.');
    }
    updates.displayName = trimmed;
  }

  const updated = await Users.update(auth.userId, updates);

  return {
    user: {
      id: updated.id,
      email: updated.email,
      displayName: updated.displayName ?? null,
      tier: updated.tier,
      createdAt: updated.created_at,
    },
  };
}
