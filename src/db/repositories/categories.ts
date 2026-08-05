import { iconRegistry, type IconName } from "@/components/ui/icons";
import { execute, queryAll, queryFirst, toSqlBool, transaction } from "@/db/client";
import { CategoryTypeValue, categoryKindFromCode, type CategoryKind } from "@/db/enums";
import { invalidateWithCascade } from "@/db/events";
import type { CategoryRow } from "@/db/rows";

/**
 * Categories have no surrogate id: `(name, category_type)` is the primary key,
 * so the same name may exist once as an expense and once as an income
 * category. Every lookup, update, archive and delete therefore carries BOTH
 * halves of the key.
 *
 * `recordCount` and `lastUsed` are usage bookkeeping maintained by triggers on
 * `records` — nothing here ever writes them.
 */
export type Category = {
  name: string;
  kind: CategoryKind;
  icon: IconName;
  iconEmoji: string | null;
  lastUsed: Date | null;
  recordCount: number;
  isArchived: boolean;
  sortOrder: number;
};

/** The fields a caller may supply; usage counters are excluded by design. */
export type CategoryInput = {
  name: string;
  kind: CategoryKind;
  icon: IconName;
  iconEmoji?: string | null;
  isArchived?: boolean;
  sortOrder?: number;
};

/** The orderings offered by the category list. */
export type CategorySortOption = "original" | "lastUsed" | "mostUsed" | "alphabetical";

/** Thrown when a name is already taken within the same category kind. */
export class CategoryAlreadyExistsError extends Error {
  readonly categoryName: string;
  readonly kind: CategoryKind;

  constructor(categoryName: string, kind: CategoryKind) {
    super(`A ${kind} category named "${categoryName}" already exists.`);
    this.name = "CategoryAlreadyExistsError";
    this.categoryName = categoryName;
    this.kind = kind;
  }
}

const FALLBACK_ICON: IconName = "other";

const SELECT_COLUMNS =
  "name, color, icon, icon_emoji, category_type, last_used, record_count, is_archived, sort_order";

/** `icon` holds an icon-registry key; anything unknown falls back to a neutral one. */
function toIconName(value: string | null): IconName {
  return value && value in iconRegistry ? (value as IconName) : FALLBACK_ICON;
}

function mapCategory(row: CategoryRow): Category {
  return {
    name: row.name,
    kind: categoryKindFromCode(row.category_type),
    icon: toIconName(row.icon),
    iconEmoji: row.icon_emoji ?? null,
    lastUsed: row.last_used === null ? null : new Date(row.last_used),
    recordCount: row.record_count ?? 0,
    isArchived: row.is_archived === 1,
    sortOrder: row.sort_order ?? 0,
  };
}

export function getAllCategories(): Promise<Category[]> {
  return queryAll<CategoryRow, Category>(
    `SELECT ${SELECT_COLUMNS} FROM categories ORDER BY sort_order, name`,
    [],
    mapCategory,
  );
}

export function getCategoriesByKind(
  kind: CategoryKind,
  options: { includeArchived?: boolean } = {},
): Promise<Category[]> {
  const archivedClause = options.includeArchived ? "" : " AND is_archived = 0";
  return queryAll<CategoryRow, Category>(
    `SELECT ${SELECT_COLUMNS} FROM categories
      WHERE category_type = ?${archivedClause}
      ORDER BY sort_order, name`,
    [CategoryTypeValue[kind]],
    mapCategory,
  );
}

export function getCategory(name: string, kind: CategoryKind): Promise<Category | null> {
  return queryFirst<CategoryRow, Category>(
    `SELECT ${SELECT_COLUMNS} FROM categories WHERE name = ? AND category_type = ?`,
    [name, CategoryTypeValue[kind]],
    mapCategory,
  );
}

/**
 * Inserts a category, refusing a duplicate key with a typed error rather than
 * letting the primary-key constraint surface as a raw SQLite failure.
 */
export async function addCategory(input: CategoryInput): Promise<void> {
  const name = input.name.trim();
  const existing = await getCategory(name, input.kind);
  if (existing) throw new CategoryAlreadyExistsError(name, input.kind);

  await execute(
    `INSERT INTO categories
       (name, icon, icon_emoji, category_type, record_count, is_archived, sort_order)
     VALUES (?, ?, ?, ?, 0, ?, ?)`,
    [
      name,
      input.icon,
      input.iconEmoji ?? null,
      CategoryTypeValue[input.kind],
      toSqlBool(input.isArchived ?? false),
      input.sortOrder ?? (await nextSortOrder(input.kind)),
    ],
  );
  invalidateWithCascade("categories");
}

async function nextSortOrder(kind: CategoryKind): Promise<number> {
  const row = await queryFirst<{ next: number | null }, number>(
    "SELECT MAX(sort_order) + 1 AS next FROM categories WHERE category_type = ?",
    [CategoryTypeValue[kind]],
    (r) => r.next ?? 0,
  );
  return row ?? 0;
}

/**
 * Renames / retypes a category and carries its dependants with it, in one
 * transaction: records and recurrent patterns reference a category by
 * `(category_name, category_type)`, so BOTH columns are rewritten. Rewriting
 * only the name — as one might be tempted to — orphans every existing record
 * the moment the kind changes.
 */
