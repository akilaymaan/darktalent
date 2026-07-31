import { Link } from 'react-router-dom';
import { ArrowRight, Fire } from '@phosphor-icons/react';
import { useProgress } from '../components/ProgressProvider';

type Props = {
  connected: boolean;
  entryCount: number;
  onOpenConnect: () => void;
};

export function HomePage({ connected, entryCount, onOpenConnect }: Props) {
  const { state, rank } = useProgress();
  const pct = Math.round(rank.progress * 100);

  const hasCredential = state.credentialsPublished > 0;
  const hasProof = state.ownershipProofs > 0;

  let nextTitle = 'Publish your credential';
  let nextBody =
    'Build a coarse salary band and performance tier. Exact pay and employer stay in this browser.';
  let nextPrimary = { to: '/credential', label: 'Build credential' };
  let nextSecondary = { to: '/market', label: 'Browse market' };

  if (hasCredential && !hasProof) {
    nextTitle = 'Prove it’s yours';
    nextBody =
      'Your signal is on the market. Prove ownership when you need to claim a row — without naming yourself.';
    nextPrimary = { to: '/market', label: 'Open market' };
    nextSecondary = { to: '/matches', label: 'Quiet search' };
  } else if (hasCredential && hasProof) {
    nextTitle = 'Quiet search';
    nextBody =
      'Browse roles matched to your band and tier. Your employer never sees this browse.';
    nextPrimary = { to: '/matches', label: 'See matches' };
    nextSecondary = { to: '/credential', label: 'Update credential' };
  }

  return (
    <div className="page page--narrow">
      <p className="eyebrow">Your standing</p>
      <h1 className="page-title">{state.displayName}</h1>
      <p className="page-lead">{rank.current.blurb}</p>

      <div className="standing-grid">
        <div className="panel standing-card standing-card--wide">
          <div className="standing-card__head">
            <div>
              <p className="eyebrow">Shadow rank</p>
              <p className="standing-card__rank">{rank.current.label}</p>
            </div>
            <p className="mono muted">{state.xp} XP</p>
          </div>
          <div className="xp-bar">
            <div className="xp-bar__fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="mono hint" style={{ marginTop: '0.5rem' }}>
            {rank.next
              ? `${rank.next.minXp - state.xp} XP to ${rank.next.label}`
              : 'Top of the shadow board'}
          </p>
          <p className="hint" style={{ marginTop: '0.75rem' }}>
            Ghost → Contender → Verified → Shortlist
          </p>
        </div>

        <div className="panel standing-card">
          <div className="standing-card__streak-label">
            <Fire size={20} weight="duotone" className="accent-icon" />
            <p className="eyebrow">Streak</p>
          </div>
          <p className="standing-card__streak">
            {state.streak}
            <span>day{state.streak === 1 ? '' : 's'}</span>
          </p>
          <p className="hint">Return tomorrow to keep cadence.</p>
        </div>
      </div>

      <section className="panel panel--cta" style={{ marginTop: '2.5rem' }}>
        <div className="cta-row">
          <div>
            <p className="eyebrow">Next action</p>
            <h2 className="cta-title">{nextTitle}</h2>
            <p className="page-lead" style={{ marginBottom: 0 }}>
              {nextBody}
              {entryCount > 0 ? (
                <>
                  {' '}
                  {entryCount} credential{entryCount === 1 ? '' : 's'} on the public market.
                </>
              ) : null}
            </p>
          </div>
          <div className="row">
            {!connected && nextPrimary.to === '/credential' ? (
              <button type="button" onClick={onOpenConnect} className="btn btn--ghost">
                Connect first
              </button>
            ) : null}
            <Link to={nextPrimary.to} className="btn btn--primary">
              {nextPrimary.label}
              <ArrowRight size={14} weight="bold" />
            </Link>
            <Link to={nextSecondary.to} className="btn btn--ghost">
              {nextSecondary.label}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
