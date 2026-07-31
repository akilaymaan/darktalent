import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import pino from 'pino';
import { AppChrome } from './components/AppChrome';
import { ConnectWalletModal } from './components/ConnectWalletModal';
import { ProgressProvider, useProgress } from './components/ProgressProvider';
import { RequireOnboarded } from './components/RequireOnboarded';
import { ToastProvider, useToasts } from './components/StatusToasts';
import { idleTxFlow, TxFlow, type TxFlowState } from './components/TxFlow';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { HomePage } from './pages/HomePage';
import { CredentialPage } from './pages/CredentialPage';
import { MarketPage } from './pages/MarketPage';
import { MatchesPage } from './pages/MatchesPage';
import { ActivityPage } from './pages/ActivityPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { DarkTalentAPI, type CredentialRegistryEntry } from '../../api/src/index.js';
import {
  BrowserDarkTalentManager,
  friendlyError,
  getOrCreateSecrets,
} from './lib/BrowserDarkTalentManager';
import { CONTRACT_ADDRESS, INDEXER_URL, NETWORK_ID } from './config';
import { networkLabel } from './lib/networkLabels';

function AppShell() {
  const location = useLocation();
  const { state, recordConnect } = useProgress();
  const { push } = useToasts();

  const managerRef = useRef<BrowserDarkTalentManager | null>(null);
  const [connected, setConnected] = useState(false);
  const [unshieldedAddress, setUnshieldedAddress] = useState<string | null>(null);
  const [entries, setEntries] = useState<CredentialRegistryEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [txFlow, setTxFlow] = useState<TxFlowState>(idleTxFlow);

  const secrets = useMemo(() => getOrCreateSecrets(), []);
  const previews = useMemo(() => DarkTalentAPI.commitmentPreviews(secrets), [secrets]);

  const bareChrome =
    location.pathname === '/' || location.pathname === '/onboarding';

  const getManager = useCallback(() => {
    if (!managerRef.current) {
      const logger = pino({ level: 'warn', browser: { asObject: true } });
      managerRef.current = new BrowserDarkTalentManager(logger);
    }
    return managerRef.current;
  }, []);

  const refresh = useCallback(async () => {
    try {
      const registry = await DarkTalentAPI.fetchRegistryState(
        INDEXER_URL,
        CONTRACT_ADDRESS,
        NETWORK_ID,
      );
      setEntries(registry.entries);
    } catch {
      // Quiet refresh failures — avoid jargon banners on every poll miss
    }
  }, []);

  useEffect(() => {
    void refresh();
    const interval = setInterval(() => void refresh(), 15_000);
    return () => clearInterval(interval);
  }, [refresh]);

  useEffect(() => {
    document.documentElement.classList.toggle('compact', state.compactMode);
  }, [state.compactMode]);

  async function onConnect() {
    setBusy(true);
    try {
      const manager = getManager();
      const session = await manager.getSession();
      await manager.join(CONTRACT_ADDRESS);
      setUnshieldedAddress(session.unshieldedAddress);
      setConnected(true);
      setConnectOpen(false);
      recordConnect();
      push({
        tone: 'ok',
        title: 'You’re in',
        body: `Connected on ${networkLabel(NETWORK_ID)}.`,
      });
    } catch (e) {
      push({
        tone: 'warn',
        title: 'Couldn’t connect',
        body: friendlyError(e),
      });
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
    setBusy(false);
    push({ tone: 'info', title: 'Session closed' });
  }

  return (
    <div className="app-shell">
      <AppChrome
        bare={bareChrome}
        connected={connected}
        busy={busy}
        onOpenConnect={() => setConnectOpen(true)}
        onDisconnect={() => void onDisconnect()}
      />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route
          path="/home"
          element={
            <RequireOnboarded>
              <HomePage
                connected={connected}
                entryCount={entries.length}
                onOpenConnect={() => setConnectOpen(true)}
              />
            </RequireOnboarded>
          }
        />
        <Route
          path="/credential"
          element={
            <RequireOnboarded>
              <CredentialPage
                connected={connected}
                busy={busy}
                credentialPreview={previews.credential}
                workerPreview={previews.worker}
                manager={getManager()}
                onBusy={setBusy}
                onOpenConnect={() => setConnectOpen(true)}
                onTxFlow={setTxFlow}
                onRefresh={refresh}
                onToast={(tone, title, body) => push({ tone, title, body })}
              />
            </RequireOnboarded>
          }
        />
        <Route
          path="/market"
          element={
            <MarketPage
              entries={entries}
              connected={connected}
              busy={busy}
              manager={getManager()}
              onBusy={setBusy}
              onOpenConnect={() => setConnectOpen(true)}
              onTxFlow={setTxFlow}
              onRefresh={refresh}
              onToast={(tone, title, body) => push({ tone, title, body })}
            />
          }
        />
        <Route
          path="/matches"
          element={
            <RequireOnboarded>
              <MatchesPage />
            </RequireOnboarded>
          }
        />
        <Route
          path="/activity"
          element={
            <RequireOnboarded>
              <ActivityPage />
            </RequireOnboarded>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireOnboarded>
              <ProfilePage />
            </RequireOnboarded>
          }
        />
        <Route
          path="/settings"
          element={
            <RequireOnboarded>
              <SettingsPage />
            </RequireOnboarded>
          }
        />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/app" element={<Navigate to="/credential" replace />} />
        <Route path="/passport" element={<Navigate to="/credential" replace />} />
        <Route path="/board" element={<Navigate to="/market" replace />} />
        <Route path="/privacy" element={<Navigate to="/help" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!bareChrome ? (
        <footer className="footer">
          <div className="footer__inner">
            <span>Dark Talent — shadowed ambition, quiet power</span>
            <span className="mono">bands public · exact pay private</span>
            {state.showAdvanced && unshieldedAddress ? (
              <span className="mono footer__session">
                Session {unshieldedAddress.slice(0, 8)}…{unshieldedAddress.slice(-4)}
              </span>
            ) : null}
          </div>
        </footer>
      ) : null}

      <ConnectWalletModal
        open={connectOpen}
        busy={busy}
        onClose={() => setConnectOpen(false)}
        onConnect={() => void onConnect()}
      />
      <TxFlow flow={txFlow} onClose={() => setTxFlow(idleTxFlow())} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ProgressProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </ProgressProvider>
    </BrowserRouter>
  );
}
