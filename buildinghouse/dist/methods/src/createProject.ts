import { auth, db } from '@mindstudio-ai/agent';
import { Users } from './tables/users';
import { Projects } from './tables/projects';
import { generateShareSlug } from './common/slug';

const FREE_TIER_LIMIT = 3;

export async function createProject(input: {
  name?: string;
  city: string;
  state: string;
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: 'residential' | 'commercial' | 'mixed-use' | 'industrial' | 'educational';
  description: string;
}) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const ownerId = auth.userId;

  // Validate inputs
  if (input.lotWidthFt < 20 || input.lotWidthFt > 5000) {
    throw new Error('Lot width must be between 20 and 5,000 feet.');
  }
  if (input.lotDepthFt < 20 || input.lotDepthFt > 5000) {
    throw new Error('Lot depth must be between 20 and 5,000 feet.');
  }
  if (!input.city.trim()) {
    throw new Error('City is required.');
  }
  if (!input.state.trim()) {
    throw new Error('State is required.');
  }

  // Check tier limit (Pro = unlimited; Free = 3 projects)
  const [user, projectCount] = await db.batch(
    Users.get(auth.userId),
    Projects.count(
      (p, $) => p.ownerId === $.ownerId,
      { ownerId }, // bindings: lifts closure var so count compiles to SQL
    ),
  );

  if (!user) {
    throw new Error('User account not found.');
  }

  if (user.tier === 'free' && projectCount >= FREE_TIER_LIMIT) {
    const error = new Error(`You're at ${FREE_TIER_LIMIT} projects on the free plan. Upgrade to Pro for unlimited.`);
    (error as Error & { code: string }).code = 'tier_limit_exceeded';
    throw error;
  }

  const project = await Projects.push({
    ownerId: db.userRef(auth.userId),
    name: input.name?.trim() || 'Untitled project',
    city: input.city.trim(),
    state: input.state.trim().toUpperCase(),
    lotWidthFt: Math.round(input.lotWidthFt),
    lotDepthFt: Math.round(input.lotDepthFt),
    projectType: input.projectType,
    description: input.description.trim(),
    status: 'draft',
    shareEnabled: false,
    shareSlug: generateShareSlug(),
  });

  return {
    projectId: project.id,
  };
}
