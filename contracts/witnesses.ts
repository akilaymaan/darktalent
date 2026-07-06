import type { WitnessContext } from '@midnight-ntwrk/compact-runtime';

export type DarkTalentPrivateState = {
  workerSecret: Uint8Array;
  credentialBundle: Uint8Array;
};

export const witnesses = {
  workerSecret: (context: WitnessContext<DarkTalentPrivateState>) =>
    [context.privateState, context.privateState.workerSecret] as const,
  credentialBundle: (context: WitnessContext<DarkTalentPrivateState>) =>
    [context.privateState, context.privateState.credentialBundle] as const,
};

export function createInitialPrivateState(
  workerSecret: Uint8Array,
  credentialBundle: Uint8Array,
): DarkTalentPrivateState {
  return { workerSecret, credentialBundle };
}
