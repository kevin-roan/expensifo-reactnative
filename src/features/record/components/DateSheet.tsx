import { recordDateOptions, recordDraft, recordEditorCopy } from "@/placeholders/record";

import { OptionSheet } from "./OptionSheet";

type DateSheetProps = {
  visible: boolean;
  onClose: () => void;
};

/** Static date & time options — no calendar logic. */
export function DateSheet({ visible, onClose }: DateSheetProps) {
  return (
    <OptionSheet
      visible={visible}
      title={recordEditorCopy.dateSheetTitle}
      options={recordDateOptions}
      selectedKey={recordDraft.selectedDateKey}
      onClose={onClose}
    />
  );
}
