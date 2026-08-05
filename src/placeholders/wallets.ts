import type { Currency, Wallet } from "@/models";

export const wallets: Wallet[] = [
  {
    id: "wal-spending",
    name: "Spending Wallet",
    icon: "wallet",
    kind: "cash",
    balanceLabel: "$5,631.22",
    currencyCode: "USD",
  },
  {
    id: "wal-bank",
    name: "Bank Account",
    icon: "bank",
    kind: "bank",
    balanceLabel: "$4,250.00",
    currencyCode: "USD",
    maskedNumber: "•••• 3495",
  },
  {
    id: "wal-visa",
    name: "Visa Card",
    icon: "card",
    kind: "card",
    balanceLabel: "$4,250.00",
    currencyCode: "USD",
    maskedNumber: "•••• 3495",
  },
  {
    id: "wal-crypto",
    name: "Crypto Account",
    icon: "cash",
    kind: "crypto",
    balanceLabel: "$2,040.00",
    currencyCode: "USD",
    maskedNumber: "•••• 4422",
    excludedFromTotal: true,
  },
  {
    id: "wal-savings",
    name: "Savings",
    icon: "savings",
    kind: "savings",
    balanceLabel: "$12,800.00",
    currencyCode: "USD",
  },
];

export const totalBalanceLabel = "$7,540.00";
export const totalIncomeLabel = "$10,500.00";
export const totalExpenseLabel = "$2,960.00";

export const walletKindOptions = [
  { key: "cash", label: "Cash" },
  { key: "bank", label: "Bank account" },
  { key: "card", label: "Card" },
  { key: "savings", label: "Savings" },
  { key: "crypto", label: "Crypto" },
];

export const walletIconOptions = [
  "wallet", "bank", "card", "cash", "savings", "world", "star", "briefcase",
] as const;

export const walletSortOptions = [
  { key: "name-asc", label: "Name (A–Z)" },
  { key: "balance-desc", label: "Balance (high → low)" },
  { key: "balance-asc", label: "Balance (low → high)" },
  { key: "custom", label: "Custom order" },
];

export const currencies: Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$", rateLabel: "1.00", isMain: true },
  { code: "EUR", name: "Euro", symbol: "€", rateLabel: "0.92" },
  { code: "GBP", name: "British Pound", symbol: "£", rateLabel: "0.79" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", rateLabel: "83.12" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rateLabel: "157.30" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", rateLabel: "1.51" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", rateLabel: "1.37" },
  { code: "CHF", name: "Swiss Franc", symbol: "Fr", rateLabel: "0.89" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr", rateLabel: "10.62" },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", rateLabel: "5.44" },
];

export const currencyBreakdown = [
  { id: "cb-usd", label: "USD", valueLabel: "$5,631.22" },
  { id: "cb-eur", label: "EUR", valueLabel: "€1,208.40" },
  { id: "cb-gbp", label: "GBP", valueLabel: "£700.00" },
];
