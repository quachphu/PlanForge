/**
 * Curated US construction cost regional multipliers.
 * Baseline 1.00 = US national average for 2026 construction costs.
 *
 * Includes ~40 major metros plus per-state fallback. Resolution function
 * picks city+state match first, then state-only fallback, then 1.00 baseline.
 */

export interface RegionalRate {
  city?: string;
  state: string;
  multiplier: number;
  label: string;
}

export const REGIONAL_RATES: RegionalRate[] = [
  // High-cost metros
  { city: 'New York', state: 'NY', multiplier: 1.65, label: 'New York, NY' },
  { city: 'San Francisco', state: 'CA', multiplier: 1.58, label: 'San Francisco, CA' },
  { city: 'San Jose', state: 'CA', multiplier: 1.52, label: 'San Jose, CA' },
  { city: 'Boston', state: 'MA', multiplier: 1.42, label: 'Boston, MA' },
  { city: 'Honolulu', state: 'HI', multiplier: 1.50, label: 'Honolulu, HI' },
  { city: 'Los Angeles', state: 'CA', multiplier: 1.38, label: 'Los Angeles, CA' },
  { city: 'San Diego', state: 'CA', multiplier: 1.32, label: 'San Diego, CA' },
  { city: 'Seattle', state: 'WA', multiplier: 1.32, label: 'Seattle, WA' },
  { city: 'Washington', state: 'DC', multiplier: 1.30, label: 'Washington, DC' },
  { city: 'Anchorage', state: 'AK', multiplier: 1.28, label: 'Anchorage, AK' },
  // Upper-mid metros
  { city: 'Chicago', state: 'IL', multiplier: 1.18, label: 'Chicago, IL' },
  { city: 'Philadelphia', state: 'PA', multiplier: 1.16, label: 'Philadelphia, PA' },
  { city: 'Portland', state: 'OR', multiplier: 1.18, label: 'Portland, OR' },
  { city: 'Denver', state: 'CO', multiplier: 1.15, label: 'Denver, CO' },
  { city: 'Minneapolis', state: 'MN', multiplier: 1.14, label: 'Minneapolis, MN' },
  { city: 'Sacramento', state: 'CA', multiplier: 1.20, label: 'Sacramento, CA' },
  { city: 'Miami', state: 'FL', multiplier: 1.18, label: 'Miami, FL' },
  { city: 'Baltimore', state: 'MD', multiplier: 1.14, label: 'Baltimore, MD' },
  // Mid metros
  { city: 'Austin', state: 'TX', multiplier: 1.12, label: 'Austin, TX' },
  { city: 'Atlanta', state: 'GA', multiplier: 1.06, label: 'Atlanta, GA' },
  { city: 'Salt Lake City', state: 'UT', multiplier: 1.08, label: 'Salt Lake City, UT' },
  { city: 'Boise', state: 'ID', multiplier: 1.05, label: 'Boise, ID' },
  { city: 'Las Vegas', state: 'NV', multiplier: 1.10, label: 'Las Vegas, NV' },
  { city: 'Phoenix', state: 'AZ', multiplier: 1.04, label: 'Phoenix, AZ' },
  { city: 'Nashville', state: 'TN', multiplier: 1.04, label: 'Nashville, TN' },
  { city: 'Charlotte', state: 'NC', multiplier: 1.02, label: 'Charlotte, NC' },
  { city: 'Raleigh', state: 'NC', multiplier: 1.02, label: 'Raleigh, NC' },
  { city: 'Tampa', state: 'FL', multiplier: 1.06, label: 'Tampa, FL' },
  { city: 'Orlando', state: 'FL', multiplier: 1.04, label: 'Orlando, FL' },
  { city: 'Dallas', state: 'TX', multiplier: 1.04, label: 'Dallas, TX' },
  { city: 'Houston', state: 'TX', multiplier: 1.02, label: 'Houston, TX' },
  { city: 'San Antonio', state: 'TX', multiplier: 0.98, label: 'San Antonio, TX' },
  { city: 'Detroit', state: 'MI', multiplier: 1.00, label: 'Detroit, MI' },
  { city: 'Cleveland', state: 'OH', multiplier: 0.96, label: 'Cleveland, OH' },
  { city: 'Pittsburgh', state: 'PA', multiplier: 0.98, label: 'Pittsburgh, PA' },
  { city: 'Indianapolis', state: 'IN', multiplier: 0.94, label: 'Indianapolis, IN' },
  { city: 'Kansas City', state: 'MO', multiplier: 0.96, label: 'Kansas City, MO' },
  { city: 'St. Louis', state: 'MO', multiplier: 0.94, label: 'St. Louis, MO' },
  { city: 'New Orleans', state: 'LA', multiplier: 1.00, label: 'New Orleans, LA' },
  { city: 'Albuquerque', state: 'NM', multiplier: 0.92, label: 'Albuquerque, NM' },
  { city: 'Memphis', state: 'TN', multiplier: 0.90, label: 'Memphis, TN' },
  { city: 'Oklahoma City', state: 'OK', multiplier: 0.92, label: 'Oklahoma City, OK' },
  { city: 'Birmingham', state: 'AL', multiplier: 0.90, label: 'Birmingham, AL' },

  // State fallbacks (one per US state)
  { state: 'AL', multiplier: 0.90, label: 'Alabama (state avg)' },
  { state: 'AK', multiplier: 1.25, label: 'Alaska (state avg)' },
  { state: 'AZ', multiplier: 1.02, label: 'Arizona (state avg)' },
  { state: 'AR', multiplier: 0.88, label: 'Arkansas (state avg)' },
  { state: 'CA', multiplier: 1.30, label: 'California (state avg)' },
  { state: 'CO', multiplier: 1.10, label: 'Colorado (state avg)' },
  { state: 'CT', multiplier: 1.20, label: 'Connecticut (state avg)' },
  { state: 'DE', multiplier: 1.05, label: 'Delaware (state avg)' },
  { state: 'DC', multiplier: 1.30, label: 'Washington DC (avg)' },
  { state: 'FL', multiplier: 1.04, label: 'Florida (state avg)' },
  { state: 'GA', multiplier: 0.98, label: 'Georgia (state avg)' },
  { state: 'HI', multiplier: 1.45, label: 'Hawaii (state avg)' },
  { state: 'ID', multiplier: 1.00, label: 'Idaho (state avg)' },
  { state: 'IL', multiplier: 1.10, label: 'Illinois (state avg)' },
  { state: 'IN', multiplier: 0.92, label: 'Indiana (state avg)' },
  { state: 'IA', multiplier: 0.90, label: 'Iowa (state avg)' },
  { state: 'KS', multiplier: 0.88, label: 'Kansas (state avg)' },
  { state: 'KY', multiplier: 0.90, label: 'Kentucky (state avg)' },
  { state: 'LA', multiplier: 0.96, label: 'Louisiana (state avg)' },
  { state: 'ME', multiplier: 1.04, label: 'Maine (state avg)' },
  { state: 'MD', multiplier: 1.10, label: 'Maryland (state avg)' },
  { state: 'MA', multiplier: 1.30, label: 'Massachusetts (state avg)' },
  { state: 'MI', multiplier: 0.96, label: 'Michigan (state avg)' },
  { state: 'MN', multiplier: 1.08, label: 'Minnesota (state avg)' },
  { state: 'MS', multiplier: 0.86, label: 'Mississippi (state avg)' },
  { state: 'MO', multiplier: 0.92, label: 'Missouri (state avg)' },
  { state: 'MT', multiplier: 0.96, label: 'Montana (state avg)' },
  { state: 'NE', multiplier: 0.90, label: 'Nebraska (state avg)' },
  { state: 'NV', multiplier: 1.04, label: 'Nevada (state avg)' },
  { state: 'NH', multiplier: 1.10, label: 'New Hampshire (state avg)' },
  { state: 'NJ', multiplier: 1.20, label: 'New Jersey (state avg)' },
  { state: 'NM', multiplier: 0.90, label: 'New Mexico (state avg)' },
  { state: 'NY', multiplier: 1.30, label: 'New York (state avg)' },
  { state: 'NC', multiplier: 0.96, label: 'North Carolina (state avg)' },
  { state: 'ND', multiplier: 0.94, label: 'North Dakota (state avg)' },
  { state: 'OH', multiplier: 0.94, label: 'Ohio (state avg)' },
  { state: 'OK', multiplier: 0.88, label: 'Oklahoma (state avg)' },
  { state: 'OR', multiplier: 1.10, label: 'Oregon (state avg)' },
  { state: 'PA', multiplier: 1.02, label: 'Pennsylvania (state avg)' },
  { state: 'RI', multiplier: 1.16, label: 'Rhode Island (state avg)' },
  { state: 'SC', multiplier: 0.92, label: 'South Carolina (state avg)' },
  { state: 'SD', multiplier: 0.90, label: 'South Dakota (state avg)' },
  { state: 'TN', multiplier: 0.94, label: 'Tennessee (state avg)' },
  { state: 'TX', multiplier: 1.00, label: 'Texas (state avg)' },
  { state: 'UT', multiplier: 1.02, label: 'Utah (state avg)' },
  { state: 'VT', multiplier: 1.04, label: 'Vermont (state avg)' },
  { state: 'VA', multiplier: 1.04, label: 'Virginia (state avg)' },
  { state: 'WA', multiplier: 1.18, label: 'Washington (state avg)' },
  { state: 'WV', multiplier: 0.88, label: 'West Virginia (state avg)' },
  { state: 'WI', multiplier: 0.98, label: 'Wisconsin (state avg)' },
  { state: 'WY', multiplier: 0.94, label: 'Wyoming (state avg)' },
];

