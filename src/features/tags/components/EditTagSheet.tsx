import { View } from "react-native";

import { AppText, BottomSheet, Button, TextField } from "@/components/ui";
import { useThemedStyles } from "@/theme";

import { createStyles } from "./EditTagSheet.styles";

type EditTagSheetProps = {
  visible: boolean;
  value: string;
  error: string | null;
  onChange: (next: string) => void;
  onSubmit: () => void;
  onClose: () => void;
};

/** The reference app's rename-tag dialog, as a bottom sheet. */
export function EditTagSheet({
  visible,
  value,
  error,
  onChange,
  onSubmit,
  onClose,
}: EditTagSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Edit tag"
      footer={
        <View style={styles.footer}>
          <Button label="Cancel" variant="secondary" style={styles.action} onPress={onClose} />
          <Button
            label="Save"
            variant="primary"
            style={styles.action}
            disabled={value.trim().length === 0}
            onPress={onSubmit}
          />
        </View>
      }
    >
      <TextField
        label="Tag name"
        placeholder="One word, no spaces"
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {error ? (
        <AppText variant="caption" color="textSecondary">
          {error}
        </AppText>
      ) : null}
    </BottomSheet>
  );
}
