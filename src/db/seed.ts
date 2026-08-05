import type { SQLiteDatabase } from "expo-sqlite";

import { CategoryTypeValue } from "./enums";

/**
 * First-run data, mirroring the reference application: one default profile,
 * one default wallet belonging to it, and four starter categories.
 * Runs only when the database has no profiles — never on upgrade.
 */

type SeedCategory = {
  name: string;
  icon: string;
  type: number;
};

export const DEFAULT_CATEGORIES: SeedCategory[] = [
  { name: "House", icon: "home", type: CategoryTypeValue.expense },
  { name: "Transport", icon: "transport", type: CategoryTypeValue.expense },
  { name: "Food", icon: "food", type: CategoryTypeValue.expense },
  { name: "Salary", icon: "salary", type: CategoryTypeValue.income },
];

export const DEFAULT_PROFILE_NAME = "Default Profile";
export const DEFAULT_WALLET_NAME = "Default Wallet";

/**
 * Creates a profile together with the default wallet it cannot exist without.
 * Shared by first-run seeding and by "add profile" so both paths agree.
 */
export async function createProfileWithWallet(
  db: SQLiteDatabase,
  name: string,
  isDefault: boolean,
): Promise<number> {
  const profile = await db.runAsync(
    "INSERT INTO profiles (name, is_default) VALUES (?, ?)",
    [name, isDefault ? 1 : 0],
  );
  const profileId = profile.lastInsertRowId;

  await db.runAsync(
    `INSERT INTO wallets (name, icon, initial_amount, is_archived, is_default, is_predefined, sort_order, profile_id)
     VALUES (?, 'wallet', 0, 0, 1, 1, 0, ?)`,
    [DEFAULT_WALLET_NAME, profileId],
  );

  return profileId;
}

export async function seedIfEmpty(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM profiles",
  );
  if ((existing?.count ?? 0) > 0) return;

  await db.withTransactionAsync(async () => {
    await createProfileWithWallet(db, DEFAULT_PROFILE_NAME, true);

    for (const [index, category] of DEFAULT_CATEGORIES.entries()) {
      await db.runAsync(
        `INSERT OR IGNORE INTO categories (name, icon, category_type, record_count, is_archived, sort_order)
         VALUES (?, ?, ?, 0, 0, ?)`,
        [category.name, category.icon, category.type, index],
      );
    }
  });
}
