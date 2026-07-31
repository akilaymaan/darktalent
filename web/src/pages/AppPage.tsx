import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import pino from 'pino';
import { AppShell } from '../components/AppShell';
import { PrivacyPanel } from './PrivacyPage';
import { DarkTalentAPI, type CredentialRegistryEntry } from '../../../api/src/index.js';
import {
  BrowserDarkTalentManager,
  friendlyError,
  getOrCreateSecrets,
} from '../lib/BrowserDarkTalentManager';
import { CONTRACT_ADDRESS, INDEXER_URL, NETWORK_ID } from '../config';

function truncHex(hex: string, head = 10, tail = 8): string {
  return hex.length <= head + tail + 1
    ? hex
    : `${hex.slice(0, head)}…${hex.slice(-tail)}`;
}

export function AppPage() {
  const managerRef = useRef<BrowserDarkTalentManager | null>(null);
  const [connected, setConnected] = useState(false);
  const [unshieldedAddress, setUnshieldedAddress] = useState<string | null>(null);
  const [entries, setEntries] = useState<CredentialRegistryEntry[]>([]);
  const [salaryBand, setSalaryBand] = useState(7);
  const [performanceTier, setPerformanceTier] = useState(4);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const secrets = useMemo(() => getOrCreateSecrets(), []);
  const previews = useMemo(() => DarkTalentAPI.commitmentPreviews(secrets), [secrets]);

  const getManager = useCallback(() => {
    if (!managerRef.current) {
      const logger = pino({ level: 'warn', browser: { asObject: true } });
      managerRef.current = new BrowserDarkTalentManager(logger);
    }
    return managerRef.current;
  }, []);

  const refresh = useCallback(async () => {
    try {
      const state = await DarkTalentAPI.fetchRegistryState(
        INDEXER_URL,
        CONTRACT_ADDRESS,
        NETWORK_ID,
      );
      setEntries(state.entries);
      setError(null);
    } catch (e) {
      setError(friendlyError(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = setInterval(() => void refresh(), 15_000);
    return () => clearInterval(interval);
  }, [refresh]);

  async function onConnect() {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const manager = getManager();
      const session = await manager.getSession();
      await manager.join(CONTRACT_ADDRESS);
      setUnshieldedAddress(session.unshieldedAddress);
      setConnected(true);
      setStatus(`Connected on ${NETWORK_ID} — joined contract via findDeployedContract`);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  async function onDisconnect() {
    setBusy(true);
    try {
      await getManager().disconnect();
    } catch {
      // ignore disconnect errors
    }
    setConnected(false);
    setUnshieldedAddress(null);
    setStatus('Disconnected');
    setBusy(false);
  }

  async function onRegister() {
    setBusy(true);
    setError(null);
    setStatus('Proving registerCredential…');
    try {
      const api = await getManager().join(CONTRACT_ADDRESS);
      await api.registerCredential(salaryBand, performanceTier);
      setStatus('registerCredential submitted. Bundle stayed local; bands disclosed.');
      await refresh();
    } catch (e) {
      setError(friendlyError(e));
      setStatus(null);
    } finally {
      setBusy(false);
    }
  }

  async function onProve(commitment: string) {
    setBusy(true);
    setError(null);
    setStatus('Proving proveOwnership…');
    try {
      const api = await getManager().join(CONTRACT_ADDRESS);
      await api.proveOwnership(commitment);
      setStatus('Ownership proven without revealing worker secret.');
    } catch (e) {
      setError(friendlyError(e));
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
            Lace / 1AM on <code>{NETWORK_ID}</code>. Connect your wallet to join the deployed contract,
            then register credentials and prove ownership.
          </p>
        </header>

        <section className="panel" style={{ marginBottom: '1.25rem' }}>
          <div className="row">
            {!connected ? (
              <button type="button" className="btn btn--primary" onClick={() => void onConnect()} disabled={busy}>
                Connect Lace / 1AM
              </button>
            ) : (
              <>
                <span className="status-chip">
                  {unshieldedAddress ? truncHex(unshieldedAddress, 12, 8) : 'Connected'}
                </span>
                <button type="button" className="btn btn--danger" onClick={() => void onDisconnect()} disabled={busy}>
                  Disconnect
                </button>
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
          <h2 style={{ fontSize: '1rem' }}>Contract</h2>
          <p className="mono" style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 0 }}>
            {CONTRACT_ADDRESS}
          </p>
        </section>

        {connected && (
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
                credentialPreview={previews.credential}
                workerPreview={previews.worker}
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