export interface ResolvedRegion {
  multiplier: number;
  label: string;
  matchType: 'metro' | 'state' | 'baseline';
}

/**
 * Resolve a city+state input to the most specific regional rate.
 * Falls back to state-only match, then to 1.00 baseline if state is unknown.
 */
export function resolveRegion(city: string, state: string): ResolvedRegion {
  const cityNorm = (city || '').trim().toLowerCase();
  const stateNorm = (state || '').trim().toUpperCase();

  // Try metro match first
  const metro = REGIONAL_RATES.find(
    (r) => r.city && r.state === stateNorm && r.city.toLowerCase() === cityNorm,
  );
  if (metro) {
    return { multiplier: metro.multiplier, label: metro.label, matchType: 'metro' };
  }

  // Fall back to state-only entry
  const stateOnly = REGIONAL_RATES.find((r) => !r.city && r.state === stateNorm);
  if (stateOnly) {
    return { multiplier: stateOnly.multiplier, label: stateOnly.label, matchType: 'state' };
  }

  return { multiplier: 1.0, label: 'US national average', matchType: 'baseline' };
}

export const US_STATES: { code: string; name: string }[] = [
  { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' }, { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' }, { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' }, { code: 'DC', name: 'Washington DC' },
  { code: 'FL', name: 'Florida' }, { code: 'GA', name: 'Georgia' }, { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' }, { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' }, { code: 'KS', name: 'Kansas' }, { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' }, { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' }, { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' }, { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' }, { code: 'NV', name: 'Nevada' }, { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' }, { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' }, { code: 'ND', name: 'North Dakota' }, { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' }, { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' }, { code: 'SC', name: 'South Carolina' }, { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' }, { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' }, { code: 'VA', name: 'Virginia' }, { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' }, { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' },
];
