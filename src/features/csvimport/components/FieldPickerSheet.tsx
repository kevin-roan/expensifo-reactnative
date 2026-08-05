import { csvMappingCopy } from "@/placeholders/csv";
import { csvTargetFieldOptions } from "@/placeholders/settings";

import { OptionSheet } from "./OptionSheet";

type FieldPickerSheetProps = {
  visible: boolean;
  selectedKey: string;
  onClose: () => void;
};

/** Target-field chooser for a single CSV column. */
export function FieldPickerSheet({
  visible,
  selectedKey,
  onClose,
}: FieldPickerSheetProps) {
  return (
    <OptionSheet
      visible={visible}
      title={csvMappingCopy.fieldSheetTitle}
      options={csvTargetFieldOptions}
      selectedKey={selectedKey}
      onClose={onClose}
    />
  );
}
