/**
 * Local shadow standing — retention without leaking identity on-chain.
 * Wallet link stays private; this is browser-local reputation.
 */

export type TalentRankId = 'ghost' | 'contender' | 'verified' | 'shortlist';

export type AchievementId =
  | 'first_steps'
  | 'credential_published'
  | 'ownership_proven'
  | 'market_watcher'
  | 'quiet_search'
  | 'streak_3'
  | 'streak_7'
  | 'returned_talent';

export type HistoryEvent = {
  id: string;
  at: number;
  kind:
    | 'onboarded'
    | 'connected'
    | 'register'
    | 'prove'
    | 'visit_market'
    | 'visit_matches'
    | 'achievement';
  label: string;
  detail?: string;
};

export type ProgressState = {
  displayName: string;
  onboarded: boolean;
  xp: number;
  streak: number;
  lastVisitDay: string | null;
  credentialsPublished: number;
  ownershipProofs: number;
  marketVisits: number;
  matchVisits: number;
  quietSearchDays: number;
  lastMatchVisitDay: string | null;
  achievements: AchievementId[];
  history: HistoryEvent[];
  compactMode: boolean;
  showAdvanced: boolean;
};

const STORAGE_KEY = 'dark-talent-progress-v2';

export const RANKS: {
  id: TalentRankId;
  label: string;
  minXp: number;
  blurb: string;
}[] = [
  { id: 'ghost', label: 'Ghost', minXp: 0, blurb: 'Watching from the shadows. No credential yet.' },
  { id: 'contender', label: 'Contender', minXp: 40, blurb: 'Signal on the board. Quiet ambition.' },
  { id: 'verified', label: 'Verified', minXp: 110, blurb: 'Ownership proven. Trusted presence.' },
  { id: 'shortlist', label: 'Shortlist', minXp: 200, blurb: 'Habitual return. Ready for the quiet search.' },
];

export const ACHIEVEMENTS: {
  id: AchievementId;
  title: string;
  blurb: string;
  xp: number;
}[] = [
  { id: 'first_steps', title: 'First shadow', blurb: 'Finished orientation.', xp: 15 },
  {
    id: 'credential_published',
    title: 'Credential published',
    blurb: 'Published your first band and tier.',
    xp: 40,
  },
  {
    id: 'ownership_proven',
    title: 'It’s yours',
    blurb: 'Proved ownership without naming yourself.',
    xp: 35,
  },
  {
    id: 'market_watcher',
    title: 'Market watcher',
    blurb: 'Checked the credential board three times.',
    xp: 20,
  },
  {
    id: 'quiet_search',
    title: 'Quiet search',
    blurb: 'Browsed matches three days in a row.',
    xp: 30,
  },
  { id: 'streak_3', title: 'Three-day cadence', blurb: 'Returned three days in a row.', xp: 25 },
  { id: 'streak_7', title: 'Week in shadow', blurb: 'Seven-day return streak.', xp: 50 },
  {
    id: 'returned_talent',
    title: 'Returned talent',
    blurb: 'Came back after publishing a credential.',
    xp: 15,
  },
];

const defaultState = (): ProgressState => ({
  displayName: 'Anonymous talent',
  onboarded: false,
  xp: 0,
  streak: 0,
  lastVisitDay: null,
  credentialsPublished: 0,
  ownershipProofs: 0,
  marketVisits: 0,
  matchVisits: 0,
  quietSearchDays: 0,
  lastMatchVisitDay: null,
  achievements: [],
  history: [],
  compactMode: false,
  showAdvanced: false,
});

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function dayDiff(a: string, b: string): number {
  const ms = Date.parse(b) - Date.parse(a);
  return Math.round(ms / 86_400_000);
}

/** Migrate v1 local progress if present. */
function migrateV1(raw: string): ProgressState | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = defaultState();
    return {
      ...base,
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : base.displayName,
      onboarded: Boolean(parsed.onboarded),
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastVisitDay: typeof parsed.lastVisitDay === 'string' ? parsed.lastVisitDay : null,
      credentialsPublished:
        typeof parsed.passportsPublished === 'number'
          ? parsed.passportsPublished
          : typeof parsed.credentialsPublished === 'number'
            ? parsed.credentialsPublished
            : 0,
      ownershipProofs: typeof parsed.ownershipProofs === 'number' ? parsed.ownershipProofs : 0,
      marketVisits:
        typeof parsed.boardVisits === 'number'
          ? parsed.boardVisits
          : typeof parsed.marketVisits === 'number'
            ? parsed.marketVisits
            : 0,
      compactMode: Boolean(parsed.compactMode),
      showAdvanced: Boolean(parsed.showAdvanced),
      achievements: Array.isArray(parsed.achievements)
        ? (parsed.achievements as string[])
            .map((id) => {
              if (id === 'passport_published') return 'credential_published';
              if (id === 'board_watcher') return 'market_watcher';
              return id;
            })
            .filter((id): id is AchievementId =>
              ACHIEVEMENTS.some((a) => a.id === id),
            )
        : [],
      history: [],
    };
  } catch {
    return null;
  }
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      return { ...defaultState(), ...parsed, history: parsed.history?.slice(0, 40) ?? [] };
    }
    const legacy = localStorage.getItem('dark-talent-progress-v1');
    if (legacy) {
      const migrated = migrateV1(legacy);
      if (migrated) {
        saveProgress(migrated);
        return migrated;
      }
    }
    return defaultState();
  } catch {
    return defaultState();
  }
}

