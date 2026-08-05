import type { CustomIntervalUnit, RecurrentPeriod } from "@/db/enums";
import type { RecordCategory } from "@/db/repositories/records";

/**
 * What the editor is working on. `pattern` is reached from the recurring
 * screen, where the thing being edited is a template rather than a row.
 */
export type RecordEditorMode = "create" | "edit" | "pattern";

/**
 * Everything the form holds, in DOMAIN terms — the amount lives separately in
 * `useAmountInput` because it is text until it is committed.
 *
 * `date` is a wall-clock local date; the UTC instant is derived on save. The
 * amount's SIGN is never part of the draft: it comes from `category.kind`.
 */
export type RecordDraft = {
  category: RecordCategory | null;
  title: string;
  note: string;
  date: Date;
  /** False while the record is dated to a bare day, with no time of day. */
  hasTime: boolean;
  tags: string[];
  walletId: number | null;
  /** Set only on a transfer, and only ever for an expense category. */
  destinationWalletId: number | null;
  period: RecurrentPeriod | null;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
  endDate: Date | null;
};

export const emptyDraft = (): RecordDraft => ({
  category: null,
  title: "",
  note: "",
  date: new Date(),
  hasTime: true,
  tags: [],
  walletId: null,
  destinationWalletId: null,
  period: null,
  customIntervalValue: null,
  customIntervalUnit: null,
  endDate: null,
});
