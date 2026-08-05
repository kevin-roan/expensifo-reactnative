import type { Record as DomainRecord } from "@/db/repositories/records";
import type { Wallet } from "@/db/repositories/wallets";
import {
  computeConvertedTotal,
  type CurrencyAmount,
  type RateTable,
} from "@/lib/currency";
import { formatCurrency, formatDayHeader, formatTime, type FormatSettings } from "@/lib/format";
import { groupRecordsByDay, isTransfer, summariseRecords } from "@/lib/recordFilters";

import type { AmountDirection, DayGroupView, RecordRowView, SummaryView } from "./types";

/**
 * Domain records → the pre-formatted view models the components print.
 *
 * Every total goes through {@link computeConvertedTotal} so a list spanning
 * several wallet currencies still adds up to one figure in the main currency,
 * and every amount is labelled with the currency of the wallet it belongs to.
 */

export type ViewContext = {
  settings: FormatSettings;
  rates: RateTable;
  /** Wallet id → its currency code. */
  currencyByWallet: Record<number, string | null>;
  walletNames: Record<number, string>;
  /** `homepageRecordNotesVisibleRows`: 0 hides notes entirely. */
  noteRows: number;
  showTags: boolean;
  showWallet: boolean;
  /** `colorizeAmounts`: off strips the direction tint and its arrow. */
  colorize: boolean;
};

const directionOf = (record: DomainRecord): AmountDirection => {
  if (isTransfer(record)) return "neutral";
  const kind = record.category?.kind ?? (record.value >= 0 ? "income" : "expense");
  return kind === "income" ? "income" : "expense";
};

/** The direction an amount is drawn with, once the preference has its say. */
const shownDirection = (
  direction: AmountDirection,
  context: ViewContext,
): AmountDirection => (context.colorize ? direction : "neutral");

/** The currency an amount is denominated in — the destination end of a transfer view. */
function currencyOf(record: DomainRecord, context: ViewContext): string | null {
  const walletId = record.isDestinationTransferView
    ? record.transferWalletId
    : record.walletId;
  const own = walletId === null ? undefined : context.currencyByWallet[walletId];
  return own ?? context.settings.mainCurrency;
}

const pairsOf = (records: readonly DomainRecord[], context: ViewContext): CurrencyAmount[] =>
  records.map((record) => ({ currency: currencyOf(record, context), amount: record.value }));

/** A signed total, converted and labelled with the currency it ended up in. */
function totalLabel(
  records: readonly DomainRecord[],
  context: ViewContext,
  absolute = false,
): string {
  const pairs = pairsOf(records, context).map((pair) =>
    absolute ? { ...pair, amount: Math.abs(pair.amount) } : pair,
  );
  const { total, currency } = computeConvertedTotal(
    pairs,
    context.settings.mainCurrency,
    context.rates,
  );
  return formatCurrency(total, currency, context.settings);
}

function walletLabelOf(record: DomainRecord, context: ViewContext): string | null {
  if (!context.showWallet || record.isFutureRecord || record.walletId === null) return null;
  const source = context.walletNames[record.walletId];
  if (!source) return null;
  const destination =
    record.transferWalletId === null ? null : context.walletNames[record.transferWalletId];
  return destination ? `${source} → ${destination}` : source;
}

function buildRow(record: DomainRecord, context: ViewContext): RecordRowView {
  const title = record.title?.trim();
  const note = record.description?.trim();
  return {
    id: record.id,
    key: `${record.id}-${record.utcDate.getTime()}`,
    title: title && title.length > 0 ? title : (record.category?.name ?? ""),
    icon: isTransfer(record) ? "transfer" : (record.category?.icon ?? "note"),
    amountLabel: formatCurrency(
      Math.abs(record.value),
      currencyOf(record, context),
      context.settings,
    ),
    direction: shownDirection(directionOf(record), context),
    isTransfer: isTransfer(record),
    isRecurring: record.recurrenceId !== null,
    isFuture: record.isFutureRecord === true,
    timeLabel: formatTime(record.utcDate, context.settings),
    noteLabel: context.noteRows > 0 && note ? note : null,
    noteLines: context.noteRows,
    walletLabel: walletLabelOf(record, context),
    tags: context.showTags ? record.tags : [],
  };
}

/** Day groups, newest first, each carrying its own converted total. */
export function buildDayGroups(
  records: readonly DomainRecord[],
  context: ViewContext,
): DayGroupView[] {
  return groupRecordsByDay([...records]).map((day) => {
    const parts = formatDayHeader(day.date, context.settings);
    const spendable = day.records.filter((record) => !isTransfer(record));
    return {
      key: day.key,
      dayLabel: parts.day,
      weekdayLabel: parts.weekday,
      monthYearLabel: parts.monthYear,
      totalLabel: totalLabel(spendable, context),
      totalDirection: shownDirection(
        day.total > 0 ? "income" : day.total < 0 ? "expense" : "neutral",
        context,
      ),
      records: day.records.map((record) => buildRow(record, context)),
    };
  });
}

/** The income / expenses / balance box, transfers excluded throughout. */
export function buildSummary(
  records: readonly DomainRecord[],
  wallets: readonly Wallet[],
  walletLabel: string,
  context: ViewContext,
): SummaryView {
  const spendable = records.filter((record) => !isTransfer(record));
  const income = spendable.filter((record) => directionOf(record) === "income");
  const expenses = spendable.filter((record) => directionOf(record) === "expense");
  const { balance } = summariseRecords([...records]);

  const walletTotal = computeConvertedTotal(
    wallets.map((wallet) => ({ currency: wallet.currency, amount: wallet.balance })),
    context.settings.mainCurrency,
    context.rates,
  );

  return {
    incomeLabel: totalLabel(income, context, true),
    expenseLabel: totalLabel(expenses, context, true),
    balanceLabel: totalLabel(spendable, context),
    balanceDirection: shownDirection(
      balance > 0 ? "income" : balance < 0 ? "expense" : "neutral",
      context,
    ),
    colorize: context.colorize,
    walletLabel,
    walletBalanceLabel: formatCurrency(
      walletTotal.total,
      walletTotal.currency,
      context.settings,
    ),
  };
}
