import { AppShell } from '../components/AppShell';

type Props = {
  salaryBand: number;
  performanceTier: number;
  credentialPreview: string;
  workerPreview: string;
};

export function PrivacyPanel({
  salaryBand,
  performanceTier,
  credentialPreview,
  workerPreview,
}: Props) {
  return (
    <div className="privacy-compare" aria-label="What an observer sees">
      <div className="privacy-col privacy-col--private">
        <h3>What you hold locally</h3>
        <ul>
          <li>Worker secret (32-byte witness)</li>
          <li>Credential bundle digest (salary history + scores + skills)</li>
          <li>Exact figures never serialized to the indexer</li>
        </ul>
      </div>
      <div className="privacy-col privacy-col--public">
        <h3>What the chain shows</h3>
        <ul>
          <li>
            Credential commitment <code className="mono">{credentialPreview.slice(0, 12)}…</code>
          </li>
          <li>
            Worker commitment <code className="mono">{workerPreview.slice(0, 12)}…</code>
          </li>
          <li>
            Salary band {salaryBand} / 10 · performance tier {performanceTier} / 5
          </li>
        </ul>
      </div>
      <div className="privacy-col privacy-col--hidden">
        <h3>What an observer cannot recover</h3>
        <ul>
          <li>Exact salary, employer names, or raw resume payload</li>
          <li>Worker identity from commitments alone</li>
          <li>Whether you are browsing roles tonight</li>
        </ul>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <AppShell>
      <div className="page">
        <section className="section" style={{ borderBottom: 'none', paddingTop: '1rem' }}>
          <h2>Observer model</h2>
          <p className="lead">
            After <code>registerCredential</code>, the indexer holds commitments and coarse bands only. This panel is
            the privacy demo for Level 2.
          </p>
          <div className="story-visual" style={{ marginBottom: '2rem', maxHeight: 360 }}>
            <img
              src="/images/privacy.png"
              alt="Blurred private resume details beside a clear public stamp"
              width={1200}
              height={900}
              style={{ maxHeight: 360 }}
            />
          </div>
          <PrivacyPanel
            salaryBand={7}
            performanceTier={4}
            credentialPreview="a1b2c3d4e5f60789"
            workerPreview="f0e1d2c3b4a59687"
          />
          <div className="panel" style={{ marginTop: '1.5rem' }}>
            <h3>Circuits</h3>
            <p style={{ color: 'var(--muted)', marginTop: 0 }}>
              <code>registerCredential(salaryBand, performanceTier)</code> hashes witnesses and discloses map entry
              fields. <code>proveOwnership(credentialCommitment)</code> checks worker commitment equality without
              revealing the secret.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
