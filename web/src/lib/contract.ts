import { CompiledContract } from '@midnight-ntwrk/compact-js';
import { witnesses } from '@contracts/witnesses.js';

export {
  Contract,
  ledger,
  pureCircuits,
} from '@contracts/managed/dark-talent/contract/index.js';
import { Contract } from '@contracts/managed/dark-talent/contract/index.js';

export const ZK_ASSET_PATH = '/zk/dark-talent';

export const CompiledDarkTalentContract = CompiledContract.make(
  'DarkTalentContract',
  Contract,
).pipe(
  CompiledContract.withWitnesses(witnesses),
  CompiledContract.withCompiledFileAssets(ZK_ASSET_PATH),
);
