import { type FoundContract } from '@midnight-ntwrk/midnight-js-contracts';
import { type MidnightProviders } from '@midnight-ntwrk/midnight-js-types';
import { darkTalentPrivateStateKey } from '../../contracts/constants.js';
import type { DarkTalentPrivateState } from '../../contracts/witnesses.js';

export { darkTalentPrivateStateKey };

export type DarkTalentCircuitKeys = 'registerCredential' | 'proveOwnership';
export type DarkTalentProviders = MidnightProviders<
  DarkTalentCircuitKeys,
  typeof darkTalentPrivateStateKey,
  DarkTalentPrivateState
>;
export type DeployedDarkTalentContract = FoundContract<any>;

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
