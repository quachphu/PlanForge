import type { HouseData } from '../store/houseStore';

const STYLE_RATE: Record<string, { low: number; high: number }> = {
  modern:      { low: 180, high: 240 },
  farmhouse:   { low: 160, high: 220 },
  midcentury:  { low: 170, high: 230 },
  industrial:  { low: 155, high: 210 },
  luxury:      { low: 220, high: 320 },
  default:     { low: 150, high: 250 },
};

export function estimateCost(houseData: HouseData) {
  const { house } = houseData;
  const sqft = house.totalSqFt;
  const style = house.style?.toLowerCase() || 'default';
  const rate = STYLE_RATE[style] ?? STYLE_RATE.default;

  const low = Math.round(sqft * rate.low);
  const high = Math.round(sqft * rate.high);

  const breakdown = [
    { label: 'Foundation & Structure', pct: 0.22 },
    { label: 'Framing & Roofing',      pct: 0.18 },
    { label: 'MEP (Mechanical, Electrical, Plumbing)', pct: 0.20 },
    { label: 'Interior Finishes',      pct: 0.25 },
    { label: 'Site Work & Landscaping', pct: 0.08 },
    { label: 'Contingency (7%)',        pct: 0.07 },
  ];

  return {
    low,
    high,
    sqft,
    currency: 'USD',
    breakdown: breakdown.map((b) => ({
      label: b.label,
      low: Math.round(low * b.pct),
      high: Math.round(high * b.pct),
    })),
  };
}

export function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${n}`;
}
