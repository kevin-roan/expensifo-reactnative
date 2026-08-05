/**
 * Extra wallet-screen copy. Imported directly by the wallets feature — the
 * placeholder barrel stays untouched.
 */

export const walletsScreenCopy = {
  title: "Wallets",
  allAccountsLabel: "All accounts",
  totalBalanceCaption: "Total balance",
  breakdownTitle: "Balance by currency",
  breakdownFootnote: "Converted with today's stored rates.",
  sortTitle: "Order by",
} as const;

export const walletKindLabelByKey: Record<string, string> = {
  cash: "Cash",
  bank: "Bank account",
  card: "Card",
  savings: "Savings",
  crypto: "Crypto",
};

export const editWalletCopy = {
  newTitle: "New wallet",
  editTitle: "Edit wallet",
  previewFallbackName: "Wallet name",
  nameLabel: "Name",
  namePlaceholder: "Spending Wallet",
  balanceLabel: "Starting balance",
  balancePlaceholder: "0.00",
  kindSheetTitle: "Wallet kind",
  kindRowTitle: "Kind",
  currencyRowTitle: "Currency",
  iconSectionTitle: "Icon",
  excludeTitle: "Exclude from total balance",
  excludeSubtitle: "Keep this wallet out of your dashboard totals.",
  saveLabel: "Save wallet",
  deleteLabel: "Delete wallet",
} as const;

export const walletPickerCopy = {
  title: "Select wallet",
  searchPlaceholder: "Search wallets",
} as const;

export const currencyPickerCopy = {
  title: "Select currency",
  searchPlaceholder: "Search currencies",
  mainCurrencyLabel: "Main",
} as const;
