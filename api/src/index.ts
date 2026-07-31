/**
 * Shared Dark Talent contract API — browser (1AM / Lace) and CLI.
 */
import { deployContract, findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { setNetworkId, type NetworkId } from '@midnight-ntwrk/midnight-js-network-id';
import {
  ContractState,
  fromHex,
  type ContractAddress,
} from '@midnight-ntwrk/compact-runtime';

import {
  CompiledDarkTalentContract,
  ledger,
  pureCircuits,
} from '../../contracts/compiled.js';
import {
  createInitialPrivateState,
  type DarkTalentPrivateState,
} from '../../contracts/witnesses.js';
import {
  darkTalentPrivateStateKey,
  type CredentialRegistryEntry,
  type DarkTalentProviders,
  type DeployedDarkTalentContract,
  type RegistryState,
} from './common-types.js';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export class DarkTalentAPI {
  readonly contractAddress: ContractAddress;

  private constructor(
    private readonly deployedContract: DeployedDarkTalentContract,
    private readonly providers: DarkTalentProviders,
  ) {
    this.contractAddress = deployedContract.deployTxData.public.contractAddress;
    providers.privateStateProvider.setContractAddress(this.contractAddress);
  }

  async registerCredential(salaryBand: number, performanceTier: number): Promise<void> {
    if (salaryBand < 1 || salaryBand > 10) {
      throw new Error('salaryBand must be 1-10');
    }
    if (performanceTier < 1 || performanceTier > 5) {
      throw new Error('performanceTier must be 1-5');
    }
    await (this.deployedContract as any).callTx.registerCredential(
      BigInt(salaryBand),
      BigInt(performanceTier),
    );
  }

  async proveOwnership(credentialCommitmentHex: string): Promise<void> {
    const h = credentialCommitmentHex.trim().toLowerCase().replace(/^0x/, '');
    if (!/^[0-9a-f]{64}$/.test(h)) {
      throw new Error('Credential commitment must be 64 hex characters.');
    }
    await (this.deployedContract as any).callTx.proveOwnership(fromHex(h));
  }

  static decodeRegistryState(stateHex: string, networkId?: NetworkId): RegistryState {
    if (networkId !== undefined) {
      setNetworkId(networkId);
    }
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

  static async fetchRegistryState(
    queryUrl: string,
    contractAddress: string,
    networkId?: NetworkId,
  ): Promise<RegistryState> {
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
    const hex = payload.data?.contractAction?.state ?? null;
    if (!hex) return { credentialCount: 0, entries: [] };
    return DarkTalentAPI.decodeRegistryState(hex, networkId);
  }

  static commitmentPreviews(privateState: DarkTalentPrivateState) {
    return {
      credential: bytesToHex(pureCircuits.credentialCommitment(privateState.credentialBundle)),
      worker: bytesToHex(pureCircuits.workerCommitment(privateState.workerSecret)),
    };
  }

  static async deploy(
    providers: DarkTalentProviders,
    privateState: DarkTalentPrivateState,
  ): Promise<DarkTalentAPI> {
    const deployedContract = await (deployContract as any)(providers, {
      compiledContract: CompiledDarkTalentContract,
      privateStateId: darkTalentPrivateStateKey,
      initialPrivateState: privateState,
      args: [],
    });
    return new DarkTalentAPI(deployedContract, providers);
  }

  static async join(
    providers: DarkTalentProviders,
    contractAddress: ContractAddress,
    privateState: DarkTalentPrivateState,
    compiledContract: typeof CompiledDarkTalentContract = CompiledDarkTalentContract,
  ): Promise<DarkTalentAPI> {
    const deployedContract = await findDeployedContract(providers as any, {
      contractAddress,
      compiledContract,
      privateStateId: darkTalentPrivateStateKey,
      initialPrivateState: privateState,
    });
    return new DarkTalentAPI(deployedContract, providers);
  }
}

export * from './common-types.js';
