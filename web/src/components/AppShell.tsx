import type { ReactNode } from 'react';
import { SiteNav } from './SiteNav';

export function AppShell({ children, showNav = true }: { children: ReactNode; showNav?: boolean }) {
  return (
    <div className="app-shell">
      {showNav ? <SiteNav /> : null}
      {children}
      <footer className="footer">
        <div className="footer__inner">
          <span>Dark Talent on Midnight undeployed</span>
          <span className="mono">salary + performance stay private</span>
        </div>
      </footer>
    </div>
  );
}
