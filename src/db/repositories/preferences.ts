/**
 * The preference catalogue and its persistence.
 *
 * Every user preference lives in the `preferences` key/value table. This file
 * is the single source of truth for what a preference IS: its storage key, its
 * type, its default value and — where the setting is a choice — the options a
 * picker may offer with the label to render for each.
 *
 * Two defaults are derived from the device locale rather than fixed, so they
 * are declared as thunks and resolved lazily: a missing row means "still on the
 * default", which lets a locale change take effect without a migration.
 */

import { getDatabase, execute, queryAll } from "../client";
import { invalidate } from "../events";
import { localeSeparators as readLocaleSeparators } from "@/lib/intl";

export type PreferenceScalar = boolean | number | string;

export type PreferenceOption<T extends PreferenceScalar> = {
  value: T;
  label: string;
};

export type PreferenceDefinition<T extends PreferenceScalar> = {
  /** Column value of `preferences.key`. */
  key: string;
  type: "boolean" | "number" | "string";
  /** A thunk when the default depends on the device locale. */
  fallback: T | (() => T);
  options?: readonly PreferenceOption<T>[];
};

const define = <T extends PreferenceScalar>(
  definition: PreferenceDefinition<T>,
): PreferenceDefinition<T> => definition;

/* -------------------------------------------------------------------------- */
/* Locale-derived defaults                                                     */
/* -------------------------------------------------------------------------- */

let localeSeparators: { decimal: string; group: string } | null = null;

/** The separators the device's own number formatting uses. Resolved once. */
function getLocaleSeparators(): { decimal: string; group: string } {
  if (localeSeparators) return localeSeparators;
  localeSeparators = readLocaleSeparators();
  return localeSeparators;
}

const localeDecimalSeparator = (): string => getLocaleSeparators().decimal;
const localeGroupSeparator = (): string => getLocaleSeparators().group;

/* -------------------------------------------------------------------------- */
/* Option sets                                                                 */
/* -------------------------------------------------------------------------- */

const numeric = (values: readonly number[]): readonly PreferenceOption<number>[] =>
  values.map((value) => ({ value, label: String(value) }));

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

export const DECIMAL_SEPARATOR_OPTIONS: readonly PreferenceOption<string>[] = [
  { value: ".", label: "Dot" },
  { value: ",", label: "Comma" },
];

export const GROUP_SEPARATOR_OPTIONS: readonly PreferenceOption<string>[] = [
  { value: "", label: "None" },
  { value: ".", label: "Dot" },
  { value: ",", label: "Comma" },
  { value: "\u00A0", label: "Space" },
  { value: "_", label: "Underscore" },
  { value: "'", label: "Apostrophe" },
];

/**
 * Group separators a picker may offer: never the current decimal separator,
 * always including the value in use — a locale can resolve to a separator the
 * fixed list does not carry.
 */
export function groupSeparatorOptions(
  decimalSeparator: string,
  current: string,
): PreferenceOption<string>[] {
  const options = GROUP_SEPARATOR_OPTIONS.filter(
    (option) => option.value !== decimalSeparator,
  );
  if (options.some((option) => option.value === current)) return options;
  return [...options, { value: current, label: current }];
}

/* -------------------------------------------------------------------------- */
/* The catalogue                                                               */
/* -------------------------------------------------------------------------- */

