import { REGIONAL_RATES, US_STATES } from './common/regionalCostData';

/**
 * Returns the curated metro list and US state list for the location autocomplete.
 * Public — no auth required. Cacheable on the frontend.
 */
export async function getRegionalRates() {
  const metros = REGIONAL_RATES.filter((r) => r.city).map((r) => ({
    city: r.city!,
    state: r.state,
    label: r.label,
    multiplier: r.multiplier,
  }));

  return {
    metros,
    states: US_STATES,
  };
}
