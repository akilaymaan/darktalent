import {
  createUnprovenDeployTx,
  submitCallTxAsync,
  submitTxAsync,
} from '@midnight-ntwrk/midnight-js-contracts';
import { ContractState, sampleSigningKey } from '@midnight-ntwrk/compact-runtime';
import {
  CompiledDarkTalentContract,
  ledger,
  pureCircuits,
} from './contract.js';
import {
  createInitialPrivateState,
  type DarkTalentPrivateState,
} from '@contracts/witnesses.js';
import type { ConnectedSession } from './midnight';
import { fromHex, pollForState } from './midnight';

const PRIVATE_STATE_ID = 'darkTalentPrivateState';
const SECRET_STORAGE_KEY = 'dark-talent-secrets';
export const CONTRACT_STORAGE_KEY = 'dark-talent-contract';
export const ZK_PATH = '/zk/dark-talent';

export type CredentialRegistryEntry = {
  credentialCommitment: string;
  salaryBand: number;
  performanceTier: number;
  workerCommitment: string;
};

export type RegistryState = {
  credentialCount: number;
  entries: CredentialRegistryEntry[];
};

function makeCompiledContract() {
  return CompiledDarkTalentContract as any;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getOrCreateSecrets(): DarkTalentPrivateState {
  const stored = localStorage.getItem(SECRET_STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored) as {
      workerSecret: number[];
      credentialBundle: number[];
    };
    return createInitialPrivateState(
      new Uint8Array(parsed.workerSecret),
      new Uint8Array(parsed.credentialBundle),
    );
  }
  const workerSecret = crypto.getRandomValues(new Uint8Array(32));
  const credentialBundle = crypto.getRandomValues(new Uint8Array(32));
  localStorage.setItem(
    SECRET_STORAGE_KEY,
    JSON.stringify({
      workerSecret: Array.from(workerSecret),
      credentialBundle: Array.from(credentialBundle),
    }),
  );
  return createInitialPrivateState(workerSecret, credentialBundle);
}

export function getCredentialCommitmentPreview(secrets: DarkTalentPrivateState): string {
  return bytesToHex(pureCircuits.credentialCommitment(secrets.credentialBundle));
}

export function getWorkerCommitmentPreview(secrets: DarkTalentPrivateState): string {
  return bytesToHex(pureCircuits.workerCommitment(secrets.workerSecret));
}

export async function deployContract(session: ConnectedSession): Promise<string> {
  const initialPrivateState = getOrCreateSecrets();
  const deployTxData = await (createUnprovenDeployTx as any)(
    {
      zkConfigProvider: session.providers.zkConfigProvider,
      walletProvider: session.providers.walletProvider,
    },
    {
      compiledContract: makeCompiledContract(),
      args: [],
      privateStateId: PRIVATE_STATE_ID,
      initialPrivateState,
      signingKey: sampleSigningKey(),
    },
  );
  const contractAddress = deployTxData.public.contractAddress;
  await (submitTxAsync as any)(session.providers, {
    unprovenTx: deployTxData.private.unprovenTx,
  });
  await session.providers.privateStateProvider.setContractAddress(contractAddress);
  await session.providers.privateStateProvider.set(PRIVATE_STATE_ID, initialPrivateState);
  await session.providers.privateStateProvider.setSigningKey(
    contractAddress,
    deployTxData.private.signingKey,
  );
  return contractAddress;
}

export async function registerCredential(
  session: ConnectedSession,
  contractAddress: string,
  salaryBand: number,
  performanceTier: number,
) {
  if (salaryBand < 1 || salaryBand > 10) {
    throw new Error('salaryBand must be 1-10');
  }
  if (performanceTier < 1 || performanceTier > 5) {
    throw new Error('performanceTier must be 1-5');
  }
  await (submitCallTxAsync as any)(session.providers, {
    compiledContract: makeCompiledContract(),
    contractAddress,
    circuitId: 'registerCredential',
    args: [BigInt(salaryBand), BigInt(performanceTier)],
    privateStateId: PRIVATE_STATE_ID,
  });
}

export async function proveOwnership(
  session: ConnectedSession,
  contractAddress: string,
  credentialCommitmentHex: string,
) {
  await (submitCallTxAsync as any)(session.providers, {
    compiledContract: makeCompiledContract(),
    contractAddress,
    circuitId: 'proveOwnership',
    args: [fromHex(credentialCommitmentHex)],
    privateStateId: PRIVATE_STATE_ID,
  });
}

export function decodeRegistryState(stateHex: string): RegistryState {
  const contractState = ContractState.deserialize(fromHex(stateHex));
  const l = ledger(contractState.data);
  const entries: CredentialRegistryEntry[] = [];

  for (const [key, entry] of l.credentials) {
    entries.push({
      credentialCommitment: bytesToHex(key),
      salaryBand: Number(entry.salaryBand),
      performanceTier: Number(entry.performanceTier),
      workerCommitment: bytesToHex(entry.workerCommitment),
    });
  }

  return {
    credentialCount: Number(l.nextCredentialId),
    entries,
  };
}

export async function queryLatestStateHex(
  queryUrl: string,
  contractAddress: string,
): Promise<string | null> {
  const res = await fetch(queryUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      query: `query LATEST_CONTRACT_STATE($address: HexEncoded!) {
        contractAction(address: $address) { state }
      }`,
      variables: { address: contractAddress },
    }),
  });
  if (!res.ok) throw new Error(`Indexer HTTP error: ${res.status}`);
  const payload = await res.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((e: { message: string }) => e.message).join('; '));
  }
  return payload.data?.contractAction?.state ?? null;
}

export async function fetchRegistryState(
  queryUrl: string,
  contractAddress: string,
  opts?: { wait?: boolean },
): Promise<RegistryState> {
  const hex = opts?.wait
    ? await pollForState(queryUrl, contractAddress)
    : await queryLatestStateHex(queryUrl, contractAddress);
  if (!hex) {
    return { credentialCount: 0, entries: [] };
  }
  return decodeRegistryState(hex);
}
