/**
 * Currency conversion — pure functions, no persistence and no React.
 *
 * A stored rate means "1 unit of the currency = `rate` units of the MAIN
 * currency". Rates are therefore always expressed against the main currency,
 * and a rate table keys them as `"<FROM>_<TO>"` so a direct pair can be looked
 * up in one step.
 *
 * The reference application's fallbacks are deliberate and reproduced here
 * exactly, because the numbers on screen depend on them:
 *
 * - {@link convertAmount} returns null when no path exists, so single-amount
 *   displays fall back to showing the original amount only.
 * - {@link convertTotal} adds a raw, UNCONVERTED amount when a rate is missing
 *   rather than dropping the term, and treats currency-less amounts as already
 *   being in the target currency.
 */

/** Rates keyed `"<FROM>_<TO>"`, e.g. `{ "USD_EUR": 0.92 }`. */
export type RateTable = Record<string, number>;

/** An amount tagged with the currency it is denominated in. */
export type CurrencyAmount = {
  /** ISO code, or null/empty for "no currency". */
  currency: string | null;
  amount: number;
};

/** One row of a per-currency breakdown; `currency` is `""` for no currency. */
export type CurrencyBreakdownEntry = {
  currency: string;
  total: number;
};

/** A total together with the currency it is expressed in (null when unknown). */
export type ConvertedTotal = {
  total: number;
  /** ISO code, or null when the total carries no currency context. */
  currency: string | null;
};

/** The `"<FROM>_<TO>"` key under which a pair's rate is stored. */
export function rateKey(from: string, to: string): string {
  return `${from}_${to}`;
}

/**
 * Expands the stored per-code ratios into a pair-keyed table.
 *
 * The repository stores one ratio per currency ("to main"); every consumer of
 * {@link convertAmount} needs `"<FROM>_<TO>"` keys. The main currency itself and
 * any non-positive ratio are skipped, as the reference does when it regenerates
 * its rate map on save.
 */
export function buildRateTable(
  ratesByCode: Record<string, number>,
  mainCurrency: string | null,
): RateTable {
  const table: RateTable = {};
  if (!mainCurrency) return table;
  for (const [code, rate] of Object.entries(ratesByCode)) {
    if (code === mainCurrency) continue;
    if (!Number.isFinite(rate) || rate <= 0) continue;
    table[rateKey(code, mainCurrency)] = rate;
  }
  return table;
}

/**
 * Converts `amount` from one currency to another, or returns null when no rate
 * path exists.
 *
 * Lookup order — identity, direct, inverse, then triangulation through the main
 * currency. Every division guards its denominator so a zero rate degrades to
 * "no conversion" instead of producing Infinity.
 */
export function convertAmount(
  amount: number,
  from: string,
  to: string,
  rates: RateTable,
  mainCurrency: string | null,
): number | null {
  if (from === to) return amount;

  const direct = rates[rateKey(from, to)];
  if (direct !== undefined && Number.isFinite(direct)) return amount * direct;

  const inverse = rates[rateKey(to, from)];
  if (inverse !== undefined && Number.isFinite(inverse) && inverse !== 0) {
    return amount / inverse;
  }

  if (mainCurrency && mainCurrency !== from && mainCurrency !== to) {
    const fromMain = rates[rateKey(from, mainCurrency)];
    const toMain = rates[rateKey(to, mainCurrency)];
    if (
      fromMain !== undefined &&
      toMain !== undefined &&
      Number.isFinite(fromMain) &&
      Number.isFinite(toMain) &&
      toMain !== 0
    ) {
      return (amount * fromMain) / toMain;
    }
  }

  return null;
}

/**
 * Sums `pairs` into a single total expressed in `target`.
 *
 * Lossy by design, matching the reference: an amount with no currency, or one
 * already in `target`, is added as-is, and an amount whose rate is MISSING is
 * added UNCONVERTED rather than skipped. The result is still labelled as being
 * in `target`.
 */
export function convertTotal(
  pairs: readonly CurrencyAmount[],
  target: string,
  rates: RateTable,
): number {
  let total = 0;
  for (const { currency, amount } of pairs) {
    if (!currency || currency === target) {
      total += amount;
      continue;
    }
    const rate = rates[rateKey(currency, target)];
    total += rate !== undefined && Number.isFinite(rate) ? amount * rate : amount;
  }
  return total;
}

/** The raw, unconverted sum of every amount. */
function rawTotal(pairs: readonly CurrencyAmount[]): number {
  return pairs.reduce((sum, pair) => sum + pair.amount, 0);
}

/** The distinct non-empty currencies present in `pairs`, in first-seen order. */
function distinctCurrencies(pairs: readonly CurrencyAmount[]): string[] {
  const seen: string[] = [];
  for (const { currency } of pairs) {
    if (currency && !seen.includes(currency)) seen.push(currency);
  }
  return seen;
}

/**
 * The currency-aware total of `pairs`, with the currency it should be rendered
 * in. Branches exactly as the reference does:
 *
 * - no amounts               → 0, no currency;
 * - no currencies at all     → raw sum, labelled in the main currency;
 * - exactly one currency     → converted to main when a differing main is set,
 *                              otherwise the raw sum in that currency;
 * - several currencies       → raw unlabelled sum when no main currency is set,
 *                              otherwise converted to main.
 */
export function computeConvertedTotal(
  pairs: readonly CurrencyAmount[],
  mainCurrency: string | null,
  rates: RateTable,
): ConvertedTotal {
  if (pairs.length === 0) return { total: 0, currency: null };

  const main = mainCurrency && mainCurrency.length > 0 ? mainCurrency : null;
  const unique = distinctCurrencies(pairs);

  if (unique.length === 0) {
    return { total: rawTotal(pairs), currency: main };
  }

  if (unique.length === 1) {
    const only = unique[0];
    if (main !== null && main !== only) {
      return { total: convertTotal(pairs, main, rates), currency: main };
    }
    return { total: rawTotal(pairs), currency: only };
  }

  if (main === null) {
    return { total: rawTotal(pairs), currency: null };
  }
  return { total: convertTotal(pairs, main, rates), currency: main };
}

/**
 * Raw per-currency subtotals — never converted, so each row is exactly what the
 * user entered. The currency-less bucket (key `""`) comes first; the rest are
 * ordered by descending magnitude, which is how the breakdown sheet reads.
 */
export function buildCurrencyBreakdown(
  pairs: readonly CurrencyAmount[],
): CurrencyBreakdownEntry[] {
  const totals = new Map<string, number>();
  for (const { currency, amount } of pairs) {
    const key = currency ?? "";
    totals.set(key, (totals.get(key) ?? 0) + amount);
  }

  const entries: CurrencyBreakdownEntry[] = [];
  const noCurrency = totals.get("");
  if (noCurrency !== undefined) {
    entries.push({ currency: "", total: noCurrency });
    totals.delete("");
  }

  const rest = [...totals.entries()]
    .map(([currency, total]) => ({ currency, total }))
    .sort((a, b) => Math.abs(b.total) - Math.abs(a.total));

  return [...entries, ...rest];
}

/** True when `pairs` span more than one currency bucket, breakdown included. */
export function hasMixedCurrencies(pairs: readonly CurrencyAmount[]): boolean {
  return buildCurrencyBreakdown(pairs).length > 1;
}
