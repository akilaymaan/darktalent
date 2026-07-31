import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { CompiledContract } from '@midnight-ntwrk/midnight-js-protocol/compact-js';
import { witnesses } from './witnesses.js';
import { Contract } from './managed/dark-talent/contract/index.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
export const zkConfigPath = path.resolve(currentDir, 'managed', 'dark-talent');

/** Node CLI / deploy — absolute asset path for NodeZkConfigProvider. */
export const CompiledDarkTalentContract = CompiledContract.make(
  'DarkTalentContract',
  Contract,
).pipe(
  CompiledContract.withWitnesses(witnesses),
  CompiledContract.withCompiledFileAssets(zkConfigPath),
);

export {
  Contract,
  ledger,
  pureCircuits,
  type Ledger,
  type ImpureCircuits,
  type PureCircuits,
} from './managed/dark-talent/contract/index.js';
export { darkTalentPrivateStateKey } from './constants.js';
export { witnesses, createInitialPrivateState, type DarkTalentPrivateState } from './witnesses.js';
