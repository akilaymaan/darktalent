import { WebSocket } from 'ws';
import { setNetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import { deployContract } from '@midnight-ntwrk/midnight-js-contracts';
import pino from 'pino';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { getConfig } from './config.js';
import { ensureDust } from './dust.js';
import { createProviders } from './providers.js';
import {
  createWallet,
  resolveDeploySeed,
  waitForSyncedWallet,
} from './wallet.js';
import { CompiledDarkTalentContract, zkConfigPath } from '../contracts/index.js';
import { darkTalentPrivateStateKey } from '../contracts/constants.js';
import { createInitialPrivateState } from '../contracts/witnesses.js';

// @ts-expect-error WebSocket global assignment for apollo
globalThis.WebSocket = WebSocket;

const logger = pino({
  level: process.env['LOG_LEVEL'] ?? 'info',
  transport: { target: 'pino-pretty' },
});

const WORKER_SECRET = new Uint8Array(32).fill(0x0a);
const CREDENTIAL_BUNDLE = new Uint8Array(32).fill(0x0b);

async function main() {
  const config = getConfig();
  if (config.networkId !== 'preprod') {
    throw new Error('deploy:preprod requires MIDNIGHT_NETWORK=preprod');
  }

  const seed = resolveDeploySeed(config.networkId);
  setNetworkId(config.networkId);

  logger.info(`Deploying on ${config.networkId}`);
  logger.info('Ensure proof server is running at http://127.0.0.1:6300');

  const walletCtx = await createWallet(config, seed);
  await waitForSyncedWallet(walletCtx.wallet, 600_000);
  await ensureDust(walletCtx);

  const providers = createProviders(walletCtx, zkConfigPath, config, 'deploy');

  const deployed: any = await (deployContract as any)(providers, {
    compiledContract: CompiledDarkTalentContract,
    privateStateId: darkTalentPrivateStateKey,
    initialPrivateState: createInitialPrivateState(
      WORKER_SECRET,
      CREDENTIAL_BUNDLE,
    ),
    args: [],
  });

  const contractAddress = deployed.deployTxData.public.contractAddress;
  logger.info(`Contract deployed at: ${contractAddress}`);

  const outPath = resolve(process.cwd(), 'deployment.json');
  writeFileSync(
    outPath,
    JSON.stringify(
      {
        network: config.networkId,
        contractAddress,
        deployedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
  logger.info(`Wrote ${outPath}`);

  await walletCtx.wallet.stop();
}

main().catch((err) => {
  logger.error(err);
  process.exit(1);
});
