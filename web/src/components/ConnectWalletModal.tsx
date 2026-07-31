import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CircleNotch, Wallet, X } from '@phosphor-icons/react';
import { networkHint, networkLabel } from '../lib/networkLabels';
import { NETWORK_ID } from '../config';

type Props = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onConnect: () => void;
};

export function ConnectWalletModal({ open, busy, onClose, onConnect }: Props) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="modal-backdrop"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="connect-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) onClose();
          }}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="modal-panel"
          >
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="modal-close"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <p className="eyebrow">Enter the market</p>
            <h2 id="connect-title" className="modal-title">
              Connect your wallet
            </h2>
            <p className="modal-body">
              Dark Talent uses Lace or 1AM to publish credentials and prove ownership. Exact pay and
              identity stay local; only coarse bands appear on the market.
            </p>

            <div className="panel panel--inset">
              <p className="eyebrow">Network</p>
              <p className="modal-network">{networkLabel(NETWORK_ID)}</p>
              <p className="hint">{networkHint(NETWORK_ID)}</p>
            </div>

            <ul className="modal-steps">
              <li>
                <span>01</span> Install Lace or 1AM with Midnight support
              </li>
              <li>
                <span>02</span> Unlock the extension, then approve this site
              </li>
              <li>
                <span>03</span> You’ll join the credential registry automatically
              </li>
            </ul>

            <button
              type="button"
              disabled={busy}
              onClick={onConnect}
              className="btn btn--primary btn--block"
            >
              {busy ? (
                <CircleNotch size={16} className="spin" />
              ) : (
                <Wallet size={16} weight="bold" />
              )}
              {busy ? 'Connecting…' : 'Connect Lace or 1AM'}
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
