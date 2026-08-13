import type { Record as DomainRecord } from "@/db/repositories/records";

/**
 * What the pie has selected: one slice, or the aggregated "Others" tail.
 * Mirrors the reference's `selectedCategory` + `topCategories` pair. The kind
 * is captured WHEN the slice is picked, so a later switch to the Records
 * grouping still filters by the right dimension.
 */
export type SliceSelection = {
  /** The slice's id — a breakdown row key, or the `OTHER_BUCKET` sentinel. */
  key: string;
  /** Category name or tag text; the localized tail label for "Others". */
  name: string;
  kind: "category" | "tag";
  /** The names drawn as their own slices — the tail is everything else. */
  topNames: string[];
  isOthers: boolean;
};

/**
 * The records a pie selection keeps: the slice's own, or — for the tail —
 * every record whose category (or any tag) is NOT among the top slices.
 * Exactly the reference's `RecordFilters.byCategory` / `byTag` semantics.
 */
export function filterBySlice(
  records: readonly DomainRecord[],
  selection: SliceSelection | null,
): DomainRecord[] {
  if (selection === null) return [...records];
  const { kind, name, topNames, isOthers } = selection;

  if (kind === "tag") {
    return records.filter((record) =>
      isOthers
        ? record.tags.some((tag) => !topNames.includes(tag))
        : record.tags.includes(name),
    );
  }

  return records.filter((record) => {
    const categoryName = record.category?.name;
    if (categoryName === undefined) return false;
    return isOthers ? !topNames.includes(categoryName) : categoryName === name;
  });
}
