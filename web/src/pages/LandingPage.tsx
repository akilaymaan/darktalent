import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { EyeSlash, IdentificationCard, SealCheck } from '@phosphor-icons/react';
import { useProgress } from '../components/ProgressProvider';

const ease = [0.16, 1, 0.3, 1] as const;

export function LandingPage() {
  const reduce = useReducedMotion();
  const { state } = useProgress();
  const enterTo = state.onboarded ? '/home' : '/onboarding';

  return (
    <div>
      <section className="hero">
        <div className="hero__media" aria-hidden>
          <div className="hero__atmosphere" />
          <div className="hero__resume-blur" />
        </div>
        <div className="hero__content">
          <motion.p
            className="hero__brand"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            Dark<span className="brand-accent">Talent</span>
          </motion.p>
          <motion.h1
            className="hero__headline"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.06, ease }}
          >
            Prove career signal without alerting your employer.
          </motion.h1>
          <motion.p
            className="hero__sub"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease }}
          >
            Shadowed ambition. Quiet power. Coarse bands on the board — exact pay stays local.
          </motion.p>
          <motion.div
            className="hero__ctas"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease }}
          >
            <Link className="btn btn--primary" to={enterTo}>
              {state.onboarded ? 'Open home' : 'Get started'}
            </Link>
            <Link className="btn btn--ghost" to="/market">
              Browse market
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="marquee" aria-hidden>
        <motion.div
          className="marquee__track"
          animate={reduce ? undefined : { x: ['0%', '-50%'] }}
          transition={reduce ? undefined : { duration: 36, ease: 'linear', repeat: Infinity }}
        >
          <span>GHOST / CONTENDER / VERIFIED / SHORTLIST / QUIET SEARCH / </span>
          <span>GHOST / CONTENDER / VERIFIED / SHORTLIST / QUIET SEARCH / </span>
        </motion.div>
      </section>

      <div className="page" style={{ maxWidth: 1120 }}>
        <section className="section">
          <motion.div
            className="split-story"
            initial={reduce ? false : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease }}
          >
            <div className="split-story__copy">
              <h2>Blurred resume. Clear stamp.</h2>
              <p className="lead">
                Recruiting platforms force identity first. Dark Talent flips that: commit a
                credential in the browser, disclose only salary band and performance tier.
              </p>
            </div>
            <div className="story-visual story-visual--stamp">
              <div className="story-visual__blur" aria-hidden />
              <div className="story-visual__stamp anim-stamp-in">
                <span>BAND 7 · TIER 4</span>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="section">
          <h2>How the market stays dark</h2>
          <p className="lead">
            Three surfaces. One commitment. No LinkedIn-style broadcast when you explore a role.
          </p>
          <div className="band-grid">
            {[
              {
                icon: EyeSlash,
                title: 'Private witness',
                body: 'Worker secret and full credential digest never leave local private state.',
              },
              {
                icon: IdentificationCard,
                title: 'Public market',
                body: 'Band and tier only — Early career through Executive, Developing through Top percentile.',
              },
              {
                icon: SealCheck,
                title: 'Prove it’s yours',
                body: 'Claim a credential without revealing your worker secret or exact compensation.',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                className={`band-cell${i === 0 ? ' band-cell--accent' : ''}`}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, delay: i * 0.06, ease }}
              >
                <item.icon size={26} weight="duotone" className="accent-icon" />
                <h3 style={{ marginTop: '1rem' }}>{item.title}</h3>
                <p>{item.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>Live on Midnight Preview</h2>
          <p className="lead">
            Connect Lace or 1AM, publish a credential with human-readable bands, and prove ownership
            against the public market.
          </p>
          <Link className="btn btn--primary" to={enterTo}>
            {state.onboarded ? 'Go to home' : 'Start orientation'}
          </Link>
        </section>
      </div>
    </div>
  );
}
