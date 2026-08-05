import type { Transaction, TransactionGroup } from "@/models";

export const recentTransactions: Transaction[] = [
  {
    id: "trx-1",
    title: "Spotify Subscriptions",
    categoryId: "cat-subscription",
    categoryName: "Subscription",
    icon: "music",
    walletName: "Visa Card",
    amountLabel: "-$4.99",
    direction: "expense",
    dateLabel: "15 July 2023",
    timeLabel: "10:50 am",
    recurring: true,
  },
  {
    id: "trx-2",
    title: "Copay Balance Top up",
    categoryId: "cat-health",
    categoryName: "Health",
    icon: "health",
    walletName: "Bank Account",
    amountLabel: "-$11.32",
    direction: "expense",
    dateLabel: "14 July 2023",
    timeLabel: "9:35 am",
  },
  {
    id: "trx-3",
    title: "UI8 Subscriptions",
    categoryId: "cat-subscription",
    categoryName: "Subscription",
    icon: "design",
    walletName: "Visa Card",
    amountLabel: "-$188.00",
    direction: "expense",
    dateLabel: "12 July 2023",
    timeLabel: "6:12 pm",
  },
  {
    id: "trx-4",
    title: "Freepik Subscriptions",
    categoryId: "cat-subscription",
    categoryName: "Subscription",
    icon: "star",
    walletName: "Spending Wallet",
    amountLabel: "-$109.00",
    direction: "expense",
    dateLabel: "13 July 2023",
    timeLabel: "1:04 pm",
  },
  {
    id: "trx-5",
    title: "Remittance",
    categoryId: "cat-salary",
    categoryName: "Salary",
    icon: "salary",
    walletName: "Bank Account",
    amountLabel: "+$1,340.00",
    direction: "income",
    dateLabel: "13 July 2023",
    timeLabel: "9:35 am",
  },
];

export const transactionGroups: TransactionGroup[] = [
  {
    key: "grp-today",
    dateLabel: "Today",
    totalLabel: "-$216.31",
    transactions: [
      recentTransactions[0],
      recentTransactions[4],
      {
        id: "trx-6",
        title: "Grocery run",
        categoryId: "cat-groceries",
        categoryName: "Groceries",
        icon: "groceries",
        walletName: "Spending Wallet",
        amountLabel: "-$62.40",
        direction: "expense",
        dateLabel: "Today",
        timeLabel: "11:20 am",
        note: "Weekly shop",
      },
    ],
  },
  {
    key: "grp-yesterday",
    dateLabel: "Yesterday",
    totalLabel: "-$88.10",
    transactions: [
      recentTransactions[1],
      {
        id: "trx-7",
        title: "Coffee & bagel",
        categoryId: "cat-food",
        categoryName: "Eating out",
        icon: "coffee",
        walletName: "Spending Wallet",
        amountLabel: "-$8.60",
        direction: "expense",
        dateLabel: "Yesterday",
        timeLabel: "8:05 am",
      },
      {
        id: "trx-8",
        title: "Wallet transfer",
        categoryId: "cat-other-expense",
        categoryName: "Transfer",
        icon: "transfer",
        walletName: "Bank Account → Spending Wallet",
        amountLabel: "$300.00",
        direction: "transfer",
        dateLabel: "Yesterday",
        timeLabel: "7:41 am",
      },
    ],
  },
  {
    key: "grp-may-27",
    dateLabel: "May 27, 2021",
    totalLabel: "-$297.00",
    transactions: [
      recentTransactions[2],
      recentTransactions[3],
      {
        id: "trx-9",
        title: "Fuel",
        categoryId: "cat-fuel",
        categoryName: "Fuel",
        icon: "fuel",
        walletName: "Visa Card",
        amountLabel: "-$54.00",
        direction: "expense",
        dateLabel: "May 27, 2021",
        timeLabel: "5:22 pm",
      },
    ],
  },
];

export const monthSpendSummary = {
  headline: "This Month Spend",
  amountLabel: "$313.31",
  trendLabel: "67% below last month",
  trendDirection: "down" as "down" | "up",
  dateLabel: "Fri, 21 Jul",
};

/** Filter modal state placeholders. */
export const transactionFilters = {
  types: [
    { key: "all", label: "All" },
    { key: "income", label: "Income" },
    { key: "expense", label: "Expense" },
    { key: "transfer", label: "Transfers" },
  ],
  ranges: [
    { key: "7d", label: "Last 7 days" },
    { key: "30d", label: "Last 30 days" },
    { key: "month", label: "This month" },
    { key: "year", label: "This year" },
    { key: "custom", label: "Custom range" },
  ],
  sorts: [
    { key: "date-desc", label: "Newest first" },
    { key: "date-asc", label: "Oldest first" },
    { key: "amount-desc", label: "Highest amount" },
    { key: "amount-asc", label: "Lowest amount" },
  ],
};

/** Numeric keypad layout for the amount editor. */
export const keypadKeys = [
  "1", "2", "3",
  "4", "5", "6",
  "7", "8", "9",
  ".", "0", "backspace",
] as const;

export const keypadOperators = ["+", "−", "×", "÷"] as const;
