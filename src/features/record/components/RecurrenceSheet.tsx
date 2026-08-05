import { recordDraft, recordEditorCopy } from "@/placeholders/record";
import { recurringPeriodOptions } from "@/placeholders/settings";

import { OptionSheet } from "./OptionSheet";

type RecurrenceSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/** Recurrence period picker. */
export function RecurrenceSheet({ visible, onClose }: RecurrenceSheetProps) {
  return (
    <OptionSheet
      visible={visible}
      title={recordEditorCopy.periodSheetTitle}
      options={recurringPeriodOptions}
      selectedKey={recordDraft.selectedPeriodKey}
      onClose={onClose}
    />
  );
}