export function saveProgress(state: ProgressState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function rankForXp(xp: number) {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.minXp) current = rank;
  }
  const idx = RANKS.findIndex((r) => r.id === current.id);
  const next = RANKS[idx + 1] ?? null;
  const span = next ? next.minXp - current.minXp : 1;
  const into = next ? xp - current.minXp : span;
  const progress = next ? Math.min(1, into / span) : 1;
  return { current, next, progress };
}

function pushHistory(
  state: ProgressState,
  kind: HistoryEvent['kind'],
  label: string,
  detail?: string,
): ProgressState {
  const event: HistoryEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: Date.now(),
    kind,
    label,
    detail,
  };
  return { ...state, history: [event, ...state.history].slice(0, 40) };
}

function unlock(state: ProgressState, id: AchievementId): ProgressState {
  if (state.achievements.includes(id)) return state;
  const meta = ACHIEVEMENTS.find((a) => a.id === id);
  if (!meta) return state;
  let next = {
    ...state,
    achievements: [...state.achievements, id],
    xp: state.xp + meta.xp,
  };
  next = pushHistory(next, 'achievement', meta.title, meta.blurb);
  return next;
}

/** Call on app mount — maintains daily streak. */
export function recordVisit(state: ProgressState): ProgressState {
  const today = todayKey();
  if (state.lastVisitDay === today) return state;

  let streak = 1;
  if (state.lastVisitDay) {
    const diff = dayDiff(state.lastVisitDay, today);
    streak = diff === 1 ? state.streak + 1 : 1;
  }

  let next: ProgressState = {
    ...state,
    streak,
    lastVisitDay: today,
    xp: state.xp + 2,
  };
  next = pushHistory(next, 'visit_market', 'Returned to Dark Talent', `Day streak: ${streak}`);

  if (streak >= 3) next = unlock(next, 'streak_3');
  if (streak >= 7) next = unlock(next, 'streak_7');
  if (state.credentialsPublished > 0) next = unlock(next, 'returned_talent');

  return next;
}

export function completeOnboarding(state: ProgressState, displayName: string): ProgressState {
  let next: ProgressState = {
    ...state,
    displayName: displayName.trim() || state.displayName,
    onboarded: true,
    xp: state.xp + 10,
  };
  next = pushHistory(next, 'onboarded', 'Orientation complete', next.displayName);
  next = unlock(next, 'first_steps');
  return next;
}

export function recordConnect(state: ProgressState): ProgressState {
  let next = { ...state, xp: state.xp + 8 };
  next = pushHistory(next, 'connected', 'Session linked', 'Wallet connected');
  return next;
}

export function recordRegister(state: ProgressState, bandLabel: string): ProgressState {
  let next: ProgressState = {
    ...state,
    credentialsPublished: state.credentialsPublished + 1,
    xp: state.xp + 30,
  };
  next = pushHistory(next, 'register', `Published ${bandLabel}`, 'Credential on the public market');
  next = unlock(next, 'credential_published');
  return next;
}

export function recordProve(state: ProgressState): ProgressState {
  let next: ProgressState = {
    ...state,
    ownershipProofs: state.ownershipProofs + 1,
    xp: state.xp + 25,
  };
  next = pushHistory(next, 'prove', 'Proven yours', 'Ownership shown privately');
  next = unlock(next, 'ownership_proven');
  return next;
}

export function recordMarketVisit(state: ProgressState): ProgressState {
  const marketVisits = state.marketVisits + 1;
  let next: ProgressState = {
    ...state,
    marketVisits,
    xp: state.xp + (marketVisits <= 3 ? 3 : 0),
  };
  if (marketVisits === 1) {
    next = pushHistory(next, 'visit_market', 'Opened the credential market');
  }
  if (marketVisits >= 3) next = unlock(next, 'market_watcher');
  return next;
}

/** Quiet search streak — visit matches on consecutive days. */
export function recordMatchVisit(state: ProgressState): ProgressState {
  const today = todayKey();
  let quietSearchDays = state.quietSearchDays;
  if (state.lastMatchVisitDay !== today) {
    if (state.lastMatchVisitDay && dayDiff(state.lastMatchVisitDay, today) === 1) {
      quietSearchDays += 1;
    } else {
      quietSearchDays = 1;
    }
  }

  let next: ProgressState = {
    ...state,
    matchVisits: state.matchVisits + 1,
    quietSearchDays,
    lastMatchVisitDay: today,
    xp: state.xp + (state.matchVisits === 0 ? 4 : 0),
  };

  if (state.matchVisits === 0) {
    next = pushHistory(next, 'visit_matches', 'Started quiet search', 'Browsed role matches');
  }
  if (quietSearchDays >= 3) next = unlock(next, 'quiet_search');
  return next;
}

export function updateSettings(
  state: ProgressState,
  patch: Partial<Pick<ProgressState, 'displayName' | 'compactMode' | 'showAdvanced'>>,
): ProgressState {
  return { ...state, ...patch };
}

export function resetProgress(): ProgressState {
  const fresh = defaultState();
  saveProgress(fresh);
  return fresh;
}
