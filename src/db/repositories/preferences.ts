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

import { getDatabase, queryAll } from "../client";
import { invalidate } from "../events";
import { localeSeparators as readLocaleSeparators } from "@/lib/intl";
// The skin catalogue, not the provider — `@/theme` pulls in the store, which
// reads this file back.
import { THEME_SKINS } from "@/theme/colors";
import {
  AMOUNT_FONTS,
  AMOUNT_FONT_DEFAULT,
  resolveAmountFontId,
  resolveUiFontId,
  UI_FONTS,
  UI_FONT_DEFAULT,
} from "@/theme/fonts";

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
  /**
   * Maps a stored value the catalogue no longer offers onto one it does — an
   * option list that changed shape (the font pickers, once indices) reads back
   * as a supported value instead of forcing a migration.
   */
  normalize?: (value: T) => T;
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

/**
 * The languages the reference's dropdown offers, labelled in each language's
 * own name, with "System" deferring to the device locale.
 */
export const LANGUAGE_OPTIONS: readonly PreferenceOption<string>[] = [
  { value: "system", label: "System" },
  { value: "ar-SA", label: "Arabic (Saudi Arabia)" },
  { value: "ca", label: "Catalan" },
  { value: "da", label: "Dansk" },
  { value: "de", label: "Deutsch" },
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "hr", label: "hrvatski (Hrvatska)" },
  { value: "it", label: "Italiano" },
  { value: "ja", label: "日本語" },
  { value: "el", label: "Ελληνικά" },
  { value: "or-IN", label: "ଓଡ଼ିଆ (ଭାରତ)" },
  { value: "pl", label: "polski (Polska)" },
  { value: "pt-BR", label: "Português (Brazil)" },
  { value: "pt-PT", label: "Português (Portugal)" },
  { value: "ru", label: "Pусский язык" },
  { value: "tr", label: "Türkçe" },
  { value: "ta-IN", label: "தமிழ் (இந்தியா)" },
  { value: "uk-UA", label: "Україна" },
  { value: "vec-IT", label: "Veneto" },
  { value: "zh-CN", label: "简化字" },
  { value: "hy", label: "Հայերեն" },
];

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
  /**
   * The reference's "Colors" dropdown. Each index selects a theme skin: the
   * monochrome tones the product ships with, then the colours — options are
   * read straight off `THEME_SKINS` so the two lists cannot drift.
   */
  themeColor: define<number>({
    key: "themeColor",
    type: "number",
    fallback: 0,
    options: THEME_SKINS.map((skin, index) => ({ value: index, label: skin.label })),
  }),
  /**
   * Interface font — a family id from the vendored catalogue, not an index:
   * the list is sorted for reading, so a position is not a stable identity.
   * Values written by the earlier index-based setting still resolve, so the
   * new key needs no migration.
   */
  appFont: define<string>({
    key: "appFont",
    type: "string",
    fallback: UI_FONT_DEFAULT,
    options: UI_FONTS.map((font) => ({ value: font.id, label: font.label })),
    normalize: resolveUiFontId,
  }),
  /** Money font. Every option is monospaced — amounts must stay in column. */
  amountFont: define<string>({
    key: "amountFont",
    type: "string",
    fallback: AMOUNT_FONT_DEFAULT,
    options: AMOUNT_FONTS.map((font) => ({ value: font.id, label: font.label })),
    normalize: resolveAmountFontId,
  }),
  /** Motion level, applied to every duration token — see `MOTION_LEVELS`. */
  animationLevel: define<number>({
    key: "animationLevel",
    type: "number",
    fallback: 0,
    options: [
      { value: 0, label: "Full" },
      { value: 1, label: "Reduced" },
      { value: 2, label: "Off" },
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

  /* Localization */
  /**
   * The Intl locale, as a BCP-47 tag ("system" defers to the device). Labels
   * and tags mirror the reference's language dropdown. Only Intl output —
   * dates, month names, separators — follows it; UI copy stays English.
   */
  language: define<string>({
    key: "languageLocale",
    type: "string",
    fallback: "system",
    options: LANGUAGE_OPTIONS,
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
   * The in-app keypad's three appearance choices. These are the keypad's own
   * shades, not the theme's, so they hold whichever skin is in force — only
   * "Default" follows the theme.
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
  const value = decodeRaw(definition, raw);
  return definition.normalize ? definition.normalize(value) : value;
}

function decodeRaw<T extends PreferenceScalar>(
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

/** Drops every stored row, so all preferences fall back to their defaults. */
export async function resetAllPreferences(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM preferences", []);
  invalidate("preferences");
}
