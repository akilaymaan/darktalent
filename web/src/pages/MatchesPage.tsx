import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MagnifyingGlass } from '@phosphor-icons/react';
import { useProgress } from '../components/ProgressProvider';
import {
  CURATED_ROLES,
  eligibilityFor,
  eligibilityLabel,
  type Eligibility,
} from '../lib/roles';
import { loadCredentialDraft } from '../lib/credentialDraft';
import { marketLabel } from '../lib/salaryBands';

function toneClass(e: Eligibility): string {
  switch (e) {
    case 'qualify':
      return 'match-tone--ok';
    case 'close':
      return 'match-tone--close';
    case 'stretch':
      return 'match-tone--stretch';
    default:
      return 'match-tone--unknown';
  }
}

export function MatchesPage() {
  const { state, recordMatchVisit } = useProgress();
  const [draft] = useState(loadCredentialDraft);
  const [comingSoonId, setComingSoonId] = useState<string | null>(null);

  useEffect(() => {
    recordMatchVisit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per visit
  }, []);

  const roles = useMemo(
    () =>
      CURATED_ROLES.map((role) => ({
        role,
        eligibility: eligibilityFor(role, draft.band, draft.tier),
      })),
    [draft.band, draft.tier],
  );

  return (
    <div className="page">
      <div className="page-head-row">
        <div>
          <p className="eyebrow">Quiet search</p>
          <h1 className="page-title">Roles you qualify for</h1>
          <p className="page-lead">
            Curated openings matched against your published band and tier. Your employer never sees
            this browse.
          </p>
        </div>
      </div>

      {draft.band != null && draft.tier != null ? (
        <p className="status-chip" style={{ marginBottom: '1.5rem' }}>
          Checking against {marketLabel(draft.band, draft.tier)}
        </p>
      ) : (
        <div className="panel empty-state" style={{ marginBottom: '1.5rem' }}>
          <p className="empty-state__title">No credential draft yet</p>
          <p className="empty-state__body">
            Publish a credential to see which roles you clear. You can still browse the list below.
          </p>
          <Link to="/credential" className="btn btn--primary">
            Build credential
          </Link>
        </div>
      )}

      <div className="match-grid">
        {roles.map(({ role, eligibility }) => (
          <article key={role.id} className="panel match-card">
            <div className="match-card__top">
              <div>
                <p className="match-card__company">{role.companyHint}</p>
                <h2 className="match-card__title">{role.title}</h2>
              </div>
              <span className={`match-tone ${toneClass(eligibility)}`}>
                {eligibilityLabel(eligibility)}
              </span>
            </div>
            <p className="match-card__body">{role.summary}</p>
            <div className="match-card__meta">
              <span className="mono">
                Needs {marketLabel(role.minBand, role.minTier)}+
              </span>
              <span className="match-tags">
                {role.tags.map((t) => (
                  <span key={t} className="match-tag">
                    {t}
                  </span>
                ))}
              </span>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              style={{ marginTop: '1rem' }}
              onClick={() => setComingSoonId(role.id)}
            >
              <MagnifyingGlass size={14} />
              Express interest
            </button>
            {comingSoonId === role.id ? (
              <div className="coming-soon">
                <Clock size={16} weight="duotone" className="accent-icon" />
                <p>
                  Private apply arrives with the next update. Today you can match locally — on-chain
                  apply isn’t available yet.
                </p>
              </div>
            ) : null}
          </article>
        ))}
      </div>

      <section className="panel panel--cta" style={{ marginTop: '2.5rem' }}>
        <div className="cta-row">
          <div>
            <p className="eyebrow">Coming soon</p>
            <h2 className="cta-title">Private apply</h2>
            <p className="page-lead" style={{ marginBottom: 0 }}>
              Prove eligibility against a role floor without revealing exact pay. Circuits for apply
              aren’t on preview yet — this board stays honest about that.
            </p>
            {state.quietSearchDays > 0 ? (
              <p className="hint" style={{ marginTop: '0.75rem' }}>
                Quiet search streak: {state.quietSearchDays} day
                {state.quietSearchDays === 1 ? '' : 's'}
              </p>
            ) : null}
          </div>
          <Link to="/market" className="btn btn--ghost">
            Browse market
          </Link>
        </div>
      </section>
    </div>
  );
}
