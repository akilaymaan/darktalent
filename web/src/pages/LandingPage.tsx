import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/AppShell';

const ease = [0.16, 1, 0.3, 1] as const;

export function LandingPage() {
  const reduce = useReducedMotion();

  return (
    <AppShell showNav>
      <section className="hero">
        <div className="hero__media" aria-hidden>
          <img
            src="/images/hero.png"
            alt=""
            width={1600}
            height={900}
            fetchPriority="high"
          />
          <div className="hero__scrim" />
        </div>
        <div className="hero__content">
          <motion.h1
            className="hero__brand"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            Dark Talent
          </motion.h1>
          <motion.p
            className="hero__sub"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease }}
          >
            Prove career signal without lighting up your employer. Coarse bands on-chain. Exact pay stays local.
          </motion.p>
          <motion.div
            className="hero__ctas"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease }}
          >
            <Link className="btn btn--primary" to="/app">
              Open registry
            </Link>
            <Link className="btn btn--ghost" to="/privacy">
              What observers see
            </Link>
          </motion.div>
        </div>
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
              <h2>Shadowed careers, verified bands</h2>
              <p className="lead">
                Recruiting platforms force identity first. Dark Talent flips that: commit a credential bundle in the
                browser, disclose only salary band and performance tier.
              </p>
            </div>
            <div className="story-visual">
              <img src="/images/privacy.png" alt="Blurred resume beside a clear credential stamp" width={1200} height={900} />
            </div>
          </motion.div>
        </section>

        <section className="section">
          <h2>How the market stays dark</h2>
          <p className="lead">
            Three surfaces. One commitment. No LinkedIn-style broadcast when you explore a role.
          </p>
          <div className="band-grid">
            <motion.div
              className="band-cell band-cell--accent"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, ease }}
            >
              <h3>Private witness</h3>
              <p>
                Worker secret and full credential digest (salary history, scores, skills) never leave local private
                state.
              </p>
            </motion.div>
            <motion.div
              className="band-cell"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.06, ease }}
            >
              <h3>Public ledger</h3>
              <p>Credential commitment, worker commitment, salary band 1-10, performance tier 1-5.</p>
            </motion.div>
            <motion.div
              className="band-cell"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.12, ease }}
            >
              <h3>Ownership proof</h3>
              <p>
                <code>proveOwnership</code> authenticates the worker against a commitment without revealing the secret.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="section">
          <h2>Preview testnet</h2>
          <p className="lead">
            Connect Lace or 1AM on network <code>preview</code>, then register credentials and prove ownership against
            the deployed contract.
          </p>
          <Link className="btn btn--primary" to="/app">
            Launch app
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
