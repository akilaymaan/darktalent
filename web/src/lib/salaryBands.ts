/** Human-facing compensation band legends (1–10). Exact pay stays local. */
export function salaryBandLegend(band: number): { group: string; range: string } {
  if (band <= 2) return { group: 'Early career', range: 'Bands 1–2' };
  if (band <= 4) return { group: 'Established', range: 'Bands 3–4' };
  if (band <= 6) return { group: 'Senior', range: 'Bands 5–6' };
  if (band <= 8) return { group: 'Staff+', range: 'Bands 7–8' };
  return { group: 'Executive', range: 'Bands 9–10' };
}

/** Compact board label: “Band 7 · Tier 4” */
export function marketLabel(band: number, tier: number): string {
  return `Band ${Math.min(10, Math.max(1, Math.round(band)))} · Tier ${Math.min(5, Math.max(1, Math.round(tier)))}`;
}

export function salaryBandLabel(band: number): string {
  const { group } = salaryBandLegend(band);
  return `Band ${band} · ${group}`;
}

const TIER_LABELS = [
  'Developing',
  'Strong',
  'Excellent',
  'Exceptional',
  'Top percentile',
] as const;

export function performanceTierLabel(tier: number): string {
  const clamped = Math.min(5, Math.max(1, Math.round(tier)));
  return TIER_LABELS[clamped - 1];
}

export function performanceTierFull(tier: number): string {
  return `Tier ${tier} · ${performanceTierLabel(tier)}`;
}

export const SALARY_BAND_GROUPS = [
  { bands: '1–2', label: 'Early career' },
  { bands: '3–4', label: 'Established' },
  { bands: '5–6', label: 'Senior' },
  { bands: '7–8', label: 'Staff+' },
  { bands: '9–10', label: 'Executive' },
] as const;

export const PERFORMANCE_TIERS = TIER_LABELS.map((label, i) => ({
  tier: i + 1,
  label,
}));
