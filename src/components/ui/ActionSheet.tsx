import { View } from "react-native";

import { useTheme, useThemedStyles } from "@/theme";
import { createStyles } from "./ActionSheet.styles";
import { AppText } from "./AppText";
import { BottomSheet } from "./BottomSheet";
import { ListRow } from "./ListRow";
import type { PhosphorIcon } from "./icons";

export type SheetAction = {
  key: string;
  label: string;
  description?: string;
  /** Optional leading glyph — a phosphor component, not a registry key. */
  icon?: PhosphorIcon;
  disabled?: boolean;
  onPress?: () => void;
};

type ActionSheetProps = {
  visible: boolean;
  title?: string;
  message?: string;
  actions: readonly SheetAction[];
  onClose: () => void;
};

/**
 * The one action menu. Overflow menus, long-press menus and "what should
 * happen to these records?" choices all render through this.
 */
export function ActionSheet({
  visible,
  title,
  message,
  actions,
  onClose,
}: ActionSheetProps) {
  const theme = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <View style={styles.content}>
        {message ? (
          <AppText variant="body" color="textSecondary">
            {message}
          </AppText>
        ) : null}
        <View style={styles.list}>
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <View key={action.key} style={action.disabled ? styles.disabled : undefined}>
                <ListRow
                  title={action.label}
                  subtitle={action.description}
                  left={
                    Icon ? (
                      <View style={styles.glyph}>
                        <Icon size={theme.iconSize.md} color={theme.colors.icon} weight="regular" />
                      </View>
                    ) : undefined
                  }
                  onPress={
                    action.disabled
                      ? undefined
                      : () => {
                          onClose();
                          action.onPress?.();
                        }
                  }
                />
              </View>
            );
          })}
        </View>
      </View>
    </BottomSheet>
  );
}
