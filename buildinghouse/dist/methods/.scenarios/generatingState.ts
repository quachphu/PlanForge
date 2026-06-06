import { db } from '@mindstudio-ai/agent';
import { Projects } from '../src/tables/projects';
import { PlanGenerations } from '../src/tables/planGenerations';
import { generateShareSlug } from '../src/common/slug';
import { ensureTestUser } from './_helpers/seed';

/**
 * User with one project currently in `generating` status. Lets the developer
 * see the canvas skeleton and progress UI without waiting for an actual AI call.
 */
export async function generatingState() {
  const userId = await ensureTestUser({ tier: 'free' });

  const pg = await PlanGenerations.push({
    projectId: 'placeholder',
    status: 'generating',
    city: 'Austin',
    state: 'TX',
    lotWidthFt: 100,
    lotDepthFt: 150,
    projectType: 'residential',
    description: 'A 4-unit apartment complex with parking, green space, and a small community area.',
  });

  const project = await Projects.push({
    ownerId: db.userRef(userId),
    name: 'Generating apartment plan',
    city: 'Austin',
    state: 'TX',
    lotWidthFt: 100,
    lotDepthFt: 150,
    projectType: 'residential',
    description: 'A 4-unit apartment complex with parking, green space, and a small community area.',
    status: 'generating',
    shareEnabled: false,
    shareSlug: generateShareSlug(),
    currentPlanId: pg.id,
  });

  await PlanGenerations.update(pg.id, { projectId: project.id });

  console.log('Seeded generating-state project.');
}