export async function updateCategory(
  existingName: string,
  existingKind: CategoryKind,
  updated: CategoryInput,
): Promise<void> {
  const newName = updated.name.trim();
  const newKind = updated.kind;
  const keyChanged = newName !== existingName || newKind !== existingKind;

  if (keyChanged) {
    const clash = await getCategory(newName, newKind);
    if (clash) throw new CategoryAlreadyExistsError(newName, newKind);
  }

  const oldType = CategoryTypeValue[existingKind];
  const newType = CategoryTypeValue[newKind];

  await transaction(async (db) => {
    await db.runAsync(
      `UPDATE categories
          SET name = ?, icon = ?, icon_emoji = ?, category_type = ?, is_archived = ?, sort_order = COALESCE(?, sort_order)
        WHERE name = ? AND category_type = ?`,
      [
        newName,
        updated.icon,
        updated.iconEmoji ?? null,
        newType,
        toSqlBool(updated.isArchived ?? false),
        updated.sortOrder ?? null,
        existingName,
        oldType,
      ],
    );

    if (keyChanged) {
      for (const table of ["records", "recurrent_record_patterns"]) {
        await db.runAsync(
          `UPDATE ${table}
              SET category_name = ?, category_type = ?
            WHERE category_name = ? AND category_type = ?`,
          [newName, newType, existingName, oldType],
        );
      }
    }

    if (newKind !== existingKind) {
      // `records.value` is DERIVED from the category kind, so retyping a
      // category has to re-derive the sign of every record filed under it —
      // otherwise an expense turned into income keeps a negative value and
      // every total and wallet balance reads it the wrong way round. A
      // transfer always leaves its source wallet, so it stays negative.
      await db.runAsync(
        `UPDATE records
            SET value = CASE
                          WHEN transfer_wallet_id IS NOT NULL THEN -ABS(value)
                          WHEN ? = ${CategoryTypeValue.income} THEN ABS(value)
                          ELSE -ABS(value)
                        END
          WHERE category_name = ? AND category_type = ?`,
        [newType, newName, newType],
      );
    }
  });

  invalidateWithCascade("categories");
}

/** Archived categories keep their records but drop out of pickers and totals. */
export async function archiveCategory(
  name: string,
  kind: CategoryKind,
  isArchived: boolean,
): Promise<void> {
  await execute(
    "UPDATE categories SET is_archived = ? WHERE name = ? AND category_type = ?",
    [toSqlBool(isArchived), name, CategoryTypeValue[kind]],
  );
  invalidateWithCascade("categories");
}

/**
 * Deletes the category together with every record and recurrent pattern filed
 * under it. Deleting the records fires the `delete_record_tags` trigger, so tag
 * associations clean themselves up.
 */
export async function deleteCategory(name: string, kind: CategoryKind): Promise<void> {
  const type = CategoryTypeValue[kind];
  await transaction(async (db) => {
    await db.runAsync("DELETE FROM categories WHERE name = ? AND category_type = ?", [
      name,
      type,
    ]);
    await db.runAsync(
      "DELETE FROM records WHERE category_name = ? AND category_type = ?",
      [name, type],
    );
    await db.runAsync(
      "DELETE FROM recurrent_record_patterns WHERE category_name = ? AND category_type = ?",
      [name, type],
    );
  });
  invalidateWithCascade("categories");
}

/** Persists a drag-and-drop reorder: each name's position becomes its `sort_order`. */
export async function reorderCategories(
  orderedNames: readonly string[],
  kind: CategoryKind,
): Promise<void> {
  const type = CategoryTypeValue[kind];
  await transaction(async (db) => {
    for (let index = 0; index < orderedNames.length; index += 1) {
      await db.runAsync(
        "UPDATE categories SET sort_order = ? WHERE name = ? AND category_type = ?",
        [index, orderedNames[index], type],
      );
    }
  });
  invalidateWithCascade("categories");
}

/**
 * In-memory ordering for the category list. Pure: returns a new array and
 * leaves the input untouched. `lastUsed` puts never-used categories last.
 */
export function sortCategories(
  categories: readonly Category[],
  option: CategorySortOption,
): Category[] {
  const sorted = [...categories];
  switch (option) {
    case "lastUsed":
      return sorted.sort((a, b) => {
        if (!a.lastUsed && !b.lastUsed) return 0;
        if (!a.lastUsed) return 1;
        if (!b.lastUsed) return -1;
        return b.lastUsed.getTime() - a.lastUsed.getTime();
      });
    case "mostUsed":
      return sorted.sort((a, b) => b.recordCount - a.recordCount);
    case "alphabetical":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "original":
    default:
      return sorted.sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

/**
 * Creates the category on demand when a record names one that is not there —
 * the implicit creation an import or a restored backup relies on.
 */
export async function ensureCategoryExists(
  name: string,
  kind: CategoryKind,
): Promise<Category> {
  const existing = await getCategory(name, kind);
  if (existing) return existing;

  await addCategory({ name, kind, icon: FALLBACK_ICON });
  const created = await getCategory(name.trim(), kind);
  if (!created) throw new Error("The category could not be created.");
  return created;
}
