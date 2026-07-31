import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import type { BrowserDarkTalentManager } from '../lib/BrowserDarkTalentManager';
import { CONTRACT_ADDRESS } from '../config';
import { AdvancedDetails } from '../components/AdvancedDetails';
import { useProgress } from '../components/ProgressProvider';
import type { TxFlowState } from '../components/TxFlow';
import { runTxFlow } from '../lib/txRunner';
import {
  PERFORMANCE_TIERS,
  SALARY_BAND_GROUPS,
  marketLabel,
  performanceTierFull,
  salaryBandLabel,
  salaryBandLegend,
} from '../lib/salaryBands';
import { loadCredentialDraft, saveCredentialDraft } from '../lib/credentialDraft';

type Props = {
  connected: boolean;
  busy: boolean;
  credentialPreview: string;
  workerPreview: string;
  manager: BrowserDarkTalentManager;
  onBusy: (v: boolean) => void;
  onOpenConnect: () => void;
  onTxFlow: (flow: TxFlowState | ((prev: TxFlowState) => TxFlowState)) => void;
  onRefresh: () => Promise<void>;
  onToast: (tone: 'ok' | 'warn' | 'info', title: string, body?: string) => void;
};

export function CredentialPage({
  connected,
  busy,
  credentialPreview,
  workerPreview,
  manager,
  onBusy,
  onOpenConnect,
  onTxFlow,
  onRefresh,
  onToast,
}: Props) {
  const { recordRegister } = useProgress();
  const reduce = useReducedMotion();
  const initial = loadCredentialDraft();
  const [salaryBand, setSalaryBand] = useState(initial.band ?? 7);
  const [performanceTier, setPerformanceTier] = useState(initial.tier ?? 4);
  const [stamped, setStamped] = useState(false);

  const band = Math.min(10, Math.max(1, salaryBand));
  const tier = Math.min(5, Math.max(1, performanceTier));
  const fogPct = ((band - 1) / 9) * 100;
  const legend = salaryBandLegend(band);

  async function onPublish() {
    if (!connected) {
      onOpenConnect();
      return;
    }
    onBusy(true);
    const label = marketLabel(band, tier);
    const detail = `${salaryBandLabel(band)} · ${performanceTierFull(tier)} is on the market.`;
    const ok = await runTxFlow({
      setFlow: onTxFlow,
      action: 'Publish credential',
      successTitle: 'Credential published',
      successDetail: detail,
      work: async () => {
        const api = await manager.join(CONTRACT_ADDRESS);
        await api.registerCredential(band, tier);
      },
      onRefresh,
      onError: (msg) => onToast('warn', 'Couldn’t publish', msg),
    });
    onBusy(false);
    if (ok) {
      saveCredentialDraft(band, tier);
      recordRegister(label);
      setStamped(true);
      onToast('ok', 'Credential published', detail);
    }
  }

  return (
    <div className="page page--narrow">
      <p className="eyebrow">Credential builder</p>
      <h1 className="page-title">Build your signal</h1>
      <p className="page-lead">
        Choose a compensation band and performance tier. Exact figures never leave this browser —
        only coarse labels appear on the public market.
      </p>

      {!connected ? (
        <div className="panel" style={{ marginBottom: '1.25rem' }}>
          <p style={{ margin: '0 0 1rem', color: 'var(--muted)' }}>
            Connect Lace or 1AM to publish a credential.
          </p>
          <button type="button" className="btn btn--primary" onClick={onOpenConnect}>
            Connect wallet
          </button>
        </div>
      ) : null}

      <section className="panel credential-builder">
        <div className="credential-builder__preview">
          <div className="resume-fog" aria-hidden>
            <div className="resume-fog__sheet">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="resume-fog__veil" style={{ opacity: 0.35 + fogPct / 200 }} />
          </div>
          <motion.div
            key={`${band}-${tier}-${stamped}`}
            className={`credential-stamp${stamped ? ' credential-stamp--hot' : ''}`}
            initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="credential-stamp__mark">DARK TALENT</p>
            <p className="credential-stamp__band">{marketLabel(band, tier)}</p>
            <p className="credential-stamp__group">{legend.group}</p>
          </motion.div>
        </div>

        <div className="credential-builder__controls">
          <h2 className="credential-builder__h">Compensation band</h2>
          <p className="hint" style={{ marginTop: 0 }}>
            Slide through fog — only the coarse range is public.
          </p>

          <div className="band-slider">
            <input
              id="salary-band"
              type="range"
              min={1}
              max={10}
              step={1}
              value={band}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSalaryBand(next);
                saveCredentialDraft(next, tier);
                setStamped(false);
              }}
              aria-valuetext={salaryBandLabel(band)}
            />
            <div className="band-slider__fog" style={{ width: `${fogPct}%` }} />
          </div>
          <p className="band-slider__readout">
            <span className="text-lit">{salaryBandLabel(band)}</span>
          </p>

          <div className="legend-grid" style={{ marginTop: '1rem' }}>
            {SALARY_BAND_GROUPS.map((g) => (
              <div key={g.bands} className="legend-chip">
                <span className="mono">{g.bands}</span>
                <span>{g.label}</span>
              </div>
            ))}
          </div>

          <h2 className="credential-builder__h" style={{ marginTop: '1.75rem' }}>
            Performance tier
          </h2>
          <div className="tier-pills">
            {PERFORMANCE_TIERS.map((t) => (
              <button
                key={t.tier}
                type="button"
                className={`tier-pill${tier === t.tier ? ' is-on' : ''}`}
                onClick={() => {
                  setPerformanceTier(t.tier);
                  saveCredentialDraft(band, t.tier);
                  setStamped(false);
                }}
              >
                <span className="mono">{t.tier}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <button
        type="button"
        className="btn btn--primary btn--block"
        onClick={() => void onPublish()}
        disabled={busy}
      >
        Publish credential
      </button>

      <p className="hint" style={{ marginTop: '1rem' }}>
        After publishing, find it on the{' '}
        <Link to="/market" style={{ color: 'var(--accent)' }}>
          credential market
        </Link>{' '}
        — or browse{' '}
        <Link to="/matches" style={{ color: 'var(--accent)' }}>
          roles you qualify for
        </Link>
        .
      </p>

      <AdvancedDetails label="Local commitment previews">
        <p>Credential preview: {credentialPreview}</p>
        <p>Worker preview: {workerPreview}</p>
        <p>Contract: {CONTRACT_ADDRESS}</p>
      </AdvancedDetails>
    </div>
  );
}
