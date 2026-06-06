import { db } from '@mindstudio-ai/agent';

export interface UserRow {
  // Auth-managed columns
  email: string;
  // App-managed
  displayName?: string;
  tier: 'free' | 'pro';
}

export const Users = db.defineTable<UserRow>('users', {
  defaults: { tier: 'free' },
});
