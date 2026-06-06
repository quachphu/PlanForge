// Shared frontend types matching backend method signatures.

export type ProjectType = 'residential' | 'commercial' | 'mixed-use' | 'industrial' | 'educational';
export type ProjectStatus = 'draft' | 'generating' | 'complete' | 'error';
export type ZoneType = 'building' | 'parking' | 'green' | 'walkway' | 'setback';

export interface AppUser {
  id: string;
  email: string;
  displayName: string | null;
  tier: 'free' | 'pro';
  createdAt: number;
}

export interface Coordinate { x: number; y: number; }

export interface Zone {
  type: ZoneType;
  label: string;
  areaSqft: number;
  polygon: Coordinate[];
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

export interface FullPlan {
  id: string;
  status: 'generating' | 'complete' | 'error';
  sitePlan: Zone[] | null;
  costEstimate: CostEstimate | null;
  zoningNotes: ZoningNotes | null;
  thumbnailUrl: string | null;
  errorMessage: string | null;
  validationWarning: string | null;
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  city: string;
  state: string;
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: ProjectType;
  description: string;
  status: ProjectStatus;
  shareEnabled: boolean;
  shareSlug: string;
  currentPlanId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  city: string;
  state: string;
  lotWidthFt: number;
  lotDepthFt: number;
  projectType: ProjectType;
  description: string;
  status: ProjectStatus;
  shareEnabled: boolean;
  shareSlug: string;
  currentPlanId: string | null;
  thumbnailUrl: string | null;
  costRangeLow: number | null;
  costRangeHigh: number | null;
  zoneCode: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Metro { city: string; state: string; label: string; multiplier: number; }
export interface USState { code: string; name: string; }
export interface RegionalRates { metros: Metro[]; states: USState[]; }

export interface GenerationStreamEvent {
  status: 'started' | 'progress' | 'complete' | 'error';
  planId?: string;
  message?: string;
  summary?: {
    zones: number;
    grandTotalLow: number;
    grandTotalHigh: number;
    zoneCode: string;
  };
}
