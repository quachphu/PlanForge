/**
 * Shared types for site plan generation. Stored as JSON strings in the
 * plan_generations table; parsed on read.
 */

export type ZoneType = 'building' | 'parking' | 'green' | 'walkway' | 'setback';

export interface Coordinate {
  x: number;
  y: number;
}

export interface Zone {
  type: ZoneType;
  label: string;
  areaSqft: number;
  polygon: Coordinate[]; // counter-clockwise, in lot-feet, (0,0) = bottom-left
}

export interface CostCategory {
  category: 'Foundation' | 'Structure' | 'MEP' | 'Finishes' | 'Site Work' | 'Contingency';
  lowEstimate: number;
  highEstimate: number;
  notes: string;
}

export interface CostEstimate {
  regionalMultiplier: number;
  basedOn: string;
  categories: CostCategory[];
  grandTotalLow: number;
  grandTotalHigh: number;
}

export interface ZoningNotes {
  zoneCode: string;
  zoneDescription: string;
  setbacks: { front: number; rear: number; left: number; right: number };
  maxHeightFt: number;
  maxLotCoveragePct: number;
  parkingMinimum: string;
  permittingNotes: string[];
  complianceWarnings: string[];
}

export interface GenerationResult {
  valid: boolean;
  validationWarning: string | null;
  sitePlan: Zone[];
  costEstimate: CostEstimate;
  zoningNotes: ZoningNotes;
}
