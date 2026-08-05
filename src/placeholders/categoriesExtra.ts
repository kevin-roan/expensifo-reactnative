import type { Segment } from "@/components/ui";

/**
 * Extra copy for the categories management screens. Imported directly by the
 * feature (never re-exported from `placeholders/index.ts`).
 */

export const categoryTypeSegments: Segment[] = [
  { key: "expense", label: "Expense" },
  { key: "income", label: "Income" },
];

export const categoriesScreenCopy = {
  title: "Categories",
  sortSheetTitle: "Order by",
  emptyTitle: "No income categories yet",
  emptyDescription: "Create one to start tracking where your money comes from.",
  emptyActionLabel: "Add category",
} as const;

export const editCategoryCopy = {
  createTitle: "New category",
  editTitle: "Edit category",
  nameLabel: "Name",
  namePlaceholder: "e.g. Groceries",
  previewFallbackName: "Category name",
  iconSectionTitle: "Icon",
  quickAddTitle: "Show in quick add",
  quickAddSubtitle: "Pin this category to the add-record shortcuts.",
  saveLabel: "Save category",
  deleteLabel: "Delete category",
} as const;