export const PREFERENCES = {
  /* Appearance */
  themeMode: define<number>({
    key: "themeMode",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "System" },
      { value: 1, label: "Light" },
      { value: 2, label: "Dark" },
    ],
  }),
  colorizeAmounts: define<boolean>({
    key: "colorizeAmounts",
    type: "boolean",
    fallback: false,
  }),
  simplifyHomeAppBar: define<boolean>({
    key: "simplifyHomeAppBar",
    type: "boolean",
    fallback: false,
  }),

  /* Number formatting */
  decimalSeparator: define<string>({
    key: "decimalSeparator",
    type: "string",
    fallback: localeDecimalSeparator,
    options: DECIMAL_SEPARATOR_OPTIONS,
  }),
  groupSeparator: define<string>({
    key: "groupSeparator",
    type: "string",
    fallback: localeGroupSeparator,
    options: GROUP_SEPARATOR_OPTIONS,
  }),
  decimalDigits: define<number>({
    key: "numDecimalDigits",
    type: "number",
    fallback: 2,
    options: numeric(range(0, 8)),
  }),
  overwriteDotWithComma: define<boolean>({
    key: "overwriteDotValueWithComma",
    type: "boolean",
    fallback: () => localeDecimalSeparator() === ",",
  }),
  overwriteCommaWithDot: define<boolean>({
    key: "overwriteCommaValueWithDot",
    type: "boolean",
    fallback: () => localeDecimalSeparator() === ".",
  }),
  autoDecimalShift: define<boolean>({
    key: "amountInputAutoDecimalShift",
    type: "boolean",
    fallback: false,
  }),

  /* Currency */
  currencySymbolPosition: define<number>({
    key: "currencySymbolPosition",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Default" },
      { value: 1, label: "Left" },
      { value: 2, label: "Right" },
    ],
  }),
  currencySymbolSpacing: define<number>({
    key: "currencySymbolSpacing",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "With space" },
      { value: 1, label: "Without space" },
    ],
  }),
  showCurrencySymbol: define<boolean>({
    key: "showCurrencySymbol",
    type: "boolean",
    fallback: true,
  }),
  /** Main currency, as an ISO code. Empty means "not chosen yet". */
  defaultCurrency: define<string>({
    key: "defaultCurrency",
    type: "string",
    fallback: "",
  }),

  /* Dates */
  dateFormat: define<string>({
    key: "dateFormat",
    type: "string",
    fallback: "system",
    options: [
      { value: "system", label: "System" },
      { value: "dd/MM/yyyy", label: "31/01/2020" },
      { value: "MM/dd/yyyy", label: "01/31/2020" },
      { value: "yyyy-MM-dd", label: "2020-01-31" },
      { value: "d MMM yyyy", label: "31 Jan 2020" },
      { value: "MMM d, yyyy", label: "Jan 31, 2020" },
    ],
  }),
  firstDayOfWeek: define<number>({
    key: "firstDayOfWeek",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "System" },
      { value: 1, label: "Monday" },
      { value: 6, label: "Saturday" },
      { value: 7, label: "Sunday" },
    ],
  }),

  /* Homepage */
  homepageTimeInterval: define<number>({
    key: "homepageTimeInterval",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Records of the current month" },
      { value: 1, label: "Records of the current year" },
      { value: 2, label: "All records" },
      { value: 3, label: "Records of the current week" },
    ],
  }),
  homepageMonthStartDay: define<number>({
    key: "homepageRecordsMonthStartDay",
    type: "number",
    fallback: 1,
    options: range(1, 31).map((day) => ({ value: day, label: `Day ${day}` })),
  }),
  overviewWidgetInterval: define<number>({
    key: "homepageOverviewWidgetTimeInterval",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Displayed records" },
      { value: 1, label: "Records of the current month" },
      { value: 2, label: "Records of the current year" },
      { value: 3, label: "All records" },
    ],
  }),
  recordNoteVisibleRows: define<number>({
    key: "homepageRecordNotesVisibleRows",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Don't show" },
      { value: 1, label: "Show at most one row" },
      { value: 2, label: "Show at most two rows" },
      { value: 3, label: "Show at most three rows" },
      { value: 1000, label: "Show all rows" },
    ],
  }),
  visualiseTagsInMainPage: define<boolean>({
    key: "visualiseTagsInMainPage",
    type: "boolean",
    fallback: true,
  }),
  showWalletInRecordList: define<boolean>({
    key: "showWalletInRecordList",
    type: "boolean",
    fallback: false,
  }),
  showFutureRecords: define<boolean>({
    key: "showFutureRecords",
    type: "boolean",
    fallback: true,
  }),

  /* Backup */
  enableAutomaticBackup: define<boolean>({
    key: "enableAutomaticBackup",
    type: "boolean",
    fallback: false,
  }),
  backupRetentionPeriod: define<string>({
    key: "backupRetentionIntervalIndex",
    type: "string",
    fallback: "never",
    options: [
      { value: "never", label: "Never delete" },
      { value: "weekly", label: "Weekly" },
      { value: "monthly", label: "Monthly" },
    ],
  }),

  /* Record entry */
  restoreAmountOnDelete: define<boolean>({
    key: "restoreAmountOnDelete",
    type: "boolean",
    fallback: true,
  }),
  recordNameSuggestions: define<boolean>({
    key: "enableRecordNameSuggestions",
    type: "boolean",
    fallback: true,
  }),
  amountInputKeyboardType: define<number>({
    key: "amountInputKeyboardType",
    type: "number",
    fallback: 2,
    options: [
      { value: 0, label: "Phone keyboard (with math symbols)" },
      { value: 1, label: "Number keyboard" },
      { value: 2, label: "In-app keyboard" },
    ],
  }),
  inAppKeyboardScale: define<number>({
    key: "inAppKeyboardScale",
    type: "number",
    fallback: 1,
    options: [
      { value: 0, label: "Small" },
      { value: 1, label: "Medium" },
      { value: 2, label: "Large" },
    ],
  }),
  /**
   * The in-app keypad's three appearance choices. The reference offers tinted
   * options here; the palette is monochrome, so each index resolves to a shade
   * rather than a hue.
   */
  inAppKeyboardBackgroundColor: define<number>({
    key: "inAppKeyboardBackgroundColorIndex",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Default" },
      { value: 1, label: "Black" },
      { value: 2, label: "White" },
      { value: 3, label: "Grey" },
      { value: 4, label: "Light grey" },
      { value: 5, label: "Page background" },
    ],
  }),
  inAppKeyboardButtonColor: define<number>({
    key: "inAppKeyboardButtonColorIndex",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Default" },
      { value: 1, label: "Black" },
      { value: 2, label: "White" },
      { value: 3, label: "Light grey" },
      { value: 4, label: "Dark grey" },
    ],
  }),
  inAppKeyboardTextColor: define<number>({
    key: "inAppKeyboardTextColorIndex",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Auto" },
      { value: 1, label: "White" },
      { value: 2, label: "Black" },
    ],
  }),

  /* Statistics */
  statisticsPieChartCategoryCount: define<number>({
    key: "statisticsPieChartNumberOfCategoriesToDisplay",
    type: "number",
    fallback: 4,
    options: [
      ...numeric([4, 5, 6, 8, 10]),
      { value: 999, label: "All" },
    ],
  }),
  statisticsPieChartUseCategoryColors: define<boolean>({
    key: "statisticsPieChartUseCategoryColors",
    type: "boolean",
    fallback: false,
  }),

  /* List ordering */
  categoryListSortOption: define<number>({
    key: "defaultCategoryListSortOption",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Custom order" },
      { value: 1, label: "Last used" },
      { value: 2, label: "Most used" },
      { value: 3, label: "Alphabetical" },
    ],
  }),
  walletListSortOption: define<number>({
    key: "defaultWalletListSortOption",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Custom order" },
      { value: 1, label: "Name" },
      { value: 2, label: "Balance, lowest first" },
      { value: 3, label: "Balance, highest first" },
    ],
  }),

  /* First run */
  /**
   * True once the setup flow has been walked. Absent — the fresh-install case —
   * means "not yet", so the root layout shows onboarding instead of the tabs.
   */
  onboardingCompleted: define<boolean>({
    key: "onboardingCompleted",
    type: "boolean",
    fallback: false,
  }),

  /** The profile every scoped query filters by. Empty until one is chosen. */
  activeProfileId: define<string>({
    key: "activeProfileId",
    type: "string",
    fallback: "",
  }),
} as const;

