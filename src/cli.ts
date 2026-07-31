import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { WebSocket } from 'ws';
import { setNetworkId } from '@midnight-ntwrk/midnight-js-network-id';

import { DarkTalentAPI } from '../api/src/node.js';
import { CompiledDarkTalentContract } from '../contracts/index.js';
import { getConfig } from './config.js';
import { ensureDust } from './dust.js';
import { createProviders } from './providers.js';
import {
  createWallet,
  resolveDeploySeed,
  unshieldedToken,
  waitForSyncedWallet,
} from './wallet.js';
import { createInitialPrivateState } from '../contracts/witnesses.js';
import { zkConfigPath } from '../contracts/index.js';

// @ts-expect-error WebSocket global assignment for apollo
globalThis.WebSocket = WebSocket;

const PROVIDER_STORE_SUFFIX = 'deploy';
const DEFAULT_WORKER_SECRET = new Uint8Array(32).fill(0x0a);
const DEFAULT_CREDENTIAL_BUNDLE = new Uint8Array(32).fill(0x0b);

type DeploymentRecord = {
  network: string;
  contractAddress: string;
  deployedAt: string;
};

function loadDeployment(): DeploymentRecord {
  const path = resolve(process.cwd(), 'deployment.json');
  if (!existsSync(path)) {
    throw new Error('No deployment.json found. Run yarn deploy first.');
  }
  return JSON.parse(readFileSync(path, 'utf8')) as DeploymentRecord;
}

function truncHex(hex: string, head = 10, tail = 8): string {
  return hex.length <= head + tail + 1 ? hex : `${hex.slice(0, head)}…${hex.slice(-tail)}`;
}

