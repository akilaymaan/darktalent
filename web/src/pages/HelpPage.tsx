import { Link } from 'react-router-dom';
import { ShieldCheck, LockKey, Broadcast, Warning, Question } from '@phosphor-icons/react';

export function HelpPage() {
  return (
    <div className="page page--narrow">
      <p className="eyebrow">Help & privacy</p>
      <h1 className="page-title">How Dark Talent keeps you private</h1>
      <p className="page-lead" style={{ fontSize: '1.1rem' }}>
        A private credential market on Midnight. Coarse bands stay public; exact pay, employer, and
        identity stay local.
      </p>

      <div className="help-stack">
        <div className="help-block">
          <div className="help-block__row">
            <LockKey size={24} className="accent-icon" weight="duotone" />
            <div>
              <h2>What stays private</h2>
              <ul>
                <li>Worker secret (witness in this browser)</li>
                <li>Full credential digest — salary history, scores, skills</li>
                <li>Exact figures, employer names, and raw resume payload</li>
                <li>Any link from your Lace / 1AM wallet to a named person</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="help-block">
          <div className="help-block__row">
            <Broadcast size={24} className="accent-icon" weight="duotone" />
            <div>
              <h2>What the market shows</h2>
              <ul>
                <li>Human labels like “Band 7 · Tier 4”</li>
                <li>Compensation band (Early career → Executive)</li>
                <li>Performance tier (Developing → Top percentile)</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="help-block">
          <div className="help-block__row">
            <ShieldCheck size={24} className="accent-icon" weight="duotone" />
            <div>
              <h2>What you can do</h2>
              <ul>
                <li>
                  <span className="text-lit">Publish credential</span> — disclose band and tier only
                </li>
                <li>
                  <span className="text-lit">Prove it’s yours</span> — claim ownership without
                  revealing your secret
                </li>
                <li>
                  <span className="text-lit">Quiet search</span> — browse matched roles locally;
                  private apply is coming next
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="help-block">
          <div className="help-block__row">
            <Question size={24} className="accent-icon" weight="duotone" />
            <div>
              <h2>Wallets & waiting</h2>
              <ul>
                <li>Use Lace or 1AM set to the same network shown in Settings</li>
                <li>Proving can take up to a minute — keep the tab open</li>
                <li>Approve prompts in your wallet when they appear</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="help-warn">
          <Warning size={22} className="help-warn__icon" weight="fill" />
          <p>
            An observer can see band and tier when you publish. They cannot recover exact pay or map
            commitments back to your identity from market data alone.
          </p>
        </div>
      </div>

      <div className="story-visual story-visual--stamp" style={{ margin: '2.5rem 0', minHeight: 220 }}>
        <div className="story-visual__blur" aria-hidden />
        <div className="story-visual__stamp">
          <span>PRIVATE → STAMP</span>
        </div>
      </div>

      <div className="row">
        <Link to="/credential" className="btn btn--primary">
          Build credential
        </Link>
        <Link to="/settings" className="btn btn--ghost">
          Settings
        </Link>
      </div>
    </div>
  );
}