export type PreferenceKey = keyof typeof PREFERENCES;

export type PreferenceValue<K extends PreferenceKey> =
  (typeof PREFERENCES)[K] extends PreferenceDefinition<infer T> ? T : never;

export type Preferences = { [K in PreferenceKey]: PreferenceValue<K> };

const PREFERENCE_KEYS = Object.keys(PREFERENCES) as PreferenceKey[];

/** Storage key → catalogue key, for decoding a table scan. */
const BY_STORAGE_KEY = new Map<string, PreferenceKey>(
  PREFERENCE_KEYS.map((key) => [PREFERENCES[key].key, key]),
);

/* -------------------------------------------------------------------------- */
/* Encoding                                                                    */
/* -------------------------------------------------------------------------- */

function defaultOf<T extends PreferenceScalar>(
  definition: PreferenceDefinition<T>,
): T {
  const { fallback } = definition;
  return typeof fallback === "function" ? fallback() : fallback;
}

function encode(value: PreferenceScalar): string {
  if (typeof value === "boolean") return value ? "true" : "false";
  return String(value);
}

function decode<T extends PreferenceScalar>(
  definition: PreferenceDefinition<T>,
  raw: string,
): T {
  if (definition.type === "boolean") {
    return (raw === "true" || raw === "1") as T;
  }
  if (definition.type === "number") {
    const parsed = Number(raw);
    return (Number.isFinite(parsed) ? parsed : defaultOf(definition)) as T;
  }
  return raw as T;
}

