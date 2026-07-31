/** Shared across deploy, CLI, tests, and browser — must stay in sync. */
export const darkTalentPrivateStateKey = 'darkTalentPrivateState' as const;
export type DarkTalentPrivateStateId = typeof darkTalentPrivateStateKey;
