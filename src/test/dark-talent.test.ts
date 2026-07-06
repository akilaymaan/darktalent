import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { WebSocket } from 'ws';
import { setNetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import {
  deployContract,
  submitCallTx,
} from '@midnight-ntwrk/midnight-js-contracts';
import type { ContractAddress } from '@midnight-ntwrk/compact-runtime';
import pino from 'pino';

import { getConfig } from '../config.js';
import {
  MidnightWalletProvider,
  GENESIS_WALLET_SEED,
  syncWallet,
} from '../wallet.js';
import { buildProviders, type DarkTalentProviders } from '../providers.js';
import {
  CompiledDarkTalentContract,
  ledger,
  pureCircuits,
  zkConfigPath,
} from '../../contracts/index.js';
import { createInitialPrivateState } from '../../contracts/witnesses.js';
import type { EnvironmentConfiguration } from '@midnight-ntwrk/testkit-js';

// @ts-expect-error WebSocket global assignment for apollo
globalThis.WebSocket = WebSocket;

const ALICE_SEED = GENESIS_WALLET_SEED;
const ALICE_PRIVATE_STATE_ID = 'AliceDarkTalentState';

const WORKER_SECRET = new Uint8Array(32).fill(0x01);
const CREDENTIAL_BUNDLE = new Uint8Array(32).fill(0x02);
const SALARY_BAND = 7;
const PERFORMANCE_TIER = 4;

const logger = pino({
  level: process.env['LOG_LEVEL'] ?? 'info',
  transport: { target: 'pino-pretty' },
});

describe('Dark Talent Contract', () => {
  let aliceWallet: MidnightWalletProvider;
  let aliceProviders: DarkTalentProviders;
  let contractAddress: ContractAddress;
  let expectedCredentialCommitment: Uint8Array;

  const config = getConfig();

  async function queryLedger(providers: DarkTalentProviders) {
    const state =
      await providers.publicDataProvider.queryContractState(contractAddress);
    expect(state).not.toBeNull();
    return ledger(state!.data);
  }

  beforeAll(async () => {
    setNetworkId(config.networkId);

    expectedCredentialCommitment = pureCircuits.credentialCommitment(
      CREDENTIAL_BUNDLE,
    );

    const envConfig: EnvironmentConfiguration = {
      walletNetworkId: config.networkId,
      networkId: config.networkId,
      indexer: config.indexer,
      indexerWS: config.indexerWS,
      node: config.node,
      nodeWS: config.nodeWS,
      faucet: config.faucet,
      proofServer: config.proofServer,
    };

    aliceWallet = await MidnightWalletProvider.build(
      logger,
      envConfig,
      ALICE_SEED,
    );
    await aliceWallet.start();
    await syncWallet(logger, aliceWallet.wallet, 600_000);

    aliceProviders = buildProviders(aliceWallet, zkConfigPath, config);
    logger.info('Providers initialized. Ready to test!');
  });

  afterAll(async () => {
    if (aliceWallet) {
      logger.info('Stopping Alice wallet...');
      await aliceWallet.stop();
    }
  });

  it('deploys the contract', async () => {
    const deployed: any = await (deployContract as any)(aliceProviders, {
      compiledContract: CompiledDarkTalentContract,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      initialPrivateState: createInitialPrivateState(
        WORKER_SECRET,
        CREDENTIAL_BUNDLE,
      ),
      args: [],
    });

    contractAddress = deployed.deployTxData.public.contractAddress;
    logger.info(`Contract deployed at: ${contractAddress}`);
    expect(contractAddress).toBeDefined();
    expect(contractAddress.length).toBeGreaterThan(0);

    const state = await queryLedger(aliceProviders);
    expect(state.nextCredentialId).toEqual(0n);
  });

  it('registers a credential with disclosed bands only', async () => {
    await (submitCallTx as any)(aliceProviders, {
      compiledContract: CompiledDarkTalentContract,
      contractAddress,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      circuitId: 'registerCredential',
      args: [BigInt(SALARY_BAND), BigInt(PERFORMANCE_TIER)],
    });

    const state = await queryLedger(aliceProviders);
    expect(state.nextCredentialId).toEqual(1n);
    expect(state.credentials.member(expectedCredentialCommitment)).toBe(true);

    const entry = state.credentials.lookup(expectedCredentialCommitment);
    expect(entry.salaryBand).toEqual(BigInt(SALARY_BAND));
    expect(entry.performanceTier).toEqual(BigInt(PERFORMANCE_TIER));
    expect(entry.workerCommitment).toEqual(
      pureCircuits.workerCommitment(WORKER_SECRET),
    );
  });

  it('proves worker ownership without revealing secrets', async () => {
    await (submitCallTx as any)(aliceProviders, {
      compiledContract: CompiledDarkTalentContract,
      contractAddress,
      privateStateId: ALICE_PRIVATE_STATE_ID,
      circuitId: 'proveOwnership',
      args: [expectedCredentialCommitment],
    });

    const state = await queryLedger(aliceProviders);
    expect(state.credentials.member(expectedCredentialCommitment)).toBe(true);
    expect(state.nextCredentialId).toEqual(1n);
  });
});