/** Every preference at its default, without touching the database. */
export function defaultPreferences(): Preferences {
  const result = {} as Preferences;
  for (const key of PREFERENCE_KEYS) {
    // The catalogue is heterogeneous; the mapped type restores safety outside.
    (result as Record<string, PreferenceScalar>)[key] = defaultOf(
      PREFERENCES[key] as PreferenceDefinition<PreferenceScalar>,
    );
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* Reads                                                                       */
/* -------------------------------------------------------------------------- */

async function readRow(storageKey: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM preferences WHERE key = ?",
    [storageKey],
  );
  return row ? row.value : null;
}

export async function getPreference<K extends PreferenceKey>(
  key: K,
): Promise<Preferences[K]> {
  const definition = PREFERENCES[key] as PreferenceDefinition<PreferenceScalar>;
  const raw = await readRow(definition.key);
  const value = raw === null ? defaultOf(definition) : decode(definition, raw);
  return value as Preferences[K];
}

/** Every preference, stored rows applied over the defaults. */
export async function getAllPreferences(): Promise<Preferences> {
  const rows = await queryAll<{ key: string; value: string }, [string, string]>(
    "SELECT key, value FROM preferences",
    [],
    (row) => [row.key, row.value],
  );
  const result = defaultPreferences();
  for (const [storageKey, raw] of rows) {
    const key = BY_STORAGE_KEY.get(storageKey);
    if (!key) continue;
    (result as Record<string, PreferenceScalar>)[key] = decode(
      PREFERENCES[key] as PreferenceDefinition<PreferenceScalar>,
      raw,
    );
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* Writes                                                                      */
/* -------------------------------------------------------------------------- */

const UPSERT =
  "INSERT INTO preferences (key, value) VALUES (?, ?) " +
  "ON CONFLICT(key) DO UPDATE SET value = excluded.value";

/**
 * Cross-preference invariants, resolved before anything is written:
 *
 * 1. The group separator can never equal the decimal separator — a number
 *    would be unparseable. Changing either into a collision disables grouping.
 * 2. Changing the decimal separator drops both overwrite flags, so they
 *    re-derive from the separator now in force.
 * 3. Only one overwrite flag is meaningful at a time: `dot → comma` when the
 *    decimal separator is a comma, `comma → dot` when it is a dot. The other
 *    is removed rather than left to contradict the visible setting.
 */
async function planWrite<K extends PreferenceKey>(
  key: K,
  value: Preferences[K],
): Promise<{ writes: [string, string][]; deletes: string[] }> {
  const definition = PREFERENCES[key] as PreferenceDefinition<PreferenceScalar>;
  const writes: [string, string][] = [
    [definition.key, encode(value as PreferenceScalar)],
  ];
  const deletes: string[] = [];

  if (key === "decimalSeparator") {
    const group = await getPreference("groupSeparator");
    if (group === (value as string)) writes.push([PREFERENCES.groupSeparator.key, ""]);
    deletes.push(
      PREFERENCES.overwriteDotWithComma.key,
      PREFERENCES.overwriteCommaWithDot.key,
    );
  } else if (key === "groupSeparator") {
    const decimal = await getPreference("decimalSeparator");
    if (decimal === (value as string)) writes[0] = [PREFERENCES.groupSeparator.key, ""];
  } else if (key === "overwriteDotWithComma" || key === "overwriteCommaWithDot") {
    const decimal = await getPreference("decimalSeparator");
    const meaningful =
      key === "overwriteDotWithComma" ? decimal === "," : decimal === ".";
    const other =
      key === "overwriteDotWithComma" ? "overwriteCommaWithDot" : "overwriteDotWithComma";
    deletes.push(PREFERENCES[other].key);
    if (!meaningful) {
      writes.length = 0;
      deletes.push(definition.key);
    }
  }

  return { writes, deletes };
}

export async function setPreference<K extends PreferenceKey>(
  key: K,
  value: Preferences[K],
): Promise<void> {
  const { writes, deletes } = await planWrite(key, value);
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    for (const storageKey of deletes) {
      await db.runAsync("DELETE FROM preferences WHERE key = ?", [storageKey]);
    }
    for (const [storageKey, raw] of writes) {
      await db.runAsync(UPSERT, [storageKey, raw]);
    }
  });
  invalidate("preferences");
}

/**
 * Keys a reset must survive. These are not preferences the user expressed — they
 * are facts about the install: that first-run setup already happened, and which
 * profile is open. Dropping them would restart onboarding under a settled user
 * and tear down their navigation state, which is not what "restore defaults"
 * offers to do.
 */
const RESET_EXEMPT_KEYS = ["onboardingCompleted", "activeProfileId"] as const;

/**
 * Drops every stored row, so all preferences fall back to their defaults —
 * except the install facts above, which are preserved.
 */
export async function resetAllPreferences(): Promise<void> {
  const placeholders = RESET_EXEMPT_KEYS.map(() => "?").join(", ");
  const db = await getDatabase();
  await db.runAsync(
    `DELETE FROM preferences WHERE key NOT IN (${placeholders})`,
    [...RESET_EXEMPT_KEYS],
  );
  invalidate("preferences");
}

/* -------------------------------------------------------------------------- */
/* Per-profile wallet filters                                                  */
/* -------------------------------------------------------------------------- */

export type WalletFilterScope = "home" | "wallets";

const walletFilterKey = (scope: WalletFilterScope, profileId: number): string =>
  scope === "home"
    ? `homePageWalletFilter_${profileId}`
    : `walletsTabWalletFilter_${profileId}`;

/**
 * Wallet ids the given screen is filtered to, for one profile. An empty array
 * means no filter — every wallet is included.
 */
export async function getWalletFilter(
  scope: WalletFilterScope,
  profileId: number,
): Promise<number[]> {
  const raw = await readRow(walletFilterKey(scope, profileId));
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(Number).filter((id) => Number.isFinite(id));
  } catch {
    return [];
  }
}

export async function setWalletFilter(
  scope: WalletFilterScope,
  profileId: number,
  ids: readonly number[],
): Promise<void> {
  const storageKey = walletFilterKey(scope, profileId);
  if (ids.length === 0) {
    await execute("DELETE FROM preferences WHERE key = ?", [storageKey]);
  } else {
    await execute(UPSERT, [storageKey, JSON.stringify([...ids])]);
  }
  invalidate("preferences");
}
