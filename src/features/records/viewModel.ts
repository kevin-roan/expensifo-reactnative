import type { Record as DomainRecord } from "@/db/repositories/records";
import { formatAmount, formatDayHeader, formatTime, type FormatSettings } from "@/lib/format";
import { groupRecordsByDay, summariseRecords } from "@/lib/recordFilters";

import type { AmountDirection, DayGroupView, RecordRowView, SummaryView } from "./types";

/** Domain records → the pre-formatted view models the components print. */

export type ViewContext = {
  settings: FormatSettings;
  /** `homepageRecordNotesVisibleRows`: 0 hides notes entirely. */
  noteRows: number;
  showTags: boolean;
  /** `colorizeAmounts`: off strips the direction tint and its arrow. */
  colorize: boolean;
};

const directionOf = (record: DomainRecord): AmountDirection => {
  const kind = record.category?.kind ?? (record.value >= 0 ? "income" : "expense");
  return kind === "income" ? "income" : "expense";
};

/** The direction an amount is drawn with, once the preference has its say. */
const shownDirection = (
  direction: AmountDirection,
  context: ViewContext,
): AmountDirection => (context.colorize ? direction : "neutral");

const sumOf = (records: readonly DomainRecord[], absolute: boolean): number =>
  records.reduce(
    (total, record) => total + (absolute ? Math.abs(record.value) : record.value),
    0,
  );

/** A signed total, as a plain formatted number. */
function totalLabel(
  records: readonly DomainRecord[],
  context: ViewContext,
  absolute = false,
): string {
  return formatAmount(sumOf(records, absolute), context.settings);
}

function buildRow(record: DomainRecord, context: ViewContext): RecordRowView {
  const title = record.title?.trim();
  const note = record.description?.trim();
  return {
    id: record.id,
    key: `${record.id}-${record.utcDate.getTime()}`,
    title: title && title.length > 0 ? title : (record.category?.name ?? ""),
    icon: record.category?.icon ?? "note",
    amountLabel: formatAmount(Math.abs(record.value), context.settings),
    direction: shownDirection(directionOf(record), context),
    isRecurring: record.recurrenceId !== null,
    isFuture: record.isFutureRecord === true,
    patternId: record.recurrenceId,
    utcMillis: record.utcDate.getTime(),
    timeLabel: formatTime(record.utcDate, context.settings),
    noteLabel: context.noteRows > 0 && note ? note : null,
    noteLines: context.noteRows,
    tags: context.showTags ? record.tags : [],
  };
}

/** Day groups, newest first, each carrying its own total. */
export function buildDayGroups(
  records: readonly DomainRecord[],
  context: ViewContext,
): DayGroupView[] {
  return groupRecordsByDay([...records]).map((day) => {
    const parts = formatDayHeader(day.date, context.settings);
    const total = sumOf(day.records, false);
    return {
      key: day.key,
      dayLabel: parts.day,
      weekdayLabel: parts.weekday,
      monthYearLabel: parts.monthYear,
      totalLabel: formatAmount(total, context.settings),
      totalDirection: shownDirection(
        total > 0 ? "income" : total < 0 ? "expense" : "neutral",
        context,
      ),
      records: day.records.map((record) => buildRow(record, context)),
    };
  });
}

/** The income / expenses / balance box above the list. */
export function buildSummary(
  records: readonly DomainRecord[],
  context: ViewContext,
): SummaryView {
  const income = records.filter((record) => directionOf(record) === "income");
  const expenses = records.filter((record) => directionOf(record) === "expense");
  const { balance } = summariseRecords([...records]);

  return {
    incomeLabel: totalLabel(income, context, true),
    expenseLabel: totalLabel(expenses, context, true),
    balanceLabel: totalLabel(records, context),
    balanceDirection: shownDirection(
      balance > 0 ? "income" : balance < 0 ? "expense" : "neutral",
      context,
    ),
    colorize: context.colorize,
  };
}
