import { db } from '@mindstudio-ai/agent';
import { Projects } from '../src/tables/projects';
import { PlanGenerations } from '../src/tables/planGenerations';
import { generateShareSlug } from '../src/common/slug';
import { ensureTestUser } from './_helpers/seed';

/**
 * User with one project in `error` status. Demonstrates the retry UI
 * and error messaging.
 */
export async function errorState() {
  const userId = await ensureTestUser({ tier: 'free' });

  const pg = await PlanGenerations.push({
    projectId: 'placeholder',
    status: 'error',
    city: 'Phoenix',
    state: 'AZ',
    lotWidthFt: 50,
    lotDepthFt: 80,
    projectType: 'commercial',
    description: 'A 50-story skyscraper with rooftop helipad.',
    errorMessage: 'Plan generation failed. Try regenerating, or simplify the description.',
  });

  const project = await Projects.push({
    ownerId: db.userRef(userId),
    name: 'Failed generation',
    city: 'Phoenix',
    state: 'AZ',
    lotWidthFt: 50,
    lotDepthFt: 80,
    projectType: 'commercial',
    description: 'A 50-story skyscraper with rooftop helipad.',
    status: 'error',
    shareEnabled: false,
    shareSlug: generateShareSlug(),
    currentPlanId: pg.id,
  });

  await PlanGenerations.update(pg.id, { projectId: project.id });

  console.log('Seeded error-state project.');
}
