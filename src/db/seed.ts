import type { SQLiteDatabase } from "expo-sqlite";

import { CategoryTypeValue } from "./enums";

/**
 * First-run data: the four starter categories. Runs only when the database has
 * no categories — never on upgrade.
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

export async function seedIfEmpty(db: SQLiteDatabase): Promise<void> {
  const existing = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM categories",
  );
  if ((existing?.count ?? 0) > 0) return;

  await db.withTransactionAsync(async () => {
    for (const [index, category] of DEFAULT_CATEGORIES.entries()) {
      await db.runAsync(
        `INSERT OR IGNORE INTO categories (name, icon, category_type, record_count, is_archived, sort_order)
         VALUES (?, ?, ?, 0, 0, ?)`,
        [category.name, category.icon, category.type, index],
      );
    }
  });
}
