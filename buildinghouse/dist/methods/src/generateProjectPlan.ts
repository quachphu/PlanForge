import { auth, mindstudio, stream } from '@mindstudio-ai/agent';
import { Projects } from './tables/projects';
import { PlanGenerations } from './tables/planGenerations';
import { resolveRegion } from './common/regionalCostData';
import type { GenerationResult } from './common/types';

/**
 * The core AI generation method. Streams progress events to the frontend via
 * structured stream({}) calls (NOT raw text tokens — partial JSON is unrenderable).
 *
 * Architecture: single generateText call with structured JSON output containing
 * site plan zones, cost estimate, and zoning notes. The model can reference its
 * own zone areas when computing costs, ensuring coherence across the three outputs.
 */
export async function generateProjectPlan(input: { projectId: string }) {
  if (!auth.userId) {
    throw new Error('Sign in required.');
  }

  const project = await Projects.get(input.projectId);
  if (!project || project.ownerId !== auth.userId) {
    throw new Error('Project not found.');
  }

  // Resolve region so we can pass exact multiplier into the prompt
  const region = resolveRegion(project.city, project.state);

  // Create the plan_generations row immediately. Frontend gets planId from
  // the first stream event so it can recover via polling if SSE drops.
  const plan = await PlanGenerations.push({
    projectId: project.id,
    status: 'generating',
    city: project.city,
    state: project.state,
    lotWidthFt: project.lotWidthFt,
    lotDepthFt: project.lotDepthFt,
    projectType: project.projectType,
    description: project.description,
  });

  await Projects.update(project.id, {
    status: 'generating',
    currentPlanId: plan.id,
  });

  await stream({
    status: 'started',
    planId: plan.id,
    message: 'Analyzing lot constraints...',
  });

  try {
    await stream({ status: 'progress', message: 'Drafting layout...' });

    const prompt = buildGenerationPrompt({
      city: project.city,
      state: project.state,
      lotWidthFt: project.lotWidthFt,
      lotDepthFt: project.lotDepthFt,
      projectType: project.projectType,
      description: project.description,
      regionalMultiplier: region.multiplier,
      regionLabel: region.label,
    });

    const { content } = await mindstudio.generateText({
      message: prompt,
      modelOverride: {
        model: 'claude-4-6-sonnet',
        temperature: 0.15,
        maxResponseTokens: 16000,
      },
      structuredOutputType: 'json',
      structuredOutputExample: JSON.stringify(EXAMPLE_OUTPUT),
    });

    let result: GenerationResult;
    try {
      result = JSON.parse(content) as GenerationResult;
    } catch (err) {
      throw new Error(`Failed to parse generation output: ${(err as Error).message}`);
    }

    // Guard against missing fields
    if (!result.sitePlan || !Array.isArray(result.sitePlan) || result.sitePlan.length === 0) {
      throw new Error('Generation produced an empty site plan.');
    }
    if (!result.costEstimate || !Array.isArray(result.costEstimate.categories)) {
      throw new Error('Generation produced an invalid cost estimate.');
    }
    if (!result.zoningNotes) {
      throw new Error('Generation produced no zoning notes.');
    }

    await stream({ status: 'progress', message: 'Finalizing...' });

    await PlanGenerations.update(plan.id, {
      status: 'complete',
      sitePlan: JSON.stringify(result.sitePlan),
      costEstimate: JSON.stringify(result.costEstimate),
      zoningNotes: JSON.stringify(result.zoningNotes),
      validationWarning: result.validationWarning ?? undefined,
    });

    // If the project name is still "Untitled project", auto-name from the description
    let projectUpdates: Record<string, unknown> = { status: 'complete' };
    if (project.name === 'Untitled project' && project.description.trim()) {
      const autoName = project.description.split(/[.,\n]/)[0].trim().slice(0, 80);
      if (autoName) projectUpdates.name = autoName;
    }
    await Projects.update(project.id, projectUpdates);

    await stream({
      status: 'complete',
      planId: plan.id,
      message: 'Plan ready.',
      summary: {
        zones: result.sitePlan.length,
        grandTotalLow: result.costEstimate.grandTotalLow,
        grandTotalHigh: result.costEstimate.grandTotalHigh,
        zoneCode: result.zoningNotes.zoneCode,
      },
    });

    return { planId: plan.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Generation failed.';
    console.error('Plan generation failed:', err);

    await PlanGenerations.update(plan.id, {
      status: 'error',
      errorMessage: message,
    });
    await Projects.update(project.id, { status: 'error' });

    await stream({
      status: 'error',
      planId: plan.id,
      message,
    });

    throw new Error('Plan generation failed. Try regenerating, or simplify the description.');
  }
}

// ─── Prompt construction ─────────────────────────────────────────────────────

function buildGenerationPrompt(p: {
  city: string;
  state: string;
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: string;
  description: string;
  regionalMultiplier: number;
  regionLabel: string;
}): string {
  const lotSqft = p.lotWidthFt * p.lotDepthFt;
  return `You are a licensed urban planner, registered architect (AIA), and certified construction cost estimator with 25+ years of US practice. You have deep expertise in IBC/IRC building codes, ADA compliance, local zoning ordinances across all 50 states, and regional construction cost indices.

Project input:
- Location: ${p.city}, ${p.state}
- Lot: ${p.lotWidthFt}ft wide x ${p.lotDepthFt}ft deep = ${lotSqft.toLocaleString()} sqft
- Project type: ${p.projectType}
- Developer description: "${p.description || '[empty — produce a default layout for this project type]'}"
- Regional cost multiplier: ${p.regionalMultiplier} (${p.regionLabel})

Produce a single JSON object matching the example structure exactly. Three outputs in one response: site plan zones, cost estimate, zoning notes.

## Step 1: Validate

If the inputs have problems, set validationWarning to a short, actionable explanation. Always still produce a complete sitePlan, costEstimate, and zoningNotes — scale things down or use defaults when needed. Do NOT refuse to generate. Validation warnings to consider:
- Description fewer than 8 meaningful words: "More detail in the description will produce a more tailored plan. Generated a default ${p.projectType} layout."
- Lot below 1,500 sqft for residential, 2,500 sqft for commercial/mixed-use/educational, 4,000 sqft for industrial: warn about minimum and scale the program down.
- Description conflicts with project type: warn and reconcile by following the project type.
- Geometrically impossible program: warn and produce a smaller realistic version.

If everything looks good, set validationWarning to null.

## Step 2: Site plan zones

Coordinate system: (0,0) is bottom-left. X axis is width (0 to ${p.lotWidthFt}). Y axis is depth (0 to ${p.lotDepthFt}). All polygon vertices in feet.

Rules:
- Place setback zones first (front along Y=0 edge, rear along Y=${p.lotDepthFt}, left along X=0, right along X=${p.lotWidthFt}). Use realistic setbacks for ${p.city}, ${p.state} and project type.
- Place buildings inside the buildable envelope (inside setbacks). Realistic footprint sizes for the program described.
- Place parking to meet typical minimums (e.g., 2 spaces/dwelling unit residential, ~3 spaces/1000sqft commercial). Each parking space is roughly 9x18 ft; bundle into rectangles.
- Add walkways connecting parking and street to building entries.
- Fill the remainder with green/landscape zones. Every square foot accounted for.
- Polygons must fit entirely within [0,0]–[${p.lotWidthFt},${p.lotDepthFt}].
- Non-setback zones must NOT overlap each other.
- Vertices listed counter-clockwise.
- areaSqft must match the polygon area (use shoelace formula).
- Labels are descriptive: include zone purpose AND key measurements ("Front Setback (20ft)", "Building A — 3,600 sqft footprint", "Parking — 12 spaces").
- Use rectangles where possible (4 vertices) — simpler is more legible. Complex polygons only when needed.

## Step 3: Cost estimate

Base costs on the BUILDING FOOTPRINT square footage (sum of building zones), not the full lot. For multi-story implied projects, multiply footprint by typical story count (residential default 2, commercial default 1-2, mixed-use 3-4, educational 1-2, industrial 1).

US 2026 base rates per gross building sqft:
- Residential: $190/sqft midpoint
- Commercial: $275/sqft midpoint
- Mixed-use: $300/sqft midpoint
- Industrial: $130/sqft midpoint
- Educational: $350/sqft midpoint

Apply regional multiplier ${p.regionalMultiplier} to the base.

Six categories with this typical breakdown of total construction cost:
- Foundation: ~10%
- Structure: ~30%
- MEP: ~20%
- Finishes: ~22%
- Site Work: ~8%
- Contingency: ~10% (computed on subtotal of the other five)

Each category has lowEstimate and highEstimate (about ±15% from midpoint). grandTotalLow/grandTotalHigh sum the categories. Notes are 1-2 short sentences with realistic detail (soil type, finish grade, code requirements).

basedOn: a one-line methodology note, like "${p.regionLabel} regional rates applied to ${p.projectType} baseline ($X/sqft midpoint, ${p.regionalMultiplier}x multiplier)."

## Step 4: Zoning notes

zoneCode: Best-fit standard zone code for the project type and city. Use real codes:
- Residential: R-1 (low density), R-2 (medium), R-3 (high)
- Commercial: C-1 (neighborhood), C-2 (general), CBD
- Mixed-use: MU, MU-3, MU-5
- Industrial: M-1 (light), M-2 (heavy), I-1
- Educational: P, I, P/I

zoneDescription: One short sentence describing the zone.

setbacks: Realistic typical values for ${p.city}, ${p.state} and the zone type. Front setbacks for urban areas (NYC, SF, Boston) are often 0-10ft. Suburban: 20-30ft. Side setbacks usually 5-15ft. Rear 10-25ft.

maxHeightFt: Realistic for the city and zone (e.g., R-1 single-family ~30-35ft, R-3 apartment ~50-60ft, downtown commercial 60-200ft).

maxLotCoveragePct: Percent of lot that buildings can cover (typically 30-60% residential, 60-90% commercial, 30-50% educational/industrial).

parkingMinimum: One sentence with realistic minimums (e.g., "2 off-street spaces per dwelling unit (City of Austin LDC 25-6).").

permittingNotes: 3-5 specific items that vary by city: required permits, energy code (IECC year), accessibility (ADA), tree/grading review thresholds, fire department review for larger projects, etc. Be specific to ${p.city} where possible.

complianceWarnings: Empty array if the plan is compliant with the zone. Otherwise list specific violations (e.g., "Lot coverage exceeds 50% allowed by R-2 zone — reduce footprint by 240 sqft").

Voice: Direct and technical. No marketing fluff. No emojis. No em dashes — use periods or parentheses. Match the tone of an experienced planner writing notes.

Return ONLY the JSON object — no surrounding text, no code fences.`;
}

// ─── Realistic example output (used to anchor the model's output shape) ──────

const EXAMPLE_OUTPUT: GenerationResult = {
  valid: true,
  validationWarning: null,
  sitePlan: [
    { type: 'setback', label: 'Front Setback (20ft)', areaSqft: 1600, polygon: [{ x: 0, y: 0 }, { x: 80, y: 0 }, { x: 80, y: 20 }, { x: 0, y: 20 }] },
    { type: 'setback', label: 'Rear Setback (15ft)', areaSqft: 1200, polygon: [{ x: 0, y: 105 }, { x: 80, y: 105 }, { x: 80, y: 120 }, { x: 0, y: 120 }] },
    { type: 'setback', label: 'Left Setback (5ft)', areaSqft: 425, polygon: [{ x: 0, y: 20 }, { x: 5, y: 20 }, { x: 5, y: 105 }, { x: 0, y: 105 }] },
    { type: 'setback', label: 'Right Setback (5ft)', areaSqft: 425, polygon: [{ x: 75, y: 20 }, { x: 80, y: 20 }, { x: 80, y: 105 }, { x: 75, y: 105 }] },
    { type: 'building', label: 'Main Building — 3,500 sqft footprint', areaSqft: 3500, polygon: [{ x: 5, y: 20 }, { x: 75, y: 20 }, { x: 75, y: 70 }, { x: 5, y: 70 }] },
    { type: 'walkway', label: 'Front Walkway (6ft)', areaSqft: 480, polygon: [{ x: 35, y: 70 }, { x: 45, y: 70 }, { x: 45, y: 90 }, { x: 35, y: 90 }] },
    { type: 'parking', label: 'Parking — 8 spaces', areaSqft: 1620, polygon: [{ x: 5, y: 70 }, { x: 35, y: 70 }, { x: 35, y: 105 }, { x: 5, y: 105 }] },
    { type: 'green', label: 'Landscape Buffer', areaSqft: 1700, polygon: [{ x: 45, y: 70 }, { x: 75, y: 70 }, { x: 75, y: 105 }, { x: 45, y: 105 }] },
  ],
  costEstimate: {
    regionalMultiplier: 1.12,
    basedOn: 'Austin, TX regional rates applied to residential baseline ($190/sqft midpoint, 1.12x multiplier).',
    categories: [
      { category: 'Foundation', lowEstimate: 67000, highEstimate: 91000, notes: 'Slab-on-grade with engineered fill. Standard caliche soil assumed.' },
      { category: 'Structure', lowEstimate: 201000, highEstimate: 273000, notes: 'Wood frame, two-story, 7,000 sqft gross. Engineered lumber for long spans.' },
      { category: 'MEP', lowEstimate: 134000, highEstimate: 182000, notes: 'High-efficiency HVAC, 200A electrical service, standard plumbing fixtures.' },
      { category: 'Finishes', lowEstimate: 147000, highEstimate: 200000, notes: 'Mid-grade kitchens and baths, LVP flooring, painted drywall, double-pane windows.' },
      { category: 'Site Work', lowEstimate: 54000, highEstimate: 73000, notes: 'Driveway, utility connections, grading, and basic landscape installation.' },
      { category: 'Contingency', lowEstimate: 60300, highEstimate: 81900, notes: '10% contingency on subtotal for change orders and unforeseen conditions.' },
    ],
    grandTotalLow: 663300,
    grandTotalHigh: 900900,
  },
  zoningNotes: {
    zoneCode: 'R-2',
    zoneDescription: 'Single-family residential, medium density.',
    setbacks: { front: 20, rear: 15, left: 5, right: 5 },
    maxHeightFt: 32,
    maxLotCoveragePct: 45,
    parkingMinimum: '2 off-street spaces per dwelling unit (City of Austin LDC 25-6).',
    permittingNotes: [
      'Building permit required through Austin Development Services Department.',
      'Energy code compliance with IECC 2021. Blower door test required at completion.',
      'Tree survey required if heritage oaks (>19 inch trunk diameter) are present.',
      'Driveway access must comply with City of Austin transportation criteria.',
      'For planning purposes only. Verify with your local jurisdiction before committing.',
    ],
    complianceWarnings: [],
  },
};
