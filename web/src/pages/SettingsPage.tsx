import { useState } from 'react';
import { useProgress } from '../components/ProgressProvider';
import { networkLabel } from '../lib/networkLabels';
import { NETWORK_ID, CONTRACT_ADDRESS } from '../config';
import { AdvancedDetails } from '../components/AdvancedDetails';
import { useToasts } from '../components/StatusToasts';

export function SettingsPage() {
  const { state, updateSettings, resetLocalData } = useProgress();
  const { push } = useToasts();
  const [name, setName] = useState(state.displayName);

  function saveName() {
    updateSettings({ displayName: name.trim() || 'Anonymous talent' });
    push({ tone: 'ok', title: 'Display name saved' });
  }

  function handleReset() {
    if (!window.confirm('Reset local standing, achievements, and preferences on this device?')) {
      return;
    }
    resetLocalData();
    setName('Anonymous talent');
    push({
      tone: 'info',
      title: 'Local data cleared',
      body: 'Orientation will restart next visit.',
    });
  }

  return (
    <div className="page page--narrow">
      <h1 className="page-title">Settings</h1>
      <p className="page-lead">Preferences stay in this browser.</p>

      <section className="settings-stack">
        <label className="field">
          <span className="eyebrow">Display name</span>
          <div className="row" style={{ alignItems: 'stretch' }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              style={{ flex: 1, minWidth: 0 }}
            />
            <button type="button" onClick={saveName} className="btn btn--primary btn--sm">
              Save
            </button>
          </div>
        </label>

        <label className="panel settings-toggle">
          <span>
            <span className="settings-toggle__title">Compact mode</span>
            <span className="hint">Tighter spacing for smaller screens.</span>
          </span>
          <input
            type="checkbox"
            checked={state.compactMode}
            onChange={(e) => updateSettings({ compactMode: e.target.checked })}
          />
        </label>

        <label className="panel settings-toggle">
          <span>
            <span className="settings-toggle__title">Show advanced details</span>
            <span className="hint">
              Reveal contract addresses and commitment hex where they appear.
            </span>
          </span>
          <input
            type="checkbox"
            checked={state.showAdvanced}
            onChange={(e) => updateSettings({ showAdvanced: e.target.checked })}
          />
        </label>

        <div className="panel">
          <p className="eyebrow">Network</p>
          <p className="settings-network">{networkLabel(NETWORK_ID)}</p>
        </div>

        <AdvancedDetails label="Deployment details">
          <p>Network id: {NETWORK_ID}</p>
          <p>Contract: {CONTRACT_ADDRESS}</p>
        </AdvancedDetails>

        <button type="button" onClick={handleReset} className="btn btn--danger">
          Reset local data
        </button>
      </section>
    </div>
  );
}
