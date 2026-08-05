import { suggestRecordTitles, type RecordCategory } from "@/db/repositories/records";
import { useDbQuery } from "@/hooks/useDbQuery";
import { usePreference } from "@/store/preferences";

const NONE: string[] = [];

/**
 * Titles already used in the chosen category that contain what has been typed.
 *
 * The reference only autocompletes once something has been typed and only when
 * `enableRecordNameSuggestions` is on; an exact hit is dropped, since offering
 * the word the user has just finished typing helps nobody.
 */
export function useTitleSuggestions(
  category: RecordCategory | null,
  text: string,
): string[] {
  const enabled = usePreference("recordNameSuggestions");
  const search = text.trim();
  const active = enabled && search.length > 0 && category !== null;

  const { data } = useDbQuery(
    () => (active ? suggestRecordTitles(search, category.name) : Promise.resolve(NONE)),
    ["records"],
    [active, search, category?.name],
  );

  if (!active || data === undefined) return NONE;
  return data.filter((title) => title.toLowerCase() !== search.toLowerCase()).slice(0, 5);
}
