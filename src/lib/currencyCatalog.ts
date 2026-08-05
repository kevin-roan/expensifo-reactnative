/**
 * The built-in currency catalogue.
 *
 * A fixed list of ISO codes with their English names, ported verbatim from the
 * reference application. It is deliberately static: the app never fetches a
 * currency table, and the order below is the order pickers present.
 *
 * User-defined ("custom") currencies live in the `custom_currencies` table and
 * are merged on top of this list by the currencies repository — this module
 * knows nothing about persistence.
 */

import { currencySymbolFor } from "@/lib/format/money";

/** A catalogue entry: the ISO code plus its display name. */
export type CatalogCurrency = {
  /** Upper-case ISO 4217 code (or a crypto ticker such as `BTC`). */
  code: string;
  name: string;
};

export const CURRENCY_CATALOG: readonly CatalogCurrency[] = [
  // Majors and widely used currencies
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "CNY", name: "Chinese Yuan" },
  { code: "INR", name: "Indian Rupee" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "KRW", name: "South Korean Won" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "NOK", name: "Norwegian Krone" },
  { code: "SEK", name: "Swedish Krona" },
  { code: "DKK", name: "Danish Krone" },
  { code: "PLN", name: "Polish Zloty" },
  { code: "CZK", name: "Czech Koruna" },
  { code: "HUF", name: "Hungarian Forint" },
  { code: "RON", name: "Romanian Leu" },
  { code: "RUB", name: "Russian Ruble" },
  { code: "TRY", name: "Turkish Lira" },
  { code: "ILS", name: "Israeli Shekel" },
  { code: "SAR", name: "Saudi Riyal" },
  { code: "AED", name: "UAE Dirham" },
  { code: "THB", name: "Thai Baht" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "HKD", name: "Hong Kong Dollar" },
  { code: "NZD", name: "New Zealand Dollar" },
  { code: "ZAR", name: "South African Rand" },
  { code: "NGN", name: "Nigerian Naira" },
  { code: "UAH", name: "Ukrainian Hryvnia" },
  { code: "IDR", name: "Indonesian Rupiah" },
  { code: "MYR", name: "Malaysian Ringgit" },
  { code: "PHP", name: "Philippine Peso" },
  // East & Southeast Asia
  { code: "TWD", name: "Taiwan Dollar" },
  { code: "VND", name: "Vietnamese Dong" },
  { code: "MMK", name: "Myanmar Kyat" },
  { code: "KHR", name: "Cambodian Riel" },
  { code: "BND", name: "Brunei Dollar" },
  // South Asia
  { code: "PKR", name: "Pakistani Rupee" },
  { code: "BDT", name: "Bangladeshi Taka" },
  { code: "LKR", name: "Sri Lankan Rupee" },
  { code: "NPR", name: "Nepalese Rupee" },
  // Middle East
  { code: "QAR", name: "Qatari Riyal" },
  { code: "KWD", name: "Kuwaiti Dinar" },
  { code: "BHD", name: "Bahraini Dinar" },
  { code: "OMR", name: "Omani Rial" },
  { code: "JOD", name: "Jordanian Dinar" },
  { code: "IRR", name: "Iranian Rial" },
  { code: "IQD", name: "Iraqi Dinar" },
  // Central Asia & Caucasus
  { code: "KZT", name: "Kazakhstani Tenge" },
  { code: "UZS", name: "Uzbekistani Som" },
  { code: "GEL", name: "Georgian Lari" },
  { code: "AZN", name: "Azerbaijani Manat" },
  { code: "AMD", name: "Armenian Dram" },
  // Africa
  { code: "EGP", name: "Egyptian Pound" },
  { code: "MAD", name: "Moroccan Dirham" },
  { code: "DZD", name: "Algerian Dinar" },
  { code: "TND", name: "Tunisian Dinar" },
  { code: "KES", name: "Kenyan Shilling" },
  { code: "ETB", name: "Ethiopian Birr" },
  { code: "GHS", name: "Ghanaian Cedi" },
  { code: "TZS", name: "Tanzanian Shilling" },
  { code: "UGX", name: "Ugandan Shilling" },
  { code: "XOF", name: "West African CFA Franc" },
  { code: "XAF", name: "Central African CFA Franc" },
  // Latin America
  { code: "ARS", name: "Argentine Peso" },
  { code: "CLP", name: "Chilean Peso" },
  { code: "COP", name: "Colombian Peso" },
  { code: "PEN", name: "Peruvian Sol" },
  { code: "UYU", name: "Uruguayan Peso" },
  { code: "BOB", name: "Bolivian Boliviano" },
  { code: "PYG", name: "Paraguayan Guaraní" },
  { code: "GTQ", name: "Guatemalan Quetzal" },
  { code: "DOP", name: "Dominican Peso" },
  // Europe (non-euro)
  { code: "BGN", name: "Bulgarian Lev" },
  { code: "RSD", name: "Serbian Dinar" },
  { code: "ISK", name: "Icelandic Króna" },
  { code: "BAM", name: "Bosnian Convertible Mark" },
  { code: "ALL", name: "Albanian Lek" },
  { code: "MKD", name: "Macedonian Denar" },
  { code: "MDL", name: "Moldovan Leu" },
  { code: "BYN", name: "Belarusian Ruble" },
  // Cryptocurrencies
  { code: "BTC", name: "Bitcoin" },
  { code: "ETH", name: "Ethereum" },
  { code: "USDT", name: "Tether" },
  { code: "SOL", name: "Solana" },
] as const;

const byCode = new Map<string, CatalogCurrency>(
  CURRENCY_CATALOG.map((currency) => [currency.code, currency]),
);

/**
 * The catalogue entry for `code`, or null when it is not a built-in currency.
 * Callers that also need custom currencies go through the repository, which
 * layers the `custom_currencies` table on top of this lookup.
 */
export function findCurrency(code: string | null | undefined): CatalogCurrency | null {
  if (!code) return null;
  return byCode.get(code.trim().toUpperCase()) ?? null;
}

/** True when `code` names a built-in currency. */
export function isCatalogCurrency(code: string | null | undefined): boolean {
  return findCurrency(code) !== null;
}

/**
 * The display symbol for a currency code — `$` for `USD`, and the code itself
 * for anything the runtime's ICU data cannot resolve (crypto tickers, custom
 * codes). Resolution and caching live in the money formatter.
 */
export function currencySymbol(code: string | null | undefined): string {
  if (!code) return "";
  return currencySymbolFor(code.trim().toUpperCase());
}

/** The catalogue name for `code`, falling back to the code itself. */
export function currencyName(code: string | null | undefined): string {
  if (!code) return "";
  return findCurrency(code)?.name ?? code.trim().toUpperCase();
}

/**
 * Case-insensitive search over code, name and symbol — the matching rule the
 * currency picker's search field uses.
 */
export function searchCatalog(query: string): CatalogCurrency[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...CURRENCY_CATALOG];
  return CURRENCY_CATALOG.filter(
    (currency) =>
      currency.code.toLowerCase().includes(needle) ||
      currency.name.toLowerCase().includes(needle) ||
      currencySymbol(currency.code).toLowerCase().includes(needle),
  );
}
