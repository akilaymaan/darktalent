# Dark Talent

Privacy-first human capital protocol on [Midnight Network](https://midnight.network). Workers register ZK-verified credential commitments — salary history and performance scores stay in private witnesses. Only coarse eligibility bands and cryptographic commitments appear on-chain.

**Live dApp (Preview):** [https://darktalent.vercel.app](https://darktalent.vercel.app)  
**Live demo video:** [Watch on YouTube](https://youtu.be/xxzEURa5_jc)

| Level | Codename | Status |
|-------|----------|--------|
| L1 | New Moon | Complete |
| L2 | Waxing Crescent | Complete |
| **L3** | **First Quarter** | **Complete** |

## Screenshots

### Landing (desktop)

![Landing desktop](docs/screenshots/frontend-landing-desktop.png)

### Talent home (desktop)

![App desktop](docs/screenshots/frontend-app-desktop.png)

### Landing (mobile)

![Landing mobile](docs/screenshots/frontend-landing-mobile.png)

## Preview deployment

| Field | Value |
|-------|--------|
| Network | `preview` |
| Frontend | [darktalent.vercel.app](https://darktalent.vercel.app) |
| Demo video | [YouTube](https://youtu.be/xxzEURa5_jc) |
| Contract address | `8375f9eb52dece575ef90ee4f9b37c537299b5a56ba7af257b7dba2539d11bf7` |
| Indexer | `https://indexer.preview.midnight.network/api/v4/graphql` |
| ZK assets | `/zk/dark-talent` |

Config source: [`web/src/config.ts`](web/src/config.ts). Connect **Lace** or **1AM** on **preview**.

## Test output (3 tests passing)

```text
fahmin@Defiance15:~/midnight/darktalent$ yarn test:local
yarn run v1.22.22
$ MIDNIGHT_NETWORK=undeployed yarn test
$ NODE_OPTIONS='--experimental-vm-modules' vitest run

 RUN  v3.2.4 /home/fahmin/midnight/darktalent

 ✓ src/test/dark-talent.test.ts (3)
   ✓ Dark Talent Contract (3)
     ✓ deploys the contract
     ✓ registers a credential with disclosed bands only
     ✓ proves worker ownership without revealing secrets

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  03:14:28
   Duration  47.15s

Done in 47.98s.
```

Full dump: [`docs/screenshots/test-passing.txt`](docs/screenshots/test-passing.txt).

CI/CD: [`.github/workflows/ci.yml`](.github/workflows/ci.yml) — compile + local stack + `yarn test:local` on every push and pull request.

## Privacy claim

| Data | Visibility | Where |
|------|------------|-------|
| Worker secret | **Private** | Witness only |
| Credential bundle | **Private** | Witness + local private state |
| Credential commitment | **Public** | On-chain `credentials` map key |
| Worker commitment | **Public** | `CredentialEntry.workerCommitment` |
| Salary band (1–10) | **Public** | Coarse band only |
| Performance tier (1–5) | **Public** | Coarse tier only |

**What an observer learns:** a worker registered at disclosed coarse bands. They cannot recover exact salary, employers, or identity from chain data alone.

## Circuits

| Circuit | Purpose |
|---------|---------|
| `registerCredential(salaryBand, performanceTier)` | Hash witnesses; disclose commitments + bands |
| `proveOwnership(credentialCommitment)` | Worker ZK auth without revealing secrets |

## Quick start

```bash
nvm use 22
yarn install
yarn compile
yarn env:up
yarn test:local
yarn sync:zk
yarn web:dev          # http://127.0.0.1:3000
```

| Script | Purpose |
|--------|---------|
| `yarn test:local` | Integration tests on undeployed |
| `yarn deploy:preview` | Deploy contract to preview |
| `yarn web:build` | Production Vite build (`web/` → Vercel root) |
| `yarn sync:zk` | Copy managed ZK assets into `web/public` |

## Project structure

```
contracts/   Compact + managed ZK artifacts
api/         Shared contract helpers
src/         Wallet, deploy, vitest
web/         React 19 + Vite dApp (Vercel root directory)
```

## Toolchain

| Component | Version |
|-----------|---------|
| Node.js | 22+ |
| Compact | 0.31.1 |
| compact-runtime | 0.16.0 |
| compact-js | 2.5.1 |
| midnight-js | 4.1.1 |
| ledger-v8 | 8.1.0 |

## License

MIT
