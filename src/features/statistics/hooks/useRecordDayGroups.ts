import { useMemo } from "react";

import type { Record as DomainRecord } from "@/db/repositories/records";
import type { DayGroupView } from "@/features/records/types";
import { buildDayGroups, type ViewContext } from "@/features/records/viewModel";
import { usePreference } from "@/store/preferences";

import type { StatsContext } from "../viewModel";

/**
 * The statistics "Records" grouping shows the SAME day-grouped list the home
 * tab does — the reference reuses its `RecordsDayList` there — so this borrows
 * the records feature's view model wholesale and supplies only the pieces the
 * statistics context does not carry: the list preferences.
 */
export function useRecordDayGroups(
  records: readonly DomainRecord[],
  context: StatsContext,
): DayGroupView[] {
  const noteRows = usePreference("recordNoteVisibleRows");
  const showTags = usePreference("visualiseTagsInMainPage");
  const colorize = usePreference("colorizeAmounts");

  const viewContext = useMemo<ViewContext>(
    () => ({ settings: context.settings, noteRows, showTags, colorize }),
    [context, noteRows, showTags, colorize],
  );

  return useMemo(() => buildDayGroups(records, viewContext), [records, viewContext]);
}