async function main() {
  const deployment = loadDeployment();
  if (!process.env['MIDNIGHT_NETWORK']) {
    process.env['MIDNIGHT_NETWORK'] =
      deployment.network === 'undeployed' ? 'local' : deployment.network;
  }

  const config = getConfig();
  const seed = resolveDeploySeed(config.networkId);
  setNetworkId(config.networkId);

  console.log('\n╔══════════════════════════════════════════════════════════════╗');
  console.log('║                 Dark Talent CLI                          ║');
  console.log('╚══════════════════════════════════════════════════════════════╝\n');
  console.log(`  Contract: ${deployment.contractAddress}`);
  console.log(`  Network:  ${config.networkId}\n`);

  if (
    deployment.network !== config.networkId &&
    !(deployment.network === 'undeployed' && config.networkId === 'undeployed')
  ) {
    console.error(
      `  deployment.json is for "${deployment.network}" but MIDNIGHT_NETWORK is "${config.networkId}".`,
    );
    console.error(`  Run: MIDNIGHT_NETWORK=${deployment.network} yarn cli\n`);
    process.exit(1);
  }

  const rl = createInterface({ input: stdin, output: stdout });

  try {
    console.log('  Connecting to wallet...');
    const walletCtx = await createWallet(config, seed);

    console.log('  Syncing with network...');
    console.log('  ℹ  This may take several minutes depending on network size.');
    console.log('     RPC disconnection messages during sync are normal and can be safely ignored.\n');

    const syncStart = Date.now();
    const syncInterval = setInterval(() => {
      const elapsed = Math.round((Date.now() - syncStart) / 1000);
      process.stdout.write(`\r  ⏳ Still syncing... (${elapsed}s elapsed)   `);
    }, 5000);

    await waitForSyncedWallet(walletCtx.wallet, 600_000);
    clearInterval(syncInterval);
    process.stdout.write('\r  ✓ Synced with network.                                      \n');

    const state = await walletCtx.wallet.waitForSyncedState();
    const tNight = state.unshielded.balances[unshieldedToken().raw] ?? 0n;
    const dust = state.dust.balance(new Date());
    console.log(`  Balance: ${tNight.toLocaleString()} tNight`);
    console.log(`  DUST:    ${dust.toLocaleString()}\n`);

    if (tNight === 0n && config.networkId !== 'undeployed' && config.faucet) {
      console.log('  ⚠ Wallet has no tNight. Fund it from the faucet to send transactions:');
      console.log(`     ${config.faucet}`);
      console.log(`     Wallet: ${walletCtx.unshieldedKeystore.getBech32Address()}\n`);
    }

    await ensureDust(walletCtx);

    console.log('  Joining contract via findDeployedContract...');
    const providers = createProviders(walletCtx, zkConfigPath, config, PROVIDER_STORE_SUFFIX);
    const privateState = createInitialPrivateState(
      DEFAULT_WORKER_SECRET,
      DEFAULT_CREDENTIAL_BUNDLE,
    );
    const api = await DarkTalentAPI.join(
      providers,
      deployment.contractAddress,
      privateState,
      CompiledDarkTalentContract,
    );
    const previews = DarkTalentAPI.commitmentPreviews(privateState);

    console.log('  ✅ Connected!\n');
    console.log(`  Local credential commitment: ${truncHex(previews.credential, 14, 10)}`);
    console.log(`  Local worker commitment:     ${truncHex(previews.worker, 14, 10)}\n`);

    let running = true;
    while (running) {
      console.log('─── Menu ───────────────────────────────────────────────────────');
      console.log('  1. Register credential');
      console.log('  2. List credentials (on-chain)');
      console.log('  3. Prove ownership');
      console.log('  4. Show local commitment previews');
      console.log('  5. Check wallet balance');
      console.log('  6. Exit\n');

      const choice = await rl.question('  Your choice: ');

      switch (choice.trim()) {
        case '1': {
          const bandStr = await rl.question('  Salary band (1-10): ');
          const tierStr = await rl.question('  Performance tier (1-5): ');
          const salaryBand = Number(bandStr);
          const performanceTier = Number(tierStr);
          if (
            !Number.isInteger(salaryBand) ||
            salaryBand < 1 ||
            salaryBand > 10 ||
            !Number.isInteger(performanceTier) ||
            performanceTier < 1 ||
            performanceTier > 5
          ) {
            console.log('\n  ❌ Invalid band or tier.\n');
            break;
          }
          console.log('\n  Submitting registerCredential (this may take 30-60 seconds)...');
          try {
            await api.registerCredential(salaryBand, performanceTier);
            console.log('\n  ✅ Credential registered');
            console.log(`  Salary band: ${salaryBand}, performance tier: ${performanceTier}\n`);
          } catch (error) {
            console.error('\n  ❌ Failed:', error instanceof Error ? error.message : error, '\n');
          }
          break;
        }

        case '2': {
          console.log('\n  Reading registry from indexer...');
          try {
            const registry = await DarkTalentAPI.fetchRegistryState(
              config.indexer,
              deployment.contractAddress,
            );
            if (registry.entries.length === 0) {
              console.log('\n  📋 No credentials registered yet.\n');
              break;
            }
            console.log(
              `\n  📋 ${registry.entries.length} credential(s), next id: ${registry.credentialCount}\n`,
            );
            registry.entries.forEach((entry, i) => {
              console.log(`  ${i + 1}. credential: ${entry.credentialCommitment}`);
              console.log(`     band: ${entry.salaryBand}, tier: ${entry.performanceTier}`);
              console.log(`     worker: ${entry.workerCommitment}\n`);
            });
          } catch (error) {
            console.error('\n  ❌ Failed:', error instanceof Error ? error.message : error, '\n');
          }
          break;
        }

        case '3': {
          const hex =
            (await rl.question('  Credential commitment (64 hex chars): ')).trim() ||
            previews.credential;
          console.log('\n  Submitting proveOwnership (this may take 30-60 seconds)...');
          try {
            await api.proveOwnership(hex);
            console.log('\n  ✅ Ownership proven (worker secret not disclosed)\n');
          } catch (error) {
            console.error('\n  ❌ Failed:', error instanceof Error ? error.message : error, '\n');
          }
          break;
        }

        case '4': {
          console.log('\n  Local witness previews (not on-chain until you register):');
          console.log(`  Credential commitment: ${previews.credential}`);
          console.log(`  Worker commitment:     ${previews.worker}\n`);
          break;
        }

        case '5': {
          const current = await walletCtx.wallet.waitForSyncedState();
          const currentTNight =
            current.unshielded.balances[unshieldedToken().raw] ?? 0n;
          const currentDust = current.dust.balance(new Date());
          console.log(`\n  tNight: ${currentTNight.toLocaleString()}`);
          console.log(`  DUST:   ${currentDust.toLocaleString()}\n`);
          break;
        }

        case '6':
          running = false;
          console.log('\n  👋 Goodbye!\n');
          break;

        default:
          console.log('\n  ❌ Invalid choice. Please enter 1-6.\n');
      }
    }

    await walletCtx.wallet.stop();
  } catch (error) {
    console.error('\n❌ Error:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
