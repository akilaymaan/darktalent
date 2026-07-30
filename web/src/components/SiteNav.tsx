import { NavLink, Link } from 'react-router-dom';

export function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Primary">
      <Link to="/" className="site-nav__brand">
        Dark Talent
      </Link>
      <div className="site-nav__links">
        <NavLink to="/" end>
          Story
        </NavLink>
        <NavLink to="/app">Registry</NavLink>
        <NavLink to="/privacy">Privacy</NavLink>
      </div>
    </nav>
  );
}
