import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export type Witnesses<PS> = {
  workerSecret(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  credentialBundle(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
}

export type ImpureCircuits<PS> = {
  registerCredential(context: __compactRuntime.CircuitContext<PS>,
                     salaryBand_0: bigint,
                     performanceTier_0: bigint): __compactRuntime.CircuitResults<PS, []>;
  proveOwnership(context: __compactRuntime.CircuitContext<PS>,
                 targetCredentialCommitment_0: Uint8Array): __compactRuntime.CircuitResults<PS, []>;
}

export type ProvableCircuits<PS> = {
  registerCredential(context: __compactRuntime.CircuitContext<PS>,
                     salaryBand_0: bigint,
                     performanceTier_0: bigint): __compactRuntime.CircuitResults<PS, []>;
  proveOwnership(context: __compactRuntime.CircuitContext<PS>,
                 targetCredentialCommitment_0: Uint8Array): __compactRuntime.CircuitResults<PS, []>;
}

export type PureCircuits = {
  workerCommitment(sk_0: Uint8Array): Uint8Array;
  credentialCommitment(bundle_0: Uint8Array): Uint8Array;
}

export type Circuits<PS> = {
  workerCommitment(context: __compactRuntime.CircuitContext<PS>,
                   sk_0: Uint8Array): __compactRuntime.CircuitResults<PS, Uint8Array>;
  credentialCommitment(context: __compactRuntime.CircuitContext<PS>,
                       bundle_0: Uint8Array): __compactRuntime.CircuitResults<PS, Uint8Array>;
  registerCredential(context: __compactRuntime.CircuitContext<PS>,
                     salaryBand_0: bigint,
                     performanceTier_0: bigint): __compactRuntime.CircuitResults<PS, []>;
  proveOwnership(context: __compactRuntime.CircuitContext<PS>,
                 targetCredentialCommitment_0: Uint8Array): __compactRuntime.CircuitResults<PS, []>;
}

export type Ledger = {
  credentials: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): { salaryBand: bigint,
                                 performanceTier: bigint,
                                 workerCommitment: Uint8Array
                               };
    [Symbol.iterator](): Iterator<[Uint8Array, { salaryBand: bigint, performanceTier: bigint, workerCommitment: Uint8Array }]>
  };
  readonly nextCredentialId: bigint;
}

export type ContractReferenceLocations = any;

export declare const contractReferenceLocations : ContractReferenceLocations;

export declare class Contract<PS = any, W extends Witnesses<PS> = Witnesses<PS>> {
  witnesses: W;
  circuits: Circuits<PS>;
  impureCircuits: ImpureCircuits<PS>;
  provableCircuits: ProvableCircuits<PS>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<PS>): __compactRuntime.ConstructorResult<PS>;
}

export declare function ledger(state: __compactRuntime.StateValue | __compactRuntime.ChargedState): Ledger;
export declare const pureCircuits: PureCircuits;
