import type { SQLiteDatabase } from "expo-sqlite";

import { CategoryTypeValue } from "./enums";

/**
 * Development sample data: a full month of records for September 2026.
 *
 * Runs only under `__DEV__`, and only when `records` is empty, so it can never
 * touch a real database or double up on a second launch. Delete-all-data
 * clears the table, which makes the next launch re-seed — that is intentional:
 * it is how a developer gets the sample month back.
 *
 * Dates are built with calendar fields in the device's zone
 * (`new Date(y, m, d, h, min)`), never by adding milliseconds, so no entry can
 * drift across a DST boundary onto the wrong day.
 */

type SeedCategory = { name: string; icon: string; type: number };

/** `[day, hour, minute, amount, title, category, tags]` — amounts unsigned. */
type SeedRecord = readonly [number, number, number, number, string, string, string[]];

const YEAR = 2026;
/** September, zero-based as `Date` wants it. */
const MONTH = 8;

const CATEGORIES: SeedCategory[] = [
  { name: "House", icon: "home", type: CategoryTypeValue.expense },
  { name: "Groceries", icon: "groceries", type: CategoryTypeValue.expense },
  { name: "Food", icon: "food", type: CategoryTypeValue.expense },
  { name: "Coffee", icon: "coffee", type: CategoryTypeValue.expense },
  { name: "Transport", icon: "transport", type: CategoryTypeValue.expense },
  { name: "Fuel", icon: "fuel", type: CategoryTypeValue.expense },
  { name: "Bills", icon: "bills", type: CategoryTypeValue.expense },
  { name: "Shopping", icon: "shopping", type: CategoryTypeValue.expense },
  { name: "Health", icon: "health", type: CategoryTypeValue.expense },
  { name: "Entertainment", icon: "entertainment", type: CategoryTypeValue.expense },
  { name: "Subscription", icon: "subscription", type: CategoryTypeValue.expense },
  { name: "Salary", icon: "salary", type: CategoryTypeValue.income },
  { name: "Freelance", icon: "cash", type: CategoryTypeValue.income },
  { name: "Gift", icon: "gift", type: CategoryTypeValue.income },
];

