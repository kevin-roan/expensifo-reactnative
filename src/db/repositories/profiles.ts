import { execute, queryAll, queryFirst, queryValue, transaction } from "@/db/client";
import { invalidateWithCascade } from "@/db/events";
import type { ProfileRow } from "@/db/rows";
import { createProfileWithWallet } from "@/db/seed";

/**
 * Profiles are the top-level scope of the app: records, wallets and recurrent
 * patterns all carry a `profile_id`. Exactly one profile carries `is_default`,
 * and that is the one the app starts on.
 */
export type Profile = {
  id: number;
  name: string;
  isDefault: boolean;
  color: string | null;
};

/** Thrown when a delete is refused because the profile is the default one. */
export class DefaultProfileDeleteError extends Error {
  constructor() {
    super("The default profile cannot be deleted.");
    this.name = "DefaultProfileDeleteError";
  }
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    isDefault: row.is_default === 1,
    color: row.color ?? null,
  };
}

export function getAllProfiles(): Promise<Profile[]> {
  return queryAll<ProfileRow, Profile>(
    "SELECT id, name, is_default, color FROM profiles ORDER BY id",
    [],
    mapProfile,
  );
}

export function getProfileById(id: number): Promise<Profile | null> {
  return queryFirst<ProfileRow, Profile>(
    "SELECT id, name, is_default, color FROM profiles WHERE id = ?",
    [id],
    mapProfile,
  );
}

export function getDefaultProfile(): Promise<Profile | null> {
  return queryFirst<ProfileRow, Profile>(
    "SELECT id, name, is_default, color FROM profiles WHERE is_default = 1 LIMIT 1",
    [],
    mapProfile,
  );
}

export function countProfiles(): Promise<number> {
  return queryValue<number>("SELECT COUNT(*) AS count FROM profiles", [], 0);
}

/** True when the profile owns anything a delete would take with it. */
export async function profileHasData(id: number): Promise<boolean> {
  const count = await queryValue<number>(
    `SELECT (SELECT COUNT(*) FROM records WHERE profile_id = ?)
          + (SELECT COUNT(*) FROM recurrent_record_patterns WHERE profile_id = ?) AS count`,
    [id, id],
    0,
  );
  return count > 0;
}

/**
 * Creates a profile with the default wallet it cannot exist without — the same
 * pairing first-run seeding uses, so both paths produce identical profiles.
 */
export async function addProfile(name: string): Promise<number> {
  let profileId = 0;
  await transaction(async (db) => {
    profileId = await createProfileWithWallet(db, name.trim(), false);
  });
  invalidateWithCascade("profiles");
  return profileId;
}

export async function updateProfile(id: number, name: string): Promise<void> {
  await execute("UPDATE profiles SET name = ? WHERE id = ?", [name.trim(), id]);
  invalidateWithCascade("profiles");
}

/** Moves the "loaded on app start" flag, which only one profile may hold. */
export async function setDefaultProfile(id: number): Promise<void> {
  await transaction(async (db) => {
    await db.runAsync("UPDATE profiles SET is_default = 0", []);
    await db.runAsync("UPDATE profiles SET is_default = 1 WHERE id = ?", [id]);
  });
  invalidateWithCascade("profiles");
}

/**
 * Deletes the profile and everything scoped to it, in one transaction.
 * The default profile is refused: the app would have nothing to start on.
 */
export async function deleteProfileAndData(id: number): Promise<void> {
  const profile = await getProfileById(id);
  if (!profile) return;
  if (profile.isDefault) throw new DefaultProfileDeleteError();

  await transaction(async (db) => {
    await db.runAsync("DELETE FROM records WHERE profile_id = ?", [id]);
    await db.runAsync("DELETE FROM recurrent_record_patterns WHERE profile_id = ?", [id]);
    await db.runAsync("DELETE FROM wallets WHERE profile_id = ?", [id]);
    await db.runAsync("DELETE FROM profiles WHERE id = ?", [id]);
  });
  invalidateWithCascade("profiles");
}
