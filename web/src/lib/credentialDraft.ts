const DRAFT_KEY = 'dark-talent-credential-draft-v1';

export function loadCredentialDraft(): { band: number | null; tier: number | null } {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return { band: null, tier: null };
    const parsed = JSON.parse(raw) as { band?: number; tier?: number };
    return {
      band: typeof parsed.band === 'number' ? parsed.band : null,
      tier: typeof parsed.tier === 'number' ? parsed.tier : null,
    };
  } catch {
    return { band: null, tier: null };
  }
}

export function saveCredentialDraft(band: number, tier: number): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify({ band, tier }));
}
