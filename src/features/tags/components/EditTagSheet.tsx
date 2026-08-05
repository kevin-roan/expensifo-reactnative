import { View } from "react-native";

import { BottomSheet, Button, TextField } from "@/components/ui";
import { editTagCopy } from "@/placeholders/tagsRecurring";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./EditTagSheet.styles";

type EditTagSheetProps = {
  visible: boolean;
  tagName: string;
  onClose: () => void;
};

/** The reference app's rename-tag dialog, as a bottom sheet. */
export function EditTagSheet({ visible, tagName, onClose }: EditTagSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={editTagCopy.editTitle}
      footer={
        <View style={styles.footer}>
          <Button
            label={editTagCopy.cancelLabel}
            variant="secondary"
            style={styles.action}
            onPress={onClose}
          />
          <Button
            label={editTagCopy.saveLabel}
            variant="primary"
            style={styles.action}
            onPress={onClose}
          />
        </View>
      }
    >
      <TextField
        label={editTagCopy.nameLabel}
        placeholder={editTagCopy.namePlaceholder}
        value={tagName}
      />
    </BottomSheet>
  );
}
