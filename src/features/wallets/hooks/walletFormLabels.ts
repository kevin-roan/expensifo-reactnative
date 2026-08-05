import type { EnabledCurrency } from "@/db/repositories/currencies";
import { currencyName, currencySymbol } from "@/lib/currencyCatalog";

import type { CurrencyOption } from "../types";
import { NO_CURRENCY_LABEL } from "./walletViewModels";

/** "<symbol>  <CODE> - <Name>", or the "no currency" caption. */
export function currencyRowLabel(
  code: string | null,
  enabled: readonly EnabledCurrency[],
): string {
  if (!code) return NO_CURRENCY_LABEL;
  const known = enabled.find((entry) => entry.code === code);
  const symbol = known?.symbol ?? currencySymbol(code);
  const name = known?.name ?? currencyName(code);
  return `${symbol}  ${code} - ${name}`;
}

/** The enabled currencies as the picker lists them. */
export function toCurrencyOptions(
  enabled: readonly EnabledCurrency[],
): CurrencyOption[] {
  return enabled.map((entry) => ({
    code: entry.code,
    name: entry.name,
    symbol: entry.symbol,
  }));
}

/** Case-insensitive match over code, name and symbol. */
export function filterCurrencyOptions(
  options: readonly CurrencyOption[],
  query: string,
): CurrencyOption[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return [...options];
  return options.filter(
    (option) =>
      option.code.toLowerCase().includes(needle) ||
      option.name.toLowerCase().includes(needle) ||
      option.symbol.toLowerCase().includes(needle),
  );
}
