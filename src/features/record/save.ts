import type { RecordInput } from "@/db/repositories/records";
import type { RecurringPatternInput } from "@/db/repositories/recurring";
import type { Wallet } from "@/db/repositories/wallets";
import { buildRateTable, convertAmount } from "@/lib/currency";
import { formatAmount, type FormatSettings } from "@/lib/format";
import { deviceTimezone } from "@/lib/recordFilters";

import type { RecordDraft } from "./types";

/** The currency context a transfer needs to decide whether to convert. */
export type TransferContext = {
  source: Wallet | null;
  destination: Wallet | null;
  rates: Record<string, number>;
  mainCurrency: string | null;
  settings: FormatSettings;
};

/** The instant the wall-clock draft refers to, with the time dropped if unset. */
export function draftInstant(draft: RecordDraft): Date {
  const { date, hasTime } = draft;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hasTime ? date.getHours() : 0,
    hasTime ? date.getMinutes() : 0,
  );
}

/**
 * The amount ARRIVING in the destination wallet — set only when the two
 * wallets hold different currencies. Same currency means the destination
 * receives `ABS(value)` and the column stays NULL.
 */
export function transferValueFor(amount: number, context: TransferContext): number | null {
  const { source, destination, rates, mainCurrency } = context;
  if (!source || !destination) return null;
  const from = source.currency;
  const to = destination.currency;
  if (!from || !to || from === to) return null;
  return convertAmount(
    Math.abs(amount),
    from,
    to,
    buildRateTable(rates, mainCurrency),
    mainCurrency,
  );
}

/**
 * The reference records the conversion in the note when a cross-currency
 * transfer is first created, so the figures survive a later rate change.
 */
export function transferNote(
  note: string,
  amount: number,
  converted: number | null,
  context: TransferContext,
): string {
  const from = context.source?.currency;
  const to = context.destination?.currency;
  if (converted === null || !from || !to) return note;

  const settings = context.settings;
  const left = formatAmount(Math.abs(amount), settings, { currencyCode: from });
  const right = formatAmount(converted, settings, { currencyCode: to });
  const rate = convertAmount(
    1,
    from,
    to,
    buildRateTable(context.rates, context.mainCurrency),
    context.mainCurrency,
  );
  const rateText =
    rate === null ? "" : ` (1 ${from} = ${formatAmount(rate, settings, { currencyCode: to })} ${to})`;
  const line = `${left} → ${right}${rateText}`;

  const existing = note.trim();
  if (existing.length === 0) return line;
  return existing.includes(line) ? existing : `${existing}\n${line}`;
}

const orNull = (text: string): string | null => {
  const trimmed = text.trim();
  return trimmed.length === 0 ? null : trimmed;
};

/** The draft as the records repository wants it. The sign is derived there. */
export function toRecordInput(
  draft: RecordDraft,
  amount: number,
  profileId: number,
  transferValue: number | null,
  recurrenceId: string | null,
): RecordInput | null {
  if (draft.category === null) return null;
  return {
    amount,
    title: orNull(draft.title),
    description: orNull(draft.note),
    category: draft.category,
    tags: draft.tags,
    utcDate: draftInstant(draft),
    timezone: deviceTimezone(),
    recurrenceId,
    walletId: draft.walletId,
    transferWalletId: draft.destinationWalletId,
    transferValue,
    profileId,
  };
}

/** The same draft as a recurring template. */
export function toPatternInput(
  draft: RecordDraft,
  amount: number,
  transferValue: number | null,
): RecurringPatternInput | null {
  if (draft.category === null || draft.period === null) return null;
  const custom = draft.period === "custom";
  return {
    value: amount,
    title: orNull(draft.title),
    description: orNull(draft.note),
    categoryName: draft.category.name,
    categoryKind: draft.category.kind,
    datetime: draftInstant(draft),
    timezone: deviceTimezone(),
    endDate: draft.endDate,
    period: draft.period,
    customIntervalValue: custom ? draft.customIntervalValue : null,
    customIntervalUnit: custom ? draft.customIntervalUnit : null,
    tags: draft.tags,
    walletId: draft.walletId,
    transferWalletId: draft.destinationWalletId,
    transferValue,
  };
}
