/**
 * Curated roles for the Matches surface.
 * On-chain apply / proveEligibility is deferred until circuits exist.
 */

export type RoleMatch = {
  id: string;
  title: string;
  companyHint: string;
  summary: string;
  minBand: number;
  minTier: number;
  tags: string[];
};

export const CURATED_ROLES: RoleMatch[] = [
  {
    id: 'shadow-pm',
    title: 'Staff Product Lead',
    companyHint: 'Stealth fintech',
    summary: 'Ship privacy-native product surface. They want signal, not a public job hunt.',
    minBand: 6,
    minTier: 3,
    tags: ['Product', 'Remote'],
  },
  {
    id: 'zk-eng',
    title: 'Protocol Engineer',
    companyHint: 'Midnight-adjacent lab',
    summary: 'Circuits, proofs, and careful public APIs. Exact stack stays between you and them.',
    minBand: 7,
    minTier: 4,
    tags: ['Engineering', 'ZK'],
  },
  {
    id: 'design-systems',
    title: 'Design Systems Lead',
    companyHint: 'Quiet consumer brand',
    summary: 'Own the visual language for a dark-mode product. Portfolio optional; bands preferred.',
    minBand: 5,
    minTier: 3,
    tags: ['Design', 'Hybrid'],
  },
  {
    id: 'growth-ops',
    title: 'Growth Operator',
    companyHint: 'B2B marketplace',
    summary: 'Retention loops without blasting LinkedIn. Prove you can move numbers privately.',
    minBand: 4,
    minTier: 3,
    tags: ['Growth', 'Remote'],
  },
  {
    id: 'security-lead',
    title: 'Security Principal',
    companyHint: 'Infrastructure co.',
    summary: 'Threat models and reviews. Employer never sees you browsing this board.',
    minBand: 8,
    minTier: 4,
    tags: ['Security', 'On-site flex'],
  },
  {
    id: 'founding-ops',
    title: 'Founding Ops',
    companyHint: 'Seed-stage twin',
    summary: 'Build the operating spine. Shortlist-ready talent with senior bands preferred.',
    minBand: 6,
    minTier: 4,
    tags: ['Ops', 'Early'],
  },
];

export type Eligibility = 'qualify' | 'close' | 'stretch' | 'unknown';

export function eligibilityFor(
  role: RoleMatch,
  publishedBand: number | null,
  publishedTier: number | null,
): Eligibility {
  if (publishedBand == null || publishedTier == null) return 'unknown';
  if (publishedBand >= role.minBand && publishedTier >= role.minTier) return 'qualify';
  if (publishedBand >= role.minBand - 1 && publishedTier >= role.minTier - 1) return 'close';
  return 'stretch';
}

export function eligibilityLabel(e: Eligibility): string {
  switch (e) {
    case 'qualify':
      return 'You qualify';
    case 'close':
      return 'Close';
    case 'stretch':
      return 'Stretch';
    default:
      return 'Publish a credential to check';
  }
}
