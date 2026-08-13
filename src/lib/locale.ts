/**
 * The effective app locale.
 *
 * The `language` preference stores either `"system"` or a BCP-47 tag from the
 * catalogue in `src/db/repositories/preferences`. This module resolves that
 * stored value to the tag every `Intl` formatter should be constructed with —
 * the single point where "System" becomes a concrete locale.
 *
 * UI copy is not translated; the locale drives Intl output only (dates,
 * month and weekday names, number separators derived from the locale).
 */

/** The value of the `language` preference that defers to the device. */
export const SYSTEM_LOCALE = "system";

/** The device's own BCP-47 locale, with a safe fallback. */
export function deviceLocale(): string {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().locale || "en-US";
  } catch {
    return "en-US";
  }
}

/**
 * Resolves the stored `language` preference to a usable BCP-47 tag:
 * `"system"` (or an empty value) means the device locale.
 */
export function resolveLocale(preference: string | undefined): string {
  if (!preference || preference === SYSTEM_LOCALE) return deviceLocale();
  return preference;
}
