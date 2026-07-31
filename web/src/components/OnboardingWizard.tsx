import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, EyeSlash, IdentificationCard, MagnifyingGlass } from '@phosphor-icons/react';
import { useProgress } from './ProgressProvider';

type Props = {
  onComplete: () => void;
};

const STEPS = [
  {
    id: 'what',
    icon: IdentificationCard,
    title: 'What Dark Talent is',
    body: 'A private credential market on Midnight. You publish coarse salary and performance bands — not your employer, name, or exact pay.',
  },
  {
    id: 'private',
    icon: EyeSlash,
    title: 'What stays private',
    body: 'Your worker secret and full credential digest stay in this browser. The market only sees commitments and band labels.',
  },
  {
    id: 'do',
    icon: MagnifyingGlass,
    title: 'What you’ll do',
    body: 'Build a credential, browse the public market, prove it’s yours when needed — and quietly match roles without lighting up your employer.',
  },
] as const;

export function OnboardingWizard({ onComplete }: Props) {
  const { completeOnboarding, state } = useProgress();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(
    state.displayName === 'Anonymous talent' ? '' : state.displayName,
  );
  const reduce = useReducedMotion();
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  function finish() {
    completeOnboarding(name.trim() || 'Anonymous talent');
    onComplete();
  }

  return (
    <div className="onboard">
      <p className="eyebrow">
        Orientation · {String(step + 1).padStart(2, '0')} / 03
      </p>

      <motion.div
        key={current.id}
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="onboard__step"
      >
        <current.icon size={36} weight="duotone" className="onboard__icon" />
        <h1 className="onboard__title">{current.title}</h1>
        <p className="onboard__body">{current.body}</p>
      </motion.div>

      {last ? (
        <label className="field" style={{ marginTop: '2.5rem' }}>
          <span className="eyebrow">Display name (local only)</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anonymous talent"
            maxLength={40}
          />
          <span className="hint">Stored in this browser. Never sent to the ledger.</span>
        </label>
      ) : null}

      <div className="row" style={{ marginTop: '2.5rem' }}>
        {step > 0 ? (
          <button type="button" onClick={() => setStep((s) => s - 1)} className="btn btn--ghost">
            <ArrowLeft size={14} />
            Back
          </button>
        ) : null}
        {!last ? (
          <button type="button" onClick={() => setStep((s) => s + 1)} className="btn btn--primary">
            Continue
            <ArrowRight size={14} weight="bold" />
          </button>
        ) : (
          <button type="button" onClick={finish} className="btn btn--primary">
            Enter the shadows
            <ArrowRight size={14} weight="bold" />
          </button>
        )}
      </div>

      <div className="onboard__dots">
        {STEPS.map((s, i) => (
          <span key={s.id} className={`onboard__dot${i <= step ? ' is-on' : ''}`} />
        ))}
      </div>
    </div>
  );
}
