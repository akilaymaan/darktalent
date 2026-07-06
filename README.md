# Dark Talent

Privacy-first human capital protocol on [Midnight Network](https://midnight.network). Workers register ZK-verified credential commitments — salary history, performance scores, and skill attestations stay in private witnesses. Only coarse eligibility bands and cryptographic commitments appear on-chain.

## Product idea

Today's talent markets (LinkedIn, recruiting platforms, reference checks) force identity and signal disclosure upfront: candidates cannot explore roles without alerting their employer; employers cannot verify claims without collecting sensitive data. **Dark Talent** is a privacy-native credential registry where workers commit to verified attributes locally, disclose only coarse salary bands and performance tiers on-chain, and prove ownership via ZK circuits — staying pseudonymous until both parties opt in.

## Prerequisites

- **Node.js 22+**
- **Docker** (local devnet + proof server)
- **Compact compiler** 0.31.1 (`compact update 0.31.1`)
- **Yarn 1.22**

### Install Compact

```bash
curl --proto '=https' --tlsv1.2 -sSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
source $HOME/.local/bin/env
compact update 0.31.1
compact compile --version
```

## Setup

```bash
yarn setup:l1
```

Or manually:

```bash
yarn install
yarn compile
yarn env:up
yarn test:local
```

If port 6300 is in use, `yarn env:up` starts node + indexer only; keep a proof server on `http://127.0.0.1:6300`.

## Deploy to Preprod

Preprod status: **currently unstable**.

Fund a wallet via [Preprod faucet](https://faucet.preprod.midnight.network), then:

```bash
# Start local proof server (required for ZK proofs)
docker compose up -d --wait proof-server

export WALLET_SEED="your funded mnemonic or hex seed"
yarn deploy:preprod
```

Address is written to [`deployment.json`](deployment.json) (gitignored).

## Deploy commands

```bash
# Unified deploy script (uses MIDNIGHT_NETWORK)
yarn deploy

# Local undeployed network deploy
yarn deploy:undeployed

# Preprod deploy (requires funded WALLET_SEED)
yarn deploy:preprod
```

## Current undeployed deployment

- Network: `undeployed`
- Contract address: `76adf4cd493ae8e5ce02079e7a57719c2f9a02c14c24c8dc1dd34c419e12bc1b`
- Recorded in: [`deployment.json`](deployment.json)

## Public state vs private witness

| Data | Visibility | Stored where |
|------|------------|--------------|
| Worker secret | **Private** | Witness only |
| Credential bundle (salary history + performance + skills digest) | **Private** | Witness + local private state |
| Credential commitment `persistentHash(bundle)` | **Public** | On-chain `credentials` map key |
| Worker commitment | **Public** | `CredentialEntry.workerCommitment` |
| Salary band (1–10) | **Public** | `CredentialEntry.salaryBand` |
| Performance tier (1–5) | **Public** | `CredentialEntry.performanceTier` |

**What an observer learns:** a worker registered a credential at disclosed coarse bands. They **cannot** recover exact salary figures, employer names, raw credential payloads, or worker identity from chain data alone.

## Circuits

- `registerCredential(salaryBand, performanceTier)` — hash witnesses, disclose commitments + coarse bands
- `proveOwnership(credentialCommitment)` — worker ZK auth without revealing secrets

## Project structure

```
darktalent/
├── idea.md
├── BUILD-PLAN.md
├── contracts/
│   ├── dark-talent.compact
│   ├── witnesses.ts
│   └── managed/dark-talent/
├── src/
│   ├── config.ts
│   ├── wallet.ts
│   ├── providers.ts
│   ├── deploy.ts
│   └── test/dark-talent.test.ts
└── scripts/setup-l1.sh
```

## Screenshots

### `yarn compile`

```
Compiling 2 circuits:
  registerCredential
  proveOwnership
```

### `yarn deploy:preprod`

```
Contract deployed at: <hex address>
Wrote deployment.json
```

## License

MIT
