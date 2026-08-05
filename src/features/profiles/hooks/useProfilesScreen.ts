import { useCallback, useMemo, useState } from "react";

import { getAllProfiles, setDefaultProfile } from "@/db/repositories/profiles";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useActiveProfileId, useSessionStore } from "@/store/session";

/** One profile row. `active` (a check) and `default` (a subtitle) are distinct. */
export type ProfileRowModel = {
  id: number;
  name: string;
  initials: string;
  isDefault: boolean;
  isActive: boolean;
};

/** Up to two leading letters, so a monogram never overflows its tile. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters = words.slice(0, 2).map((word) => word.charAt(0));
  return letters.join("").toUpperCase();
}

/** The profiles list, the active/default markers, and the two writes behind them. */
export function useProfilesScreen() {
  const query = useDbQuery(() => getAllProfiles(), ["profiles"]);
  const activeProfileId = useActiveProfileId();
  const switchProfile = useSessionStore((state) => state.switchProfile);

  const [sheetProfileId, setSheetProfileId] = useState<number | null>(null);

  const profiles = useMemo<ProfileRowModel[]>(
    () =>
      (query.data ?? []).map((profile) => ({
        id: profile.id,
        name: profile.name,
        initials: initialsOf(profile.name),
        isDefault: profile.isDefault,
        isActive: profile.id === activeProfileId,
      })),
    [activeProfileId, query.data],
  );

  const sheetProfile = useMemo(
    () => profiles.find((profile) => profile.id === sheetProfileId) ?? null,
    [profiles, sheetProfileId],
  );

  /** Tapping a profile re-scopes the whole app, then returns where we came from. */
  const select = useCallback(
    async (id: number, onDone: () => void) => {
      await switchProfile(id);
      onDone();
    },
    [switchProfile],
  );

  const openDefaultSheet = useCallback((id: number) => setSheetProfileId(id), []);
  const closeDefaultSheet = useCallback(() => setSheetProfileId(null), []);

  const makeDefault = useCallback(async () => {
    if (sheetProfileId === null) return;
    await setDefaultProfile(sheetProfileId);
    setSheetProfileId(null);
  }, [sheetProfileId]);

  return {
    profiles,
    loading: query.loading,
    sheetProfile,
    select,
    openDefaultSheet,
    closeDefaultSheet,
    makeDefault,
  };
}
