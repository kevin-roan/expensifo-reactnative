import { useCallback, useState } from "react";
import { Alert } from "react-native";

import {
  addProfile,
  DefaultProfileDeleteError,
  getProfileById,
  updateProfile,
  deleteProfileAndData,
} from "@/db/repositories/profiles";
import { useDbQuery } from "@/hooks/useDbQuery";
import { useSessionStore } from "@/store/session";

/**
 * The create / edit profile form. Creating goes through `addProfile`, which
 * also gives the new profile the default wallet it cannot exist without.
 */
export function useEditProfileScreen(profileIdParam: string | undefined, onDone: () => void) {
  const profileId = profileIdParam === undefined ? null : Number(profileIdParam);
  const isEditing = profileId !== null && Number.isFinite(profileId);

  const query = useDbQuery(
    () => (isEditing ? getProfileById(profileId) : Promise.resolve(null)),
    ["profiles"],
    [profileId],
  );
  const profile = query.data ?? null;

  const refreshSession = useSessionStore((state) => state.refresh);

  const [name, setName] = useState("");
  const [seeded, setSeeded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Seeded once, when the profile loads: a later refetch must not overwrite
  // the name being typed.
  if (!seeded && profile !== null) {
    setSeeded(true);
    setName(profile.name);
  }

  const changeName = useCallback((next: string) => {
    setName(next);
    setError(null);
  }, []);

  const save = useCallback(async () => {
    const trimmed = name.trim();
    if (trimmed.length === 0) {
      setError("Please enter a profile name.");
      return;
    }

    setSaving(true);
    try {
      if (isEditing && profile) {
        await updateProfile(profile.id, trimmed);
      } else {
        await addProfile(trimmed);
      }
      await refreshSession();
      onDone();
    } finally {
      setSaving(false);
    }
  }, [isEditing, name, onDone, profile, refreshSession]);

  const runDelete = useCallback(async () => {
    if (!profile) return;
    try {
      await deleteProfileAndData(profile.id);
      await refreshSession();
      onDone();
    } catch (cause) {
      Alert.alert(
        "Cannot delete",
        cause instanceof DefaultProfileDeleteError
          ? cause.message
          : "The profile could not be deleted.",
      );
    }
  }, [onDone, profile, refreshSession]);

  const confirmDelete = useCallback(() => {
    if (!profile) return;
    Alert.alert(
      "Delete profile",
      `Delete "${profile.name}" and all its records, wallets and recurrent patterns?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void runDelete();
          },
        },
      ],
    );
  }, [profile, runDelete]);

  return {
    isEditing,
    /** Delete is refused for the default profile, so it is not even offered. */
    canDelete: isEditing && profile !== null && !profile.isDefault,
    name,
    error,
    saving,
    loading: query.loading,
    changeName,
    save,
    confirmDelete,
  };
}
