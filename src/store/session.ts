import { create } from "zustand";

import { invalidateWithCascade } from "@/db/events";
import { getPreference, setPreference } from "@/db/repositories/preferences";
import { getDefaultProfile, getProfileById } from "@/db/repositories/profiles";

const ACTIVE_PROFILE_KEY = "activeProfileId";

export type SessionState = {
  /** The profile every profile-scoped query filters by. */
  activeProfileId: number | null;
  activeProfileName: string | null;
  /** False until `initialise` has resolved; screens wait on it. */
  ready: boolean;
  initialise: () => Promise<void>;
  switchProfile: (id: number) => Promise<void>;
  refresh: () => Promise<void>;
};

async function readStoredProfileId(): Promise<number | null> {
  const stored = await getPreference(ACTIVE_PROFILE_KEY);
  if (stored === null || stored === undefined || stored === "") return null;
  const parsed = Number(stored);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Resolves the profile a cold start runs on.
 *
 * This deliberately mirrors the reference application: the profile flagged
 * `is_default` always wins, so a launch RESETS to it regardless of which
 * profile was last switched to. The persisted preference is only a fallback
 * for a database where no profile carries the flag.
 */
async function resolveStartupProfileId(): Promise<number | null> {
  const defaultProfile = await getDefaultProfile();
  if (defaultProfile) return defaultProfile.id;
  return readStoredProfileId();
}

export const useSessionStore = create<SessionState>((set, get) => ({
  activeProfileId: null,
  activeProfileName: null,
  ready: false,

  initialise: async () => {
    const id = await resolveStartupProfileId();
    const profile = id === null ? null : await getProfileById(id);
    set({
      activeProfileId: profile ? profile.id : null,
      activeProfileName: profile ? profile.name : null,
      ready: true,
    });
  },

  switchProfile: async (id: number) => {
    const profile = await getProfileById(id);
    if (!profile) return;
    await setPreference(ACTIVE_PROFILE_KEY, String(profile.id));
    set({ activeProfileId: profile.id, activeProfileName: profile.name });
    // Everything on screen is scoped to a profile — make it all refetch.
    invalidateWithCascade("profiles");
  },

  /** Re-reads the active profile after a rename or a delete. */
  refresh: async () => {
    const current = get().activeProfileId;
    const profile = current === null ? null : await getProfileById(current);
    if (profile) {
      set({ activeProfileId: profile.id, activeProfileName: profile.name });
      return;
    }
    const fallback = await getDefaultProfile();
    set({
      activeProfileId: fallback ? fallback.id : null,
      activeProfileName: fallback ? fallback.name : null,
    });
  },
}));

/** The id nearly every query needs. Null until `initialise` has run. */
export const useActiveProfileId = (): number | null =>
  useSessionStore((state) => state.activeProfileId);
