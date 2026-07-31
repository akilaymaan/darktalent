import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle, CircleNotch, IdentificationCard, WarningCircle, X } from '@phosphor-icons/react';

export type TxPhase =
  | 'idle'
  | 'preparing'
  | 'proving'
  | 'confirming'
  | 'settling'
  | 'success'
  | 'failure';

export type TxFlowState = {
  open: boolean;
  phase: TxPhase;
  action: string;
  successTitle?: string;
  detail?: string;
  error?: string | null;
};

type Props = {
  flow: TxFlowState;
  onClose: () => void;
};

const STEPS: { id: TxPhase; label: string }[] = [
  { id: 'preparing', label: 'Preparing' },
  { id: 'proving', label: 'Proving' },
  { id: 'confirming', label: 'Confirming' },
  { id: 'settling', label: 'Settling' },
];

function stepIndex(phase: TxPhase): number {
  if (phase === 'success' || phase === 'failure') return STEPS.length;
  const i = STEPS.findIndex((s) => s.id === phase);
  return i < 0 ? 0 : i;
}

export function TxFlow({ flow, onClose }: Props) {
  const reduce = useReducedMotion();
  const active = stepIndex(flow.phase);
  const done = flow.phase === 'success';
  const failed = flow.phase === 'failure';
  const canClose = done || failed;

  return (
    <AnimatePresence>
      {flow.open ? (
        <motion.div
          className="modal-backdrop"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="txflow-title"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="modal-panel"
          >
            {canClose ? (
              <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
                <X size={18} />
              </button>
            ) : null}

            <p className="eyebrow">Private transaction</p>
            <h2 id="txflow-title" className="modal-title">
              {flow.action}
            </h2>

            {!done && !failed ? (
              <p className="modal-body">
                Private proofs can take up to a minute. Keep this tab open and approve in your wallet
                when asked.
              </p>
            ) : null}

            <ol className="tx-steps">
              {STEPS.map((step, i) => {
                const isActive = !done && !failed && i === active;
                const isPast = done || i < active;
                return (
                  <li key={step.id} className="tx-step">
                    <span
                      className={`tx-step__mark${isPast ? ' is-past' : ''}${isActive ? ' is-active' : ''}`}
                    >
                      {isPast ? (
                        <CheckCircle size={14} weight="fill" />
                      ) : isActive ? (
                        <CircleNotch size={14} className="spin" />
                      ) : (
                        String(i + 1).padStart(2, '0')
                      )}
                    </span>
                    <span className={isActive || isPast ? 'tx-step__label is-lit' : 'tx-step__label'}>
                      {step.label}
                      {isActive && step.id === 'proving' ? (
                        <span className="tx-step__hint">~1 min</span>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ol>

            {done ? (
              <div className="tx-success">
                <IdentificationCard size={40} weight="duotone" className="tx-success__icon" />
                <p className="tx-success__title">{flow.successTitle ?? 'Done'}</p>
                {flow.detail ? <p className="tx-success__detail">{flow.detail}</p> : null}
                <button type="button" onClick={onClose} className="btn btn--primary">
                  Done
                </button>
              </div>
            ) : null}

            {failed ? (
              <div className="tx-failure">
                <div className="tx-failure__row">
                  <WarningCircle size={22} weight="fill" className="tx-failure__icon" />
                  <div>
                    <p className="tx-failure__title">Couldn’t finish</p>
                    <p className="modal-body" style={{ marginTop: '0.5rem' }}>
                      {flow.error ?? 'Something went wrong. Try again in a moment.'}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={onClose} className="btn btn--ghost">
                  Close
                </button>
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export const idleTxFlow = (): TxFlowState => ({
  open: false,
  phase: 'idle',
  action: '',
});
