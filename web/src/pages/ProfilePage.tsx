import { Link } from 'react-router-dom';
import { Trophy } from '@phosphor-icons/react';
import { useProgress } from '../components/ProgressProvider';
import { ACHIEVEMENTS } from '../lib/progress';

export function ProfilePage() {
  const { state, rank } = useProgress();

  return (
    <div className="page page--narrow">
      <div className="page-head-row">
        <div>
          <p className="eyebrow">Profile</p>
          <h1 className="page-title">{state.displayName}</h1>
          <p className="page-lead" style={{ marginBottom: 0 }}>
            {rank.current.label} · {state.xp} XP · {state.streak}-day streak
          </p>
        </div>
        <Link to="/settings" className="btn btn--ghost btn--sm">
          Settings
        </Link>
      </div>

      <div className="stat-grid">
        {[
          { label: 'Credentials published', value: state.credentialsPublished },
          { label: 'Ownership proofs', value: state.ownershipProofs },
          { label: 'Market checks', value: state.marketVisits },
          { label: 'Quiet search days', value: state.quietSearchDays },
        ].map((stat) => (
          <div key={stat.label} className="panel stat-cell">
            <p className="eyebrow">{stat.label}</p>
            <p className="stat-cell__value">{stat.value}</p>
          </div>
        ))}
      </div>

      <section style={{ marginTop: '3rem' }}>
        <div className="row" style={{ gap: '0.5rem' }}>
          <Trophy size={22} weight="duotone" className="accent-icon" />
          <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Achievements</h2>
        </div>
        <ul className="ach-grid">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.achievements.includes(ach.id);
            return (
              <li
                key={ach.id}
                className={`panel ach-card${unlocked ? ' ach-card--on' : ' ach-card--off'}`}
              >
                <p className="ach-card__title">{ach.title}</p>
                <p className="hint">{ach.blurb}</p>
                <p className="mono hint" style={{ marginTop: '0.75rem' }}>
                  {unlocked ? 'Unlocked' : 'Locked'} · +{ach.xp} XP
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
