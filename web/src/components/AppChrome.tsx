import { NavLink, Link } from 'react-router-dom';
import { GearSix, SignOut, Wallet, CircleNotch } from '@phosphor-icons/react';
import { useProgress } from './ProgressProvider';

const links = [
  { to: '/home', label: 'Home' },
  { to: '/credential', label: 'Credential' },
  { to: '/market', label: 'Market' },
  { to: '/matches', label: 'Matches' },
  { to: '/activity', label: 'Activity' },
];

type Props = {
  bare?: boolean;
  connected: boolean;
  busy: boolean;
  onOpenConnect: () => void;
  onDisconnect: () => void;
};

export function AppChrome({ bare, connected, busy, onOpenConnect, onDisconnect }: Props) {
  const { state, rank } = useProgress();

  if (bare) {
    return (
      <header className="app-chrome app-chrome--bare">
        <div className="app-chrome__inner">
          <Link to="/" className="app-chrome__brand">
            Dark<span className="brand-accent">Talent</span>
          </Link>
          <Link to="/help" className="app-chrome__help">
            Help
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="app-chrome">
      <div className="app-chrome__inner">
        <Link to="/home" className="app-chrome__brand">
          Dark<span className="brand-accent">Talent</span>
        </Link>

        <nav className="app-chrome__nav" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className="app-chrome__link">
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-chrome__actions">
          <span className="app-chrome__standing">
            {state.displayName} · {rank.current.label}
          </span>
          <Link to="/profile" className="app-chrome__icon-btn" aria-label="Profile">
            <span className="app-chrome__rank-dot" title={rank.current.label} />
          </Link>
          <Link to="/settings" className="app-chrome__icon-btn" aria-label="Settings">
            <GearSix size={16} />
          </Link>
          {connected ? (
            <button
              type="button"
              onClick={onDisconnect}
              disabled={busy}
              className="btn btn--ghost btn--sm"
            >
              <SignOut size={14} weight="bold" />
              <span className="app-chrome__btn-label">Leave</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenConnect}
              disabled={busy}
              className="btn btn--primary btn--sm"
            >
              {busy ? <CircleNotch size={14} className="spin" /> : <Wallet size={14} weight="bold" />}
              Connect
            </button>
          )}
        </div>
      </div>

      <nav className="app-chrome__mobile" aria-label="Mobile">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className="app-chrome__link">
            {link.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
