import { View } from "react-native";

import { Divider, SettingGroup, SettingToggleRow, TextField } from "@/components/ui";
import { recordDetailIcons, recordDraft, recordEditorCopy } from "@/placeholders/record";
import { useThemedStyles } from "@/theme";

import { RecordDetailRow } from "./RecordDetailRow";
import { createStyles } from "./RecordDetailList.styles";

type RecordDetailListProps = {
  onOpenCategoryPicker: () => void;
  onOpenWalletSheet: () => void;
  onOpenDateSheet: () => void;
  onOpenTagSheet: () => void;
  onOpenPeriodSheet: () => void;
};

/** Every field of a record, as a grouped list of static rows. */
export function RecordDetailList({
  onOpenCategoryPicker,
  onOpenWalletSheet,
  onOpenDateSheet,
  onOpenTagSheet,
  onOpenPeriodSheet,
}: RecordDetailListProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <SettingGroup>
        <RecordDetailRow
          icon={recordDetailIcons.category}
          label="Category"
          value={recordDraft.categoryName}
          onPress={onOpenCategoryPicker}
        />
        <Divider />
        <RecordDetailRow
          icon={recordDetailIcons.wallet}
          label="Wallet"
          value={recordDraft.walletName}
          onPress={onOpenWalletSheet}
        />
        <Divider />
        <RecordDetailRow
          icon={recordDetailIcons.date}
          label="Date & time"
          value={recordDraft.dateLabel}
          onPress={onOpenDateSheet}
        />
        <Divider />
        <RecordDetailRow
          icon={recordDetailIcons.tags}
          label="Tags"
          value={recordDraft.tagsSummary}
          onPress={onOpenTagSheet}
        />
        <Divider />
        <SettingToggleRow
          title="Recurring"
          icon={recordDetailIcons.recurring}
          value={recordDraft.recurring}
        />
        <Divider />
        <RecordDetailRow
          icon={recordDetailIcons.recurring}
          label="Repeat every"
          value={recordDraft.periodLabel}
          onPress={onOpenPeriodSheet}
        />
      </SettingGroup>
      <TextField
        label={recordEditorCopy.noteLabel}
        placeholder={recordEditorCopy.notePlaceholder}
        value={recordDraft.noteValue}
        multiline
        style={styles.note}
      />
    </View>
  );
}
