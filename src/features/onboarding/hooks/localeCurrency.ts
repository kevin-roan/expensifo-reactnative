/**
 * The currency a first run should open on.
 *
 * `Intl` exposes the device's locale but never the currency of its region, so
 * the region subtag is mapped here. The table only carries codes the catalogue
 * knows — anything else would preselect a currency the picker cannot show — and
 * an unknown or region-less locale falls back to `USD`.
 *
 * `formatToParts` is deliberately untouched: Hermes does not ship it.
 */

import { isCatalogCurrency } from "@/lib/currencyCatalog";

/** The fallback when the region is unknown, absent or unmapped. */
export const FALLBACK_CURRENCY = "USD";

/** ISO 3166 region → ISO 4217 code, restricted to catalogue currencies. */
const REGION_CURRENCY: Readonly<Record<string, string>> = {
  AE: "AED", AL: "ALL", AM: "AMD", AR: "ARS", AT: "EUR", AU: "AUD", AZ: "AZN",
  BA: "BAM", BD: "BDT", BE: "EUR", BG: "BGN", BH: "BHD", BN: "BND", BO: "BOB",
  BR: "BRL", BY: "BYN", CA: "CAD", CH: "CHF", CL: "CLP", CN: "CNY", CO: "COP",
  CY: "EUR", CZ: "CZK", DE: "EUR", DK: "DKK", DO: "DOP", DZ: "DZD", EE: "EUR",
  EG: "EGP", ES: "EUR", ET: "ETB", FI: "EUR", FR: "EUR", GB: "GBP", GE: "GEL",
  GH: "GHS", GR: "EUR", GT: "GTQ", HK: "HKD", HR: "EUR", HU: "HUF", ID: "IDR",
  IE: "EUR", IL: "ILS", IN: "INR", IQ: "IQD", IR: "IRR", IS: "ISK", IT: "EUR",
  JO: "JOD", JP: "JPY", KE: "KES", KH: "KHR", KR: "KRW", KW: "KWD", KZ: "KZT",
  LK: "LKR", LT: "EUR", LU: "EUR", LV: "EUR", MA: "MAD", MD: "MDL", MK: "MKD",
  MM: "MMK", MT: "EUR", MX: "MXN", MY: "MYR", NG: "NGN", NL: "EUR", NO: "NOK",
  NP: "NPR", NZ: "NZD", OM: "OMR", PE: "PEN", PH: "PHP", PK: "PKR", PL: "PLN",
  PT: "EUR", PY: "PYG", QA: "QAR", RO: "RON", RS: "RSD", RU: "RUB", SA: "SAR",
  SE: "SEK", SG: "SGD", SI: "EUR", SK: "EUR", TH: "THB", TN: "TND", TR: "TRY",
  TW: "TWD", TZ: "TZS", UA: "UAH", UG: "UGX", US: "USD", UY: "UYU", UZ: "UZS",
  VN: "VND", ZA: "ZAR",
};

/** The device's BCP 47 locale, e.g. `en-US` or `sr-Latn-RS`. */
function deviceLocale(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale || "";
  } catch {
    return "";
  }
}

/**
 * The two-letter region subtag of a BCP 47 tag, upper-cased.
 *
 * Only the subtag in the region's own position counts. Scanning for "the first
 * two-letter subtag" reads an extension key as a region — `en-u-ca-gregory`
 * would answer `CA` and preselect Canadian dollars — so everything from the
 * first singleton subtag (`-u-`, `-t-`, `-x-`) on is dropped first, and the
 * region is then taken from directly after the language, or after the
 * four-letter script when one is present.
 */
function regionOf(locale: string): string | null {
  const subtags = locale.replace(/_/g, "-").split("-");
  const extension = subtags.findIndex((subtag, index) => index > 0 && subtag.length === 1);
  const core = extension === -1 ? subtags : subtags.slice(0, extension);
  const candidate = core[1] && /^[A-Za-z]{4}$/.test(core[1]) ? core[2] : core[1];
  return candidate && /^[A-Za-z]{2}$/.test(candidate) ? candidate.toUpperCase() : null;
}

/**
 * The currency to preselect on a first run. Also the value a skipped currency
 * step persists, so the app is never left without a main currency.
 */
export function deviceCurrencyCode(): string {
  const region = regionOf(deviceLocale());
  const code = region ? REGION_CURRENCY[region] : undefined;
  return code && isCatalogCurrency(code) ? code : FALLBACK_CURRENCY;
}
