import { View } from "react-native";
import { Warning } from "phosphor-react-native";

import { AppText, BottomSheet, Button } from "@/components/ui";
import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./RestoreConfirmSheet.styles";

type RestoreConfirmSheetProps = {
  visible: boolean;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Warning sheet guarding the destructive restore-and-replace action. */
export function RestoreConfirmSheet({
  visible,
  title,
  body,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: RestoreConfirmSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onCancel}>
      <View style={styles.content}>
        <View style={styles.tile}>
          <Warning size={theme.iconSize.lg} color={theme.colors.icon} weight="bold" />
        </View>
        <AppText variant="h3" align="center">
          {title}
        </AppText>
        <AppText variant="body" color="textSecondary" align="center">
          {body}
        </AppText>
        <View style={styles.actions}>
          <Button
            label={cancelLabel}
            variant="secondary"
            size="md"
            onPress={onCancel}
            style={styles.action}
          />
          <Button
            label={confirmLabel}
            variant="destructive"
            size="md"
            onPress={onConfirm}
            style={styles.action}
          />
        </View>
      </View>
    </BottomSheet>
  );
}
