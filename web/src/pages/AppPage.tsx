import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { PrivacyPanel } from './PrivacyPage';
import {
  createConnectedSession,
  detectWallet,
  type ConnectedSession,
} from '../lib/midnight';
import {
  CONTRACT_STORAGE_KEY,
  deployContract,
  fetchRegistryState,
  getCredentialCommitmentPreview,
  getOrCreateSecrets,
  getWorkerCommitmentPreview,
  proveOwnership,
  registerCredential,
  ZK_PATH,
  type CredentialRegistryEntry,
} from '../lib/dark-talent';
import { LOCAL_INDEXER, NETWORK_ID } from '../lib/network';

function truncHex(hex: string, head = 10, tail = 8): string {
  return hex.length <= head + tail + 1
    ? hex
    : `${hex.slice(0, head)}…${hex.slice(-tail)}`;
}

export function AppPage() {
  const [session, setSession] = useState<ConnectedSession | null>(null);
  const [contractAddress, setContractAddress] = useState<string | null>(null);
  const [joinInput, setJoinInput] = useState('');
  const [entries, setEntries] = useState<CredentialRegistryEntry[]>([]);
  const [salaryBand, setSalaryBand] = useState(7);
  const [performanceTier, setPerformanceTier] = useState(4);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const secrets = useMemo(() => getOrCreateSecrets(), []);
  const credentialPreview = getCredentialCommitmentPreview(secrets);
  const workerPreview = getWorkerCommitmentPreview(secrets);

  useEffect(() => {
    const stored = localStorage.getItem(CONTRACT_STORAGE_KEY);
    if (stored) setContractAddress(stored);
  }, []);

  const refresh = useCallback(async () => {
    if (!contractAddress) return;
    const indexerUrl = session?.config.indexerUri ?? LOCAL_INDEXER;
    try {
      const state = await fetchRegistryState(indexerUrl, contractAddress);
      setEntries(state.entries);
    } catch (e) {
      setError(String(e));
    }
  }, [contractAddress, session]);

  useEffect(() => {
    void refresh();
    if (!contractAddress) return;
    const interval = setInterval(() => void refresh(), 15_000);
    return () => clearInterval(interval);
  }, [refresh, contractAddress]);

  async function onConnect() {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const wallet = await detectWallet();
      const api = await wallet.api.connect(NETWORK_ID);
      setSession(await createConnectedSession(api, ZK_PATH, wallet.label));
      setStatus(`Connected via ${wallet.label} (${NETWORK_ID})`);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onDisconnect() {
    if (session?.api?.disconnect) await session.api.disconnect();
    setSession(null);
    setStatus('Disconnected');
  }

  async function onDeploy() {
    if (!session) return;
    setBusy(true);
    setError(null);
    setStatus('Deploying…');
    try {
      const addr = await deployContract(session);
      setContractAddress(addr);
      localStorage.setItem(CONTRACT_STORAGE_KEY, addr);
      setStatus(`Deployed ${addr}`);
      await refresh();
    } catch (e) {
      setError(String(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  function onJoin() {
    const addr = joinInput.trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(addr)) {
      setError('Contract address must be 64 hex characters.');
      return;
    }
    setContractAddress(addr);
    localStorage.setItem(CONTRACT_STORAGE_KEY, addr);
    setJoinInput('');
    setError(null);
    setStatus(`Joined ${addr}`);
  }

  async function onRegister() {
    if (!session || !contractAddress) return;
    setBusy(true);
    setError(null);
    setStatus('Proving registerCredential…');
    try {
      await registerCredential(session, contractAddress, salaryBand, performanceTier);
      setStatus('registerCredential submitted. Bundle stayed local; bands disclosed.');
      await refresh();
    } catch (e) {
      setError(String(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  async function onProve(commitment: string) {
    if (!session || !contractAddress) return;
    setBusy(true);
    setError(null);
    setStatus('Proving proveOwnership…');
    try {
      await proveOwnership(session, contractAddress, commitment);
      setStatus('Ownership proven without revealing worker secret.');
      await refresh();
    } catch (e) {
      setError(String(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="page">
        <header style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ margin: 0, letterSpacing: '-0.03em', fontSize: 'clamp(1.75rem, 3vw, 2.25rem)' }}>
            Credential registry
          </h1>
          <p style={{ color: 'var(--muted)', marginTop: '0.5rem', maxWidth: '54ch' }}>
            Lace / 1AM on local undeployed. Deploy or join, then call{' '}
            <code>registerCredential</code> and <code>proveOwnership</code>.
          </p>
        </header>

        <section className="panel" style={{ marginBottom: '1.25rem' }}>
          <div className="row">
            {!session ? (
              <button type="button" className="btn btn--primary" onClick={() => void onConnect()} disabled={busy}>
                Connect Lace / 1AM
              </button>
            ) : (
              <>
                <span className="status-chip">
                  {session.walletLabel} · {truncHex(session.unshieldedAddress, 12, 8)}
                </span>
                <button type="button" className="btn btn--danger" onClick={() => void onDisconnect()} disabled={busy}>
                  Disconnect
                </button>
                {!contractAddress && (
                  <button type="button" className="btn btn--ghost" onClick={() => void onDeploy()} disabled={busy}>
                    Deploy undeployed
                  </button>
                )}
              </>
            )}
            <Link className="btn btn--ghost" to="/privacy">
              Privacy panel
            </Link>
          </div>
          {status && (
            <p className="mono" style={{ marginBottom: 0, marginTop: '0.85rem', fontSize: '0.8rem', color: 'var(--ok)' }}>
              {status}
            </p>
          )}
        </section>

        <section className="panel" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem' }}>Join existing contract</h2>
          <div className="row">
            <input
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              placeholder="64-char contract address"
              style={{
                flex: 1,
                minWidth: 240,
                background: 'var(--ink)',
                color: 'var(--text)',
                border: '1px solid var(--line)',
                borderRadius: 'var(--radius)',
                padding: '0.65rem 0.75rem',
              }}
            />
            <button type="button" className="btn btn--ghost" onClick={onJoin} disabled={busy}>
              Use address
            </button>
          </div>
          {contractAddress && (
            <p className="mono" style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 0 }}>
              Active: {contractAddress}
            </p>
          )}
        </section>

        {session && contractAddress && (
          <>
            <section className="panel" style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1rem' }}>Register credential</h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
                Local secrets persist in <code>localStorage</code>. Only band and tier are circuit args.
              </p>
              <div className="row" style={{ alignItems: 'flex-end' }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor="salary-band">Salary band (1-10)</label>
                  <input
                    id="salary-band"
                    type="number"
                    min={1}
                    max={10}
                    value={salaryBand}
                    onChange={(e) => setSalaryBand(Number(e.target.value))}
                  />
                  <span className="hint">Coarse public band, not exact pay</span>
                </div>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor="perf-tier">Performance tier (1-5)</label>
                  <input
                    id="perf-tier"
                    type="number"
                    min={1}
                    max={5}
                    value={performanceTier}
                    onChange={(e) => setPerformanceTier(Number(e.target.value))}
                  />
                </div>
                <button type="button" className="btn btn--primary" onClick={() => void onRegister()} disabled={busy}>
                  registerCredential
                </button>
              </div>
            </section>

            <section style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>What an observer sees</h2>
              <PrivacyPanel
                salaryBand={salaryBand}
                performanceTier={performanceTier}
                credentialPreview={credentialPreview}
                workerPreview={workerPreview}
              />
            </section>

            <section className="panel">
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1rem', margin: 0 }}>Public registry (indexer)</h2>
                <button type="button" className="btn btn--ghost" onClick={() => void refresh()} disabled={busy}>
                  Refresh
                </button>
              </div>
              {entries.length === 0 ? (
                <p style={{ color: 'var(--muted)', marginBottom: 0 }}>No credentials indexed yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="registry">
                    <thead>
                      <tr>
                        <th>Credential</th>
                        <th>Band</th>
                        <th>Tier</th>
                        <th>Worker</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((e) => (
                        <tr key={e.credentialCommitment}>
                          <td className="mono">{truncHex(e.credentialCommitment)}</td>
                          <td>{e.salaryBand}</td>
                          <td>{e.performanceTier}</td>
                          <td className="mono">{truncHex(e.workerCommitment)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn--ghost"
                              disabled={busy}
                              onClick={() => void onProve(e.credentialCommitment)}
                            >
                              proveOwnership
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {error && <pre className="error-box">{error}</pre>}
      </div>
    </AppShell>
  );
}
