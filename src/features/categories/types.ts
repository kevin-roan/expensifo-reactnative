import type { IconName } from "@/components/ui/icons";
import type { CategoryKind } from "@/db/enums";
import type { CategorySortOption } from "@/db/repositories/categories";

/**
 * A category as the list renders it: identity plus already-formatted copy.
 * Components never see a `Date` or a raw counter.
 */
export type CategoryRowView = {
  /** Half of the category key; the other half is {@link kind}. */
  name: string;
  kind: CategoryKind;
  icon: IconName;
  /** "12 records · Yesterday", "Never used". */
  usageLabel: string;
  isArchived: boolean;
};

/** One entry of the "Order by" sheet. */
export type SortChoice = {
  option: CategorySortOption;
  label: string;
};

/**
 * The sheet's options, in the reference's order. The persisted preference is an
 * index into {@link SORT_OPTION_BY_INDEX}, not into this list.
 */
export const SORT_CHOICES: readonly SortChoice[] = [
  { option: "lastUsed", label: "Last Used" },
  { option: "alphabetical", label: "Name (Alphabetically)" },
  { option: "mostUsed", label: "Most Used" },
  { option: "original", label: "Original Order" },
];

/** Persisted `categoryListSortOption` values, by index. Append-only. */
export const SORT_OPTION_BY_INDEX: readonly CategorySortOption[] = [
  "original",
  "lastUsed",
  "mostUsed",
  "alphabetical",
];

export const sortOptionFromIndex = (index: number): CategorySortOption =>
  SORT_OPTION_BY_INDEX[index] ?? "original";

export const sortOptionToIndex = (option: CategorySortOption): number => {
  const index = SORT_OPTION_BY_INDEX.indexOf(option);
  return index === -1 ? 0 : index;
};
