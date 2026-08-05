import { View } from "react-native";

import { AppText, BottomSheet, Button } from "@/components/ui";
import { useThemedStyles } from "@/theme";
import { createStyles } from "./ConfirmSheet.styles";

type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Two-button confirmation sheet for destructive actions. */
export function ConfirmSheet({
  visible,
  title,
  body,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet
      visible={visible}
      onClose={onCancel}
      title={title}
      footer={
        <View style={styles.actions}>
          <Button
            label={cancelLabel}
            variant="secondary"
            style={styles.action}
            onPress={onCancel}
          />
          <Button
            label={confirmLabel}
            variant="destructive"
            style={styles.action}
            onPress={onConfirm}
          />
        </View>
      }
    >
      <AppText variant="body" color="textSecondary">
        {body}
      </AppText>
    </BottomSheet>
  );
}
