import type { ReactNode } from "react";
import { Modal, Pressable, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "@/theme";
import { AppText } from "./AppText";
import { createStyles } from "./BottomSheet.styles";
import { Divider } from "./Divider";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Footer slot for confirm / cancel actions. */
  footer?: ReactNode;
  style?: ViewStyle;
};

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  footer,
  style,
}: BottomSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <Pressable style={styles.fill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + theme.spacing.xl },
            style,
          ]}
        >
          <View style={styles.grabber} />
          {title ? (
            <View style={styles.header}>
              <AppText variant="h3">{title}</AppText>
              <Divider />
            </View>
          ) : null}
          {children}
          {footer}
        </View>
      </View>
    </Modal>
  );
}
