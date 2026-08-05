import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme";
import { AppText } from "./AppText";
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
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.fill, { backgroundColor: theme.colors.overlay }]}>
        <Pressable style={styles.fill} onPress={onClose} />
        <View
          style={[
            {
              backgroundColor: theme.colors.backgroundElevated,
              borderTopLeftRadius: theme.radius.xxl,
              borderTopRightRadius: theme.radius.xxl,
              paddingHorizontal: theme.layout.screenPadding,
              paddingTop: theme.spacing.md,
              paddingBottom: insets.bottom + theme.spacing.xl,
              gap: theme.spacing.lg,
            },
            style,
          ]}
        >
          <View
            style={[styles.grabber, { backgroundColor: theme.colors.borderStrong }]}
          />
          {title ? (
            <>
              <AppText variant="h3">{title}</AppText>
              <Divider />
            </>
          ) : null}
          {children}
          {footer}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
  },
});
