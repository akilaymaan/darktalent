import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { CredentialRegistryEntry } from '../../../api/src/index.js';
import type { BrowserDarkTalentManager } from '../lib/BrowserDarkTalentManager';
import { CONTRACT_ADDRESS } from '../config';
import { AdvancedDetails } from '../components/AdvancedDetails';
import { useProgress } from '../components/ProgressProvider';
import type { TxFlowState } from '../components/TxFlow';
import { runTxFlow } from '../lib/txRunner';
import { marketLabel, performanceTierFull, salaryBandLabel } from '../lib/salaryBands';

type Props = {
  entries: CredentialRegistryEntry[];
  connected: boolean;
  busy: boolean;
  manager: BrowserDarkTalentManager;
  onBusy: (v: boolean) => void;
  onOpenConnect: () => void;
  onTxFlow: (flow: TxFlowState | ((prev: TxFlowState) => TxFlowState)) => void;
  onRefresh: () => Promise<void>;
  onToast: (tone: 'ok' | 'warn' | 'info', title: string, body?: string) => void;
};

export function MarketPage({
  entries,
  connected,
  busy,
  manager,
  onBusy,
  onOpenConnect,
  onTxFlow,
  onRefresh,
  onToast,
}: Props) {
  const { state, recordProve, recordMarketVisit } = useProgress();

  useEffect(() => {
    recordMarketVisit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per market open
  }, []);

  async function onProve(commitment: string) {
    if (!connected) {
      onOpenConnect();
      return;
    }
    onBusy(true);
    const ok = await runTxFlow({
      setFlow: onTxFlow,
      action: 'Prove it’s yours',
      successTitle: 'Proven yours',
      successDetail: 'Ownership shown without revealing your worker secret.',
      work: async () => {
        const api = await manager.join(CONTRACT_ADDRESS);
        await api.proveOwnership(commitment);
      },
      onRefresh,
      onError: (msg) => onToast('warn', 'Couldn’t prove', msg),
    });
    onBusy(false);
    if (ok) {
      recordProve();
      onToast('ok', 'Proven yours', 'Ownership shown privately.');
    }
  }

  return (
    <div className="page">
      <div className="page-head-row">
        <div>
          <p className="eyebrow">Public market</p>
          <h1 className="page-title">Credential board</h1>
          <p className="page-lead">
            Band and tier only — no names, no employers, no exact pay. Prove it’s yours when you need
            to claim a row.
          </p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => void onRefresh()} disabled={busy}>
          Refresh
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="panel empty-state">
          <p className="empty-state__title">No credentials on the board yet</p>
          <p className="empty-state__body">
            Be the first to publish a coarse signal. Exact pay stays in your browser.
          </p>
          <Link to="/credential" className="btn btn--primary">
            Build credential
          </Link>
        </div>
      ) : (
        <div className="talent-grid">
          {entries.map((e, i) => (
            <article key={e.credentialCommitment} className="talent-card panel">
              <p className="talent-card__label">Credential · #{i + 1}</p>
              <p className="talent-card__headline">{marketLabel(e.salaryBand, e.performanceTier)}</p>
              <p className="talent-card__sub">
                {salaryBandLabel(e.salaryBand)}
                <span aria-hidden> · </span>
                {performanceTierFull(e.performanceTier)}
              </p>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                style={{ marginTop: '1.25rem' }}
                disabled={busy}
                onClick={() => void onProve(e.credentialCommitment)}
              >
                Prove it’s yours
              </button>
              {state.showAdvanced ? (
                <AdvancedDetails label="Commitment hex">
                  <p>Credential: {e.credentialCommitment}</p>
                  <p>Worker: {e.workerCommitment}</p>
                </AdvancedDetails>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <p className="hint" style={{ marginTop: '1.5rem' }}>
        {entries.length} credential{entries.length === 1 ? '' : 's'} on the market
      </p>

      <AdvancedDetails label="Contract address">
        <p>{CONTRACT_ADDRESS}</p>
      </AdvancedDetails>
    </div>
  );
}