const RECORDS: SeedRecord[] = [
  [1, 9, 5, 1450, "Rent — September", "House", ["fixed"]],
  [1, 9, 30, 62.4, "Internet plan", "Bills", ["fixed", "home"]],
  [1, 18, 20, 34.9, "Weeknight groceries", "Groceries", []],
  [2, 8, 15, 4.5, "Flat white", "Coffee", ["morning"]],
  [2, 12, 40, 13.2, "Lunch at the deli", "Food", ["work"]],
  [2, 19, 5, 21.0, "Metro top-up", "Transport", ["commute"]],
  [3, 8, 10, 4.5, "Flat white", "Coffee", ["morning"]],
  [3, 17, 45, 88.15, "Weekly shop", "Groceries", []],
  [4, 10, 0, 15.99, "Music subscription", "Subscription", ["fixed"]],
  [4, 20, 30, 46.0, "Dinner with Sam", "Food", ["friends"]],
  [5, 11, 15, 72.3, "Fuel", "Fuel", ["car"]],
  [5, 16, 0, 129.99, "Running shoes", "Shopping", []],
  [6, 13, 20, 27.5, "Brunch", "Food", ["weekend"]],
  [6, 21, 0, 32.0, "Cinema tickets", "Entertainment", ["weekend"]],
  [7, 8, 12, 4.5, "Flat white", "Coffee", ["morning"]],
  [7, 18, 40, 41.75, "Groceries", "Groceries", []],
  [8, 9, 45, 65.0, "Dentist check-up", "Health", []],
  [8, 12, 50, 11.8, "Soup and bread", "Food", ["work"]],
  [9, 8, 5, 4.5, "Flat white", "Coffee", ["morning"]],
  [9, 19, 30, 24.6, "Pharmacy", "Health", []],
  [10, 12, 35, 14.4, "Lunch", "Food", ["work"]],
  [10, 20, 10, 9.99, "Cloud storage", "Subscription", ["fixed"]],
  [11, 17, 55, 96.2, "Weekly shop", "Groceries", []],
  [12, 10, 30, 38.0, "Train to the coast", "Transport", ["weekend", "trip"]],
  [12, 14, 15, 52.4, "Seafood lunch", "Food", ["trip"]],
  [13, 11, 0, 18.5, "Museum entry", "Entertainment", ["trip"]],
  [14, 8, 20, 4.5, "Flat white", "Coffee", ["morning"]],
  [14, 13, 10, 12.9, "Lunch", "Food", ["work"]],
  [15, 9, 0, 2600, "Salary — September", "Salary", ["income"]],
  [15, 10, 25, 210.0, "Electricity bill", "Bills", ["fixed", "home"]],
  [15, 18, 45, 57.3, "Groceries", "Groceries", []],
  [16, 12, 45, 13.6, "Lunch", "Food", ["work"]],
  [17, 8, 15, 4.5, "Flat white", "Coffee", ["morning"]],
  [17, 19, 20, 68.0, "Birthday present", "Shopping", ["gift"]],
  [18, 16, 30, 74.9, "Fuel", "Fuel", ["car"]],
  [18, 21, 15, 44.2, "Drinks", "Entertainment", ["friends"]],
  [19, 11, 40, 480.0, "Website build — invoice 14", "Freelance", ["income", "client"]],
  [19, 13, 25, 29.8, "Lunch out", "Food", ["weekend"]],
  [20, 10, 50, 102.6, "Weekly shop", "Groceries", []],
  [20, 15, 0, 26.0, "Car wash and check", "Transport", ["car"]],
  [21, 8, 10, 4.5, "Flat white", "Coffee", ["morning"]],
  [21, 12, 30, 12.4, "Lunch", "Food", ["work"]],
  [22, 9, 40, 35.0, "Mobile plan", "Bills", ["fixed"]],
  [22, 18, 10, 23.75, "Bakery and fruit", "Groceries", []],
  [23, 13, 5, 15.2, "Lunch", "Food", ["work"]],
  [23, 20, 40, 12.99, "Streaming subscription", "Subscription", ["fixed"]],
  [24, 8, 25, 4.5, "Flat white", "Coffee", ["morning"]],
  [24, 17, 30, 88.4, "Weekly shop", "Groceries", []],
  [25, 12, 20, 150.0, "Birthday money", "Gift", ["income"]],
  [25, 19, 50, 61.0, "Dinner out", "Food", ["friends"]],
  [26, 11, 10, 45.5, "Physio session", "Health", []],
  [26, 16, 45, 79.9, "Autumn jacket", "Shopping", []],
  [27, 10, 15, 22.0, "Farmers market", "Groceries", ["weekend"]],
  [27, 20, 0, 28.5, "Concert ticket", "Entertainment", ["weekend"]],
  [28, 8, 5, 4.5, "Flat white", "Coffee", ["morning"]],
  [28, 12, 55, 13.9, "Lunch", "Food", ["work"]],
  [29, 18, 30, 69.35, "Groceries", "Groceries", []],
  [29, 19, 45, 18.0, "Bus pass top-up", "Transport", ["commute"]],
  [30, 9, 30, 320.0, "Logo design — invoice 15", "Freelance", ["income", "client"]],
  [30, 14, 0, 55.0, "Water bill", "Bills", ["fixed", "home"]],
  [30, 20, 20, 37.4, "End-of-month dinner", "Food", []],
];

const kindOf = (name: string): number =>
  CATEGORIES.find((category) => category.name === name)?.type ??
  CategoryTypeValue.expense;

function deviceTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export async function seedDevRecordsIfEmpty(db: SQLiteDatabase): Promise<void> {
  if (!__DEV__) return;

  const existing = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM records",
  );
  if ((existing?.count ?? 0) > 0) return;

  const timezone = deviceTimezone();

  await db.withTransactionAsync(async () => {
    for (const [index, category] of CATEGORIES.entries()) {
      await db.runAsync(
        `INSERT OR IGNORE INTO categories (name, icon, category_type, record_count, is_archived, sort_order)
         VALUES (?, ?, ?, 0, 0, ?)`,
        [category.name, category.icon, category.type, index],
      );
    }

    for (const [day, hour, minute, amount, title, categoryName, tags] of RECORDS) {
      const type = kindOf(categoryName);
      // Expenses are stored negative, income positive — the same invariant
      // `signedValue` enforces on every write the app itself makes.
      const value = type === CategoryTypeValue.income ? amount : -amount;
      const datetime = new Date(YEAR, MONTH, day, hour, minute).getTime();

      const result = await db.runAsync(
        `INSERT INTO records (datetime, timezone, value, title, description, category_name, category_type)
         VALUES (?, ?, ?, ?, NULL, ?, ?)`,
        [datetime, timezone, value, title, categoryName, type],
      );

      for (const tag of tags) {
        await db.runAsync(
          "INSERT OR IGNORE INTO records_tags (record_id, tag_name) VALUES (?, ?)",
          [result.lastInsertRowId, tag],
        );
      }
    }
  });
}
