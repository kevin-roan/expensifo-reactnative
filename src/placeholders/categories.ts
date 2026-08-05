import type { Category } from "@/models";

export const expenseCategories: Category[] = [
  { id: "cat-groceries", name: "Groceries", icon: "groceries", type: "expense", usageLabel: "24 records" },
  { id: "cat-travel", name: "Travel", icon: "travel", type: "expense", usageLabel: "6 records" },
  { id: "cat-car", name: "Car", icon: "car", type: "expense", usageLabel: "11 records" },
  { id: "cat-home", name: "Home", icon: "home", type: "expense", usageLabel: "9 records" },
  { id: "cat-insurance", name: "Insurances", icon: "insurance", type: "expense", usageLabel: "3 records" },
  { id: "cat-education", name: "Education", icon: "education", type: "expense", usageLabel: "4 records" },
  { id: "cat-marketing", name: "Marketing", icon: "marketing", type: "expense", usageLabel: "2 records" },
  { id: "cat-shopping", name: "Shopping", icon: "shopping", type: "expense", usageLabel: "18 records" },
  { id: "cat-internet", name: "Internet", icon: "internet", type: "expense", usageLabel: "5 records" },
  { id: "cat-water", name: "Water", icon: "water", type: "expense", usageLabel: "4 records" },
  { id: "cat-rent", name: "Rent", icon: "rent", type: "expense", usageLabel: "12 records" },
  { id: "cat-gym", name: "Gym", icon: "gym", type: "expense", usageLabel: "8 records" },
  { id: "cat-subscription", name: "Subscription", icon: "subscription", type: "expense", usageLabel: "15 records" },
  { id: "cat-vacation", name: "Vacation", icon: "vacation", type: "expense", usageLabel: "2 records" },
  { id: "cat-food", name: "Eating out", icon: "food", type: "expense", usageLabel: "21 records" },
  { id: "cat-transport", name: "Transport", icon: "transport", type: "expense", usageLabel: "13 records" },
  { id: "cat-health", name: "Health", icon: "health", type: "expense", usageLabel: "5 records" },
  { id: "cat-pets", name: "Pets", icon: "pets", type: "expense", usageLabel: "7 records" },
  { id: "cat-fuel", name: "Fuel", icon: "fuel", type: "expense", usageLabel: "10 records" },
  { id: "cat-other-expense", name: "Other", icon: "other", type: "expense", usageLabel: "6 records" },
];

export const incomeCategories: Category[] = [
  { id: "cat-salary", name: "Salary", icon: "salary", type: "income", usageLabel: "12 records" },
  { id: "cat-freelance", name: "Freelance", icon: "design", type: "income", usageLabel: "8 records" },
  { id: "cat-gift", name: "Gifts", icon: "gift", type: "income", usageLabel: "3 records" },
  { id: "cat-savings", name: "Savings", icon: "savings", type: "income", usageLabel: "5 records" },
  { id: "cat-refund", name: "Refunds", icon: "bills", type: "income", usageLabel: "2 records" },
  { id: "cat-dividends", name: "Dividends", icon: "cash", type: "income", usageLabel: "4 records" },
  { id: "cat-rental", name: "Rental", icon: "location", type: "income", usageLabel: "6 records" },
  { id: "cat-other-income", name: "Other", icon: "other", type: "income", usageLabel: "1 record" },
];

export const allCategories: Category[] = [...expenseCategories, ...incomeCategories];

/** Icon options offered in the category editor. */
export const categoryIconOptions = [
  "groceries", "food", "travel", "car", "home", "health", "insurance",
  "education", "marketing", "shopping", "bag", "internet", "water", "rent",
  "gym", "subscription", "vacation", "salary", "gift", "pets", "books",
  "entertainment", "transport", "train", "savings", "bills", "bank", "card",
  "cash", "electricity", "celebration", "coffee", "music", "games", "beauty",
  "tools", "fuel", "phone", "delivery", "parcel", "design", "location",
  "tickets", "repair", "note", "star", "other",
] as const;

export const categorySortOptions = [
  { key: "name-asc", label: "Name (A–Z)" },
  { key: "name-desc", label: "Name (Z–A)" },
  { key: "usage", label: "Most used" },
  { key: "custom", label: "Custom order" },
];
