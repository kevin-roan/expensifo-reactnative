import type { ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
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
  /**
   * The body brings its own scroller — the option list. Without this the sheet
   * would nest one vertical scroll view inside another.
   */
  scrollable?: boolean;
  style?: ViewStyle;
};

/**
 * The one bottom sheet.
 *
 * It is capped against the window: a sheet grows with its content, and content
 * that is a list of the user's own data — every tag, every year — has no
 * bound, so an uncapped sheet runs off the top of the screen with nothing
 * scrollable. The cap leaves the top safe area plus a section gap of scrim
 * visible, and the body between the title and the footer is what scrolls, so
 * the grabber, the title and the actions stay pinned where the thumb expects
 * them.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  footer,
  scrollable = true,
  style,
}: BottomSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const maxHeight = height - insets.top - theme.layout.sectionGap;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <Pressable style={styles.fill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { maxHeight, paddingBottom: insets.bottom + theme.spacing.xl },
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
          {scrollable ? (
            <ScrollView
              style={styles.body}
              contentContainerStyle={styles.bodyContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          ) : (
            children
          )}
          {footer}
        </View>
      </View>
    </Modal>
  );
}
