/**
 * Currency settings copy and datasets. UI-only — every value is a
 * pre-formatted display string.
 */
import type { Currency } from "@/models";

export const currencyCopy = {
  listTitle: "Currencies",
  mainBadgeLabel: "Main",
  mainCardCaption: "Main currency — every total is shown in it",
  activeGroupTitle: "Active currencies",
  moreGroupTitle: "More",
  customRowTitle: "Custom currency",
  customRowSubtitle: "Define your own code, symbol and rate",
  ratesRowTitle: "Conversion rates",
  ratesRowSubtitle: "Review and edit each rate",
  emptyTitle: "No currencies yet",
  emptyDescription: "Add a currency to track balances beyond your main one.",
  emptyActionLabel: "Add currency",
};

export const addCurrencyCopy = {
  title: "Add currency",
  searchPlaceholder: "Search code or name",
  sectionTitle: "All currencies",
  submitLabel: "Add selected",
};

export const mainCurrencyCopy = {
  title: "Main currency",
  explanation:
    "Balances, totals and statistics are converted into your main currency. Changing it does not rewrite past records.",
  searchPlaceholder: "Search currency",
  sectionTitle: "Choose one",
};

export const customCurrencyCopy = {
  title: "Custom currency",
  intro: "Use this for anything the list is missing — points, tokens or a local unit.",
  codeLabel: "Code",
  codePlaceholder: "e.g. XPT",
  codeHelper: "Three letters, uppercase",
  nameLabel: "Name",
  namePlaceholder: "e.g. Expensifo Points",
  symbolLabel: "Symbol",
  symbolPlaceholder: "e.g. ✦",
  rateLabel: "Rate to main currency",
  ratePlaceholder: "1.00",
  rateHelper: "How many units equal 1 USD",
  previewTitle: "Preview",
  previewCaption: "1 USD = 12.50 XPT",
  previewAmountLabel: "✦ 1,250.00",
  submitLabel: "Save currency",
};

export const conversionRatesCopy = {
  title: "Conversion rates",
  lastUpdatedLabel: "Last updated 25 Jul 2026, 09:41",
  sourceLabel: "Rates are indicative",
  autoUpdateTitle: "Auto-update rates",
  autoUpdateSubtitle: "Refresh once a day over Wi-Fi",
  sectionTitle: "Rate per 1 USD",
  editSheetTitle: "Edit rate",
  editFieldLabel: "Units per 1 USD",
  editHelper: "Manual rates stay until you refresh",
  saveLabel: "Save rate",
  cancelLabel: "Cancel",
};

/** Longer catalogue used by the add-currency picker. */
export const availableCurrencies: Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$", rateLabel: "1.00" },
  { code: "EUR", name: "Euro", symbol: "€", rateLabel: "0.92" },
  { code: "GBP", name: "British Pound", symbol: "£", rateLabel: "0.79" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", rateLabel: "83.12" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rateLabel: "157.30" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", rateLabel: "1.51" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", rateLabel: "1.37" },
  { code: "CHF", name: "Swiss Franc", symbol: "Fr", rateLabel: "0.89" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr", rateLabel: "10.62" },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", rateLabel: "5.44" },
  { code: "NOK", name: "Norwegian Krone", symbol: "kr", rateLabel: "10.74" },
  { code: "DKK", name: "Danish Krone", symbol: "kr", rateLabel: "6.86" },
  { code: "PLN", name: "Polish Zloty", symbol: "zł", rateLabel: "3.94" },
  { code: "CZK", name: "Czech Koruna", symbol: "Kč", rateLabel: "23.18" },
  { code: "MXN", name: "Mexican Peso", symbol: "MX$", rateLabel: "18.42" },
  { code: "ZAR", name: "South African Rand", symbol: "R", rateLabel: "18.05" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", rateLabel: "1.34" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", rateLabel: "7.81" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", rateLabel: "1.64" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ", rateLabel: "3.67" },
  { code: "TRY", name: "Turkish Lira", symbol: "₺", rateLabel: "32.60" },
  { code: "THB", name: "Thai Baht", symbol: "฿", rateLabel: "36.44" },
  { code: "KRW", name: "South Korean Won", symbol: "₩", rateLabel: "1,382.00" },
  { code: "CNY", name: "Chinese Yuan", symbol: "CN¥", rateLabel: "7.25" },
];
