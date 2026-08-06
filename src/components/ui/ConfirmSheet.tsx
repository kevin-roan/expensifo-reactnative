import { View } from "react-native";
import { CheckCircle, Warning } from "phosphor-react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { createStyles } from "./ConfirmSheet.styles";

type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  /** Omitted for a report: the sheet then shows one dismissing button. */
  cancelLabel?: string;
  /** Outlines the confirm button instead of filling it. */
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * The one confirmation / report sheet. With a cancel label it is a two-button
 * confirmation; without one it degrades to a single acknowledging button, the
 * shape a result report uses.
 */
export function ConfirmSheet({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const Glyph = cancelLabel ? Warning : CheckCircle;

  return (
    <BottomSheet
      visible={visible}
      onClose={onCancel}
      // The buttons go in the sheet's own footer slot, so the space above them
      // is the sheet's section gap rather than a margin invented here.
      footer={
        <View style={styles.actions}>
          {cancelLabel ? (
            <Button
              label={cancelLabel}
              variant="secondary"
              size="md"
              onPress={onCancel}
              style={styles.action}
            />
          ) : null}
          <Button
            label={confirmLabel}
            variant={destructive ? "destructive" : "primary"}
            size="md"
            onPress={onConfirm}
            style={styles.action}
          />
        </View>
      }
    >
      <View style={styles.content}>
        <View style={styles.tile}>
          <Glyph size={theme.iconSize.lg} color={theme.colors.icon} weight="bold" />
        </View>
        <View style={styles.text}>
          <AppText variant="h3" align="center">
            {title}
          </AppText>
          <AppText variant="body" color="textSecondary" align="center">
            {body}
          </AppText>
        </View>
      </View>
    </BottomSheet>
  );
}
